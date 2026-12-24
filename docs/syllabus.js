// IDs are independent of the display order and of both titles. Never reuse a retired ID.
export const specialties = [
  {
    id: 'neuro', ar: 'الأعصاب', en: 'Neurology', icon: 'brain',
    teachers: [
      {
        id: 'abbas', name: 'د. عباس فاضل',
        lectures: [
          ['ns-anatomy', 'تشريح الجهاز العصبي', 'Nervous system anatomy'],
          ['ns-investigations', 'الفحوصات العصبية', 'Neurological investigations'],
          ['ns-headache', 'الصداع', 'Headache'],
          ['ns-migraine', 'الشقيقة', 'Migraine', 'الصداع النصفي'],
          ['ns-motor', 'المسارات الحركية', 'Motor pathways'],
          ['ns-sensory', 'المسارات الحسية', 'Sensory pathways'],
          ['ns-dysfunction', 'اضطرابات وظائف الدماغ', 'Cerebral dysfunction'],
          ['ns-ischemia', 'السكتة الدماغية الإقفارية', 'Ischemic stroke', 'الجلطة الدماغية ischemic ischaemic'],
          ['ns-hemorrhage', 'أمراض الأوعية الدماغية النزفية', 'Hemorrhagic cerebrovascular disease', 'نزف الدماغ haemorrhagic'],
          ['ns-epilepsy', 'الصرع ١', 'Epilepsy 1'],
          ['ns-status', 'الحالة الصرعية', 'Status epilepticus']
        ]
      }
    ]
  },
  {
    id: 'renal', ar: 'الكلى', en: 'Nephrology', icon: 'kidneys',
    teachers: [
      {
        id: 'dhia', name: 'د. ضياء العمري',
        lectures: [
          ['renal-intro', 'مقدمة في طب الكلى', 'Introduction to nephrology'],
          ['renal-glomeruli', 'أمراض الكبيبات الكلوية', 'Glomerular diseases'],
          ['renal-other', 'أمراض الكلى غير الكبيبية', 'Non-glomerular diseases'],
          ['renal-ckd', 'مرض الكلى المزمن', 'Chronic kidney disease', 'CKD']
        ]
      },
      {
        id: 'ahmed', name: 'د. أحمد لعيبي',
        lectures: [
          ['renal-systemic', 'تأثّر الكلى بالأمراض الجهازية', 'Renal involvement in systemic diseases'],
          ['renal-drugs', 'أمراض الكلى الناجمة عن الأدوية', 'Drug-induced renal diseases'],
          ['renal-aki', 'إصابة الكلى الحادّة', 'Acute kidney injury (AKI)', 'الإصابة الكلوية الحادة أذية الكلى الحادة الفشل الكلوي الحاد'],
          ['renal-krt', 'العلاج البديل لوظائف الكلى', 'Kidney replacement therapy (KRT)', 'العلاج الكلوي التعويضي العلاج بالإحلال الكلوي العلاج البديل للكلى']
        ]
      }
    ]
  },
  {
    id: 'heme', ar: 'أمراض الدم', en: 'Hematology', icon: 'blood',
    teachers: [
      {
        id: 'zaidoun', name: 'د. زيدون الهلالي',
        lectures: [
          ['heme-iron', 'فقر الدم بنقص الحديد', 'Iron deficiency anemia', 'IDA'],
          ['heme-chronic', 'فقر الدم المصاحب للأمراض المزمنة', 'Anemia of chronic disease'],
          ['heme-megaloblastic', 'فقر الدم ضخم الأرومات', 'Megaloblastic anemia']
        ]
      },
      {
        id: 'basim', name: 'د. باسم',
        lectures: [
          ['heme-aplastic', 'فقر الدم اللاتنسّجي', 'Aplastic anemia'],
          ['heme-g6pd', 'نقص إنزيم نازعة هيدروجين الغلوكوز-٦-فوسفات', 'Glucose-6-phosphate dehydrogenase deficiency (G6PD deficiency)', 'الفوال الباقلاء'],
          ['heme-sickle', 'مرض الخلايا المنجلية', 'Sickle cell disease', 'فقر الدم المنجلي SCD']
        ]
      },
      {
        id: 'amer', name: 'د. عامر شريف',
        lectures: [
          ['heme-itp', 'نقص الصفيحات المناعي', 'Immune thrombocytopenia (ITP)', 'الصفائح الدموية'],
          ['heme-ttp', 'الفرفرية قليلة الصفيحات الخثارية', 'Thrombotic thrombocytopenic purpura (TTP)'],
          ['heme-vwd', 'داء فون ويلبراند', 'Von Willebrand disease'],
          ['heme-hemophilia', 'الناعور (الهيموفيليا)', 'Hemophilia', 'haemophilia'],
          ['heme-acute', 'ابيضاض الدم الحاد', 'Acute leukaemia', 'سرطان الدم اللوكيميا acute leukemia'],
          ['heme-fever', 'حمّى نقص العدلات', 'Neutropenic fever']
        ]
      },
      {
        id: 'azhar', name: 'د. أزهر الأسدي',
        lectures: [
          ['heme-leukaemia', 'ابيضاض الدم المزمن', 'Chronic leukaemia', 'سرطان الدم اللوكيميا chronic leukemia'],
          ['heme-lymphoma', 'اللمفوما', 'Lymphoma', 'سرطان الغدد اللمفاوية الليمفوما'],
          ['heme-myeloma', 'الورم النقوي المتعدد', 'Multiple myeloma', 'المايلوما'],
          ['heme-mpn', 'الأورام التكاثرية النقوية', 'Myeloproliferative neoplasms']
        ]
      }
    ]
  }
];

export const revision = [
  ['rev-neuro', 'حلّ أسئلة الأعصاب', 'Neurology questions'],
  ['rev-renal', 'حلّ أسئلة الكلى', 'Nephrology questions'],
  ['rev-heme', 'حلّ أسئلة أمراض الدم', 'Hematology questions'],
  ['rev-mock', 'امتحان تجريبي من 50 سؤالاً', '50-question mock exam'],
  ['rev-review', 'مراجعة الأخطاء', 'Review mistakes']
];

export const teachers = specialties.flatMap(s => s.teachers);
export const lectures = teachers.flatMap(t => t.lectures);
