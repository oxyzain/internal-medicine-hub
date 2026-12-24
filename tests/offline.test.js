import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const root = new URL('../docs/', import.meta.url);
const base = 'https://example.org/internal-medicine-hub/';
const read = name => readFile(new URL(name, root));

test('Manifest is relative to the project and icon sizes match the files', async () => {
  const manifest = JSON.parse(await read('manifest.webmanifest'));
  assert.equal(manifest.dir, 'rtl');
  for (const k of ['id','start_url','scope']) assert.equal(new URL(manifest[k],base).href,base);
  for (const icon of manifest.icons) {
    const data = await read(icon.src);
    assert.equal(icon.sizes, data.readUInt32BE(16) + 'x' + data.readUInt32BE(20));
  }
});

test('The real worker precaches every UI file and serves them with the network disabled', async () => {
  const listeners = {};
  const cached = new Map();
  const cleaned = [];
  const cache = {
    async addAll(requests) {
      for (const request of requests) {
        assert.ok(request.url.startsWith(base));
        const path = request.url.slice(base.length) || 'index.html';
        cached.set(request.url, await read(path));
      }
    },
    match: url => cached.get(url)
  };
  const environment = {
    Request, URL,
    self: { registration:{scope:base}, addEventListener:(type,f) => {listeners[type]=f;},
      skipWaiting(){}, clients:{claim(){}} },
    caches: {open:()=>cache, keys:()=>['unrelated-project','imh:'+base+':old'], delete:k=>cleaned.push(k)},
    fetch:() => { throw new Error('Network disabled'); }
  };
  vm.runInNewContext(await read('sw.js').then(b=>b.toString()), environment);
  let job;
  for (const type of ['install','activate']) {
    listeners[type]({waitUntil:p=>{job=p;}});
    await job;
  }
  assert.deepEqual(cleaned,['imh:'+base+':old']);
  const files = (await readdir(root,{recursive:true})).filter(f=>/\.(js|svg|png|webp|webmanifest|html|woff2|css)$/.test(f) && f !== 'sw.js');
  for (const path of ['', ...files]) {
    let response;
    listeners.fetch({ request:new Request(base+path+'?source=home'), respondWith:p=>{response=p;} });
    assert.deepEqual(await response, await read(path || 'index.html'), path);
  }
  for (const url of ['https://example.org/other/',base+'unknown','https://other.org/']) {
    listeners.fetch({request:new Request(url),respondWith:()=>assert.fail('Unrelated request intercepted')});
  }
});
