# Internal Medicine Hub | الباطنية

**Developed by Zain Basim**

[افتح التطبيق · Open the checklist](https://oxyzain.github.io/internal-medicine-hub/)

قائمة ثنائية اللغة لمتابعة محاضرات الباطنية لامتحان نصف السنة في المرحلة الخامسة. اضغط على المحاضرة لتأشيرها، واضغط عليها مرة أخرى لإلغاء التأشير. يمكنك استخدام «تراجع» مباشرة بعد التغيير.

## Study workflow

- Tap a specialty to filter the list. Search by Arabic or English title, common abbreviations or lecturer name. Combine search with completed or remaining status.
- Each lecturer has a collapsible section and a separate count. Lecture numbers restart for each lecturer.
- The large progress bar, specialty bars and fixed summary update as you study. Only the **35 lectures** count toward the overall percentage.
- The exam review panel lists five optional tasks. Use your own question sources. No questions or exam content are bundled.
- Whole-number percentages are rounded. For example, 12 out of 35 displays 34%. At 9, 18, 27 and 35 completed lectures, you cross 25%, 50%, 75% and 100%. Badges record milestones achieved since the last reset. Confetti plays once per milestone and respects reduced motion.
- Choose the moon or sun in the header to switch themes. Use the information button to manage progress, see badges and find installation instructions.

| Specialty | Lecturer | Lectures |
| --- | --- | ---: |
| Neurology | د. عباس فاضل | 11 |
| Nephrology | د. ضياء العمري | 4 |
| Nephrology | د. أحمد لعيبي | 4 |
| Hematology | د. زيدون الهلالي | 3 |
| Hematology | د. باسم | 3 |
| Hematology | د. عامر شريف | 6 |
| Hematology | د. أزهر الأسدي | 4 |
| **Total** | **7 lecturers** | **35** |

The two new lectures for د. أحمد لعيبي are L3 Acute kidney injury (AKI) and L4 Kidney replacement therapy (KRT). Existing checkmarks and backups carry over. Both new lectures start unchecked.

## Privacy and backups

No account, analytics, advertising, third-party scripts or backend. Scripts, styles, fonts, illustration and icons are served from the same origin. Progress, earned badges, revision tasks and theme stay in this browser's local storage. Tabs on the same origin receive updates. Independent devices and browser profiles have separate progress.

In **عن التطبيق**, choose **تصدير التقدّم** to save a JSON backup. On the destination, choose **استيراد التقدّم** and review the counts before replacing progress. An unknown version or invalid ID will be rejected. Reset requires confirmation and clears progress, review and awards while keeping the selected theme. Clearing site data or ending a private browsing session can erase local progress. Export a backup first.

## Install and use offline

Open the site online once and wait for the offline-ready message under **عن التطبيق ← إضافة إلى الشاشة الرئيسية**. In Safari on iPhone, use Share and Add to Home Screen. Compatible browsers also offer an install command. The service worker caches the interface, lecture data and local assets. If a home-screen installation uses separate browser storage, import a backup there. A first visit requires a connection.

## Development

This repository is a static site. The files in `docs/` are the complete, editable application source. There is no build step and no runtime package dependency.

- Run a local static server with `python3 -m http.server 8000 --directory docs` and open [localhost](http://localhost:8000/). Browser modules and the service worker need a web origin.
- Run `npm test` with Node.js 20 or newer. No package installation is needed.
- `docs/syllabus.js` contains bilingual titles, stable IDs and lecturer assignments. Keep IDs stable when editing titles or reordering cards.
- `docs/progress.js` contains calculations, filtering, validation and serialization. `docs/app.js` manages the interface and local storage.
- `docs/sw.js` owns offline caching. Update the cache version whenever you publish changed assets and include new runtime files in the precache list.
- GitHub Pages serves the `/docs` folder on the `main` branch. Assets and the manifest use relative paths to support a repository subdirectory.

## Verification

Automated tests cover the 35 unique lectures, lecture and lecturer totals, review isolation, status filters, bilingual matching, milestones, backup validation, the manifest, icon dimensions and an offline simulation. Browser checks include a new profile, reload, undo, switching themes, review, reset, export/import, every milestone and the completion screen.

## Assets

The custom stethoscope logo and interface icons are SVG. The decorative heart illustration was generated for this project. Local Cairo and Inter fonts are distributed under the SIL Open Font License. See [Cairo license](docs/fonts/cairo-OFL.txt) and [Inter license](docs/fonts/inter-OFL.txt).
