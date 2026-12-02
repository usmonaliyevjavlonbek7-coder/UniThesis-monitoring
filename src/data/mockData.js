// Barcha ism va ma’lumotlar namoyish uchun to‘qib chiqarilgan.
// Sanalar ilova birinchi ochilgan kunga nisbatan hisoblanadi.

export const STAGES = [
  { key: 'topic', title: 'Mavzu tanlash', weight: 10 },
  { key: 'plan', title: 'Reja', weight: 20 },
  { key: 'ch1', title: '1-bob', weight: 35 },
  { key: 'ch2', title: '2-bob', weight: 50 },
  { key: 'practice', title: 'Amaliy qism', weight: 75 },
  { key: 'plagiarism', title: 'Antiplagiat', weight: 90 },
  { key: 'defense', title: 'Himoyaga tayyor', weight: 100 },
];

export const DEGREE_TYPES = { bachelor: 'Bakalavr', master: 'Magistratura' };
export const MIN_ORIGINALITY = { bachelor: 70, master: 80 };

export const CATEGORIES = [
  'Sun’iy intellekt',
  'Dasturiy injiniring',
  'Axborot xavfsizligi',
  'Ma’lumotlar tahlili',
  'Tarmoq va IoT',
  'Raqamli iqtisodiyot',
  'Muhandislik tizimlari',
];

const SUPERVISORS = [
  { id: 'sv1', name: 'Karimov Alisher Baxtiyorovich', degree: 'DSc', title: 'Professor', university: 'TATU', department: 'Sun’iy intellekt kafedrasi', specialization: 'Mashinaviy o‘qitish, kompyuter ko‘rishi', email: 'a.karimov@example.uz', quota: 5 },
  { id: 'sv2', name: 'Rahimova Dilnoza Shuhratovna', degree: 'PhD', title: 'Dotsent', university: 'TATU', department: 'Dasturiy injiniring kafedrasi', specialization: 'Veb va mobil dasturlash, dastur arxitekturasi', email: 'd.rahimova@example.uz', quota: 5 },
  { id: 'sv3', name: 'Yusupov Jasur Anvarovich', degree: 'PhD', title: 'Dotsent', university: 'TATU', department: 'Axborot xavfsizligi kafedrasi', specialization: 'Kiberxavfsizlik, kriptografiya', email: 'j.yusupov@example.uz', quota: 5 },
  { id: 'sv4', name: 'Abdullayeva Nodira Rustamovna', degree: 'DSc', title: 'Professor', university: 'O‘zMU', department: 'Amaliy matematika va intellektual texnologiyalar kafedrasi', specialization: 'Katta ma’lumotlar, statistik modellashtirish', email: 'n.abdullayeva@example.uz', quota: 5 },
  { id: 'sv5', name: 'Toshmatov Sardor Ilhomovich', degree: 'PhD', title: 'Katta o‘qituvchi', university: 'FarDU', department: 'Axborot texnologiyalari kafedrasi', specialization: 'Kompyuter tarmoqlari, IoT', email: 's.toshmatov@example.uz', quota: 4 },
  { id: 'sv6', name: 'Ergasheva Malika Odilovna', degree: 'PhD', title: 'Dotsent', university: 'O‘zMU', department: 'Raqamli iqtisodiyot kafedrasi', specialization: 'Elektron tijorat, iqtisodiy-matematik modellar', email: 'm.ergasheva@example.uz', quota: 5 },
  { id: 'sv7', name: 'Nazarov Baxodir Qodirovich', degree: 'DSc', title: 'Professor', university: 'FarDU', department: 'Muhandislik va texnologiyalar kafedrasi', specialization: 'Avtomatlashtirish, energiya tejovchi tizimlar', email: 'b.nazarov@example.uz', quota: 5 },
];

// [talaba, daraja, guruh, rahbar, joriy bosqich, muddatgacha kunlar, originallik, holat, mavzu, yo‘nalish]
const ASSIGNED = [
  ['Aliyev Bekzod Farhodovich', 'bachelor', '941-22', 'sv1', 4, 12, null, 'review', 'Konvolyutsion neyron tarmoqlar asosida paxta barglari kasalliklarini aniqlash tizimi', 'Sun’iy intellekt'],
  ['Qodirova Sevara Akmalovna', 'master', 'MSI-25', 'sv1', 5, 6, 78, 'review', 'O‘zbek tilidagi matnlar uchun transformer modellari asosida hissiyot tahlili usullarini takomillashtirish', 'Sun’iy intellekt'],
  ['Mirzayev Otabek Sherzodovich', 'bachelor', '942-22', 'sv1', 2, -5, null, 'active', 'Yuzni tanish texnologiyasi asosida talabalar davomatini hisobga olish tizimi', 'Sun’iy intellekt'],
  ['Sodiqova Madina Ulug‘bekovna', 'bachelor', '941-22', 'sv1', 6, 20, 86, 'active', 'Nutqni matnga o‘girish asosida ovozli yordamchi ilovasini ishlab chiqish', 'Sun’iy intellekt'],
  ['Xolmatov Javohir Nodirovich', 'master', 'MSI-25', 'sv1', 3, 15, null, 'revision', 'Tibbiy tasvirlarni segmentatsiyalashda chuqur o‘qitish algoritmlarini tadqiq etish', 'Sun’iy intellekt'],
  ['Usmonova Zilola Bahromovna', 'bachelor', '951-22', 'sv2', 4, 9, null, 'active', 'Universitet kutubxonasi uchun mikroxizmatlarga asoslangan veb-platforma', 'Dasturiy injiniring'],
  ['Hamidov Sherzod Ravshanovich', 'bachelor', '951-22', 'sv2', 1, -3, null, 'revision', 'React Native yordamida talabalar yotoqxonasini boshqarish mobil ilovasi', 'Dasturiy injiniring'],
  ['Ismoilova Kamola Dilshodovna', 'master', 'MDI-25', 'sv2', 3, 18, null, 'review', 'Uzluksiz integratsiya jarayonlarida avtomatlashtirilgan testlash samaradorligini oshirish', 'Dasturiy injiniring'],
  ['Tursunov Doston Ilyosovich', 'bachelor', '961-22', 'sv3', 5, 4, 64, 'revision', 'Veb-ilovalarda SQL-in’yeksiya hujumlarini aniqlash va oldini olish moduli', 'Axborot xavfsizligi'],
  ['Normatova Gulnoza Sobirovna', 'master', 'MAX-25', 'sv3', 2, 11, null, 'active', 'Bank tizimlarida ko‘p faktorli autentifikatsiya usullarining himoyalanganligini baholash', 'Axborot xavfsizligi'],
  ['Raximov Ulug‘bek Zafarovich', 'master', 'MAT-25', 'sv4', 4, -8, null, 'active', 'Katta hajmli ta’lim ma’lumotlari asosida talaba o‘zlashtirishini bashoratlash modeli', 'Ma’lumotlar tahlili'],
  ['Saidova Nilufar Asrorovna', 'bachelor', '301-22', 'sv4', 6, 25, 91, 'done', 'Havo sifati ko‘rsatkichlarini vaqt qatorlari asosida tahlil qilish va bashoratlash', 'Ma’lumotlar tahlili'],
  ['Jo‘rayev Sanjar Olimovich', 'bachelor', 'AT-22', 'sv5', 3, 7, null, 'active', 'Aqlli issiqxona mikroiqlimini IoT qurilmalari orqali boshqarish tizimi', 'Tarmoq va IoT'],
  ['Valiyeva Shahnoza Komilovna', 'bachelor', 'RI-22', 'sv6', 2, 2, null, 'review', 'Kichik biznes subyektlari uchun elektron tijorat platformasining samaradorligini baholash', 'Raqamli iqtisodiyot'],
  ['Ortiqov Farrux Baxromovich', 'bachelor', 'MT-22', 'sv7', 1, 14, null, 'active', 'Suv nasos stansiyalarida energiya sarfini avtomatik nazorat qilish tizimi', 'Muhandislik tizimlari'],
];

const UNASSIGNED = [
  ['st16', 'Abdurahmonov Islom Tohirovich', 'bachelor', '942-22', 'TATU'],
  ['st17', 'Ahmedova Mohira Rustamovna', 'master', 'MRI-25', 'O‘zMU'],
  ['st18', 'Boboyev Azizbek Shavkatovich', 'bachelor', 'AT-22', 'FarDU'],
  ['st19', 'Yo‘ldosheva Feruza Hikmatovna', 'bachelor', '961-22', 'TATU'],
];

const FREE_TOPICS = [
  ['Aqlli shahar kameralari asosida transport oqimini aniqlash va tahlil qilish', 'bachelor', 'Sun’iy intellekt', 'sv1'],
  ['Qishloq xo‘jaligi hosildorligini mashinaviy o‘qitish yordamida bashoratlash', 'bachelor', 'Sun’iy intellekt', 'sv1'],
  ['Elektron navbat tizimi uchun progressiv veb-ilova ishlab chiqish', 'bachelor', 'Dasturiy injiniring', 'sv2'],
  ['Yuqori yuklamali veb-tizimlarda keshlash strategiyalarini qiyosiy tadqiq etish', 'master', 'Dasturiy injiniring', 'sv2'],
  ['Korporativ tarmoqda hujumlarni aniqlash tizimini loyihalash', 'bachelor', 'Axborot xavfsizligi', 'sv3'],
  ['Blokcheyn asosida diplomlar haqiqiyligini tekshirish tizimi', 'master', 'Axborot xavfsizligi', 'sv3'],
  ['Ijtimoiy tarmoq ma’lumotlari asosida jamoatchilik fikrini tahlil qilish', 'master', 'Ma’lumotlar tahlili', 'sv4'],
  ['Universitet qabul ko‘rsatkichlari uchun interaktiv tahlil paneli', 'bachelor', 'Ma’lumotlar tahlili', 'sv4'],
  ['LoRaWAN texnologiyasi asosida suv sarfini masofadan o‘lchash tarmog‘i', 'bachelor', 'Tarmoq va IoT', 'sv5'],
  ['Mintaqaviy korxonalarda raqamli transformatsiya darajasini baholash modeli', 'master', 'Raqamli iqtisodiyot', 'sv6'],
  ['Onlayn to‘lov xizmatlarining iste’molchi xulqiga ta’sirini tahlil qilish', 'bachelor', 'Raqamli iqtisodiyot', 'sv6'],
  ['Quyosh panellarining yo‘nalishini avtomatik boshqarish qurilmasi', 'bachelor', 'Muhandislik tizimlari', 'sv7'],
  ['Sanoat obyektlarida uskunalar nosozligini oldindan aniqlash tizimi', 'master', 'Muhandislik tizimlari', 'sv7'],
];

export function createInitialData(now = new Date()) {
  const at = (days, hour = 18) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(hour, 0, 0, 0);
    return d.toISOString();
  };
  const supervisors = SUPERVISORS.map((s) => ({ ...s }));
  const students = [];
  const topics = [];

  ASSIGNED.forEach((row, i) => {
    const [name, type, group, supervisorId, current, due, originality, mode, title, category] = row;
    const id = `st${i + 1}`;
    const topicId = `tp${i + 1}`;
    const sv = supervisors.find((s) => s.id === supervisorId);
    const done = mode === 'done';
    const stages = STAGES.map((stage, idx) => {
      if (done || idx < current) {
        const ago = -((done ? STAGES.length : current) - idx) * 12 - i;
        return { key: stage.key, status: 'approved', deadline: at(ago + 2), approvedAt: at(ago, 11) };
      }
      const status = idx === current ? { active: 'active', review: 'review', revision: 'revision' }[mode] : 'pending';
      return { key: stage.key, status, deadline: at(due + (idx - current) * 21), approvedAt: null };
    });
    const progress = done ? 100 : STAGES[current - 1].weight + (mode === 'review' ? 6 : 3);
    const documents = [];
    if (current >= 2 || mode === 'review') {
      const stageIdx = mode === 'active' ? current - 1 : current;
      documents.push({
        id: `doc-${id}-1`, stageKey: STAGES[stageIdx].key,
        fileName: `${name.split(' ')[0]}_${STAGES[stageIdx].key}_v1.docx`, size: 842000 + i * 31000, version: 1,
        note: 'Rahbar ko‘rib chiqishi uchun dastlabki variant.', uploadedAt: at(-(i % 5) - 2, 10),
      });
    }
    const comments = [];
    if (mode === 'revision') {
      comments.push({ id: `cm-${id}-1`, author: sv.name, kind: 'revision', stageKey: STAGES[current].key, at: at(-2, 15),
        text: current === 5 ? 'Originallik ko‘rsatkichi talabdan past. Iqtiboslarni to‘g‘ri rasmiylashtirib, matnni qayta ishlang.' : 'Maqsad va vazifalarni aniqroq shakllantiring, adabiyotlar tahlilini yangi manbalar bilan boyiting.' });
    } else if (current >= 3) {
      comments.push({ id: `cm-${id}-1`, author: sv.name, kind: 'comment', stageKey: STAGES[current - 1].key, at: at(-9 - (i % 4), 14),
        text: 'Oldingi bosqich talab darajasida bajarilgan. Keyingi bosqichda natijalarni jadval va diagrammalar bilan asoslang.' });
    }
    students.push({
      id, name, type, group, university: sv.university, topicId, supervisorId,
      progress, originality, stages, documents, comments,
    });
    topics.push({
      id: topicId, title, type, category, supervisorId, status: 'approved', studentId: id,
      description: `“${category}” yo‘nalishidagi ${type === 'master' ? 'magistrlik dissertatsiyasi' : 'bitiruv malakaviy ishi'}. Nazariy tahlil, amaliy yechim va natijalarni baholash ko‘zda tutilgan.`,
    });
  });

  UNASSIGNED.forEach(([id, name, type, group, university], i) => {
    students.push({
      id, name, type, group, university, topicId: null, supervisorId: null, progress: 0, originality: null,
      stages: STAGES.map((s, idx) => ({ key: s.key, status: idx === 0 ? 'active' : 'pending', deadline: at(10 + i + idx * 21), approvedAt: null })),
      documents: [], comments: [],
    });
  });

  FREE_TOPICS.forEach(([title, type, category, supervisorId], i) => {
    topics.push({
      id: `tp${ASSIGNED.length + i + 1}`, title, type, category, supervisorId, status: 'free', studentId: null,
      description: `“${category}” yo‘nalishida amaliy ahamiyatga ega tadqiqot. Mavjud yechimlarni tahlil qilish va ishlaydigan prototip yoki model yaratish talab etiladi.`,
    });
  });

  const reserved = topics.find((t) => t.supervisorId === 'sv6' && t.status === 'free' && t.type === 'master');
  reserved.status = 'reserved';

  const applications = [
    { id: 'ap1', studentId: 'st17', kind: 'catalog', topicId: reserved.id, status: 'pending', createdAt: at(-1, 9), reason: 'Magistrlik tadqiqotim mintaqaviy korxonalarni raqamlashtirish bilan bog‘liq.', proposal: null },
    { id: 'ap2', studentId: 'st19', kind: 'proposal', topicId: null, status: 'pending', createdAt: at(-1, 16), reason: 'Amaliyot davomida fishing xabarlari muammosini o‘rgandim va dastlabki ma’lumotlar to‘pladim.',
      proposal: { title: 'O‘zbek tilidagi fishing SMS xabarlarini aniqlash tizimi', category: 'Axborot xavfsizligi', supervisorId: 'sv3' } },
  ];

  const activities = [
    { id: 'ac1', type: 'application', studentId: 'st19', text: 'Yo‘ldosheva Feruza o‘z mavzusini taklif qildi.', at: at(-1, 16) },
    { id: 'ac2', type: 'application', studentId: 'st17', text: 'Ahmedova Mohira katalogdagi mavzuga ariza yubordi.', at: at(-1, 9) },
    { id: 'ac3', type: 'upload', studentId: 'st1', text: 'Aliyev Bekzod “Amaliy qism” hujjatini yukladi.', at: at(-2, 17) },
    { id: 'ac4', type: 'revision', studentId: 'st9', text: 'Tursunov Dostonning antiplagiat natijasi qayta ishlashga yuborildi.', at: at(-2, 15) },
    { id: 'ac5', type: 'approve', studentId: 'st12', text: 'Saidova Nilufarning ishi himoyaga tayyor deb tasdiqlandi.', at: at(-3, 11) },
  ];

  const notifications = [
    { id: 'nt1', to: 'admin', studentId: 'st19', text: 'Yangi mavzu taklifi ko‘rib chiqishni kutmoqda.', at: at(-1, 16), read: false },
    { id: 'nt2', to: 'admin', studentId: 'st17', text: 'Mavzu tanlash bo‘yicha yangi ariza kelib tushdi.', at: at(-1, 9), read: false },
    { id: 'nt3', to: 'sv1', studentId: 'st1', text: 'Aliyev Bekzod hujjat yubordi. Tekshirish kutilmoqda.', at: at(-2, 17), read: false },
    { id: 'nt4', to: 'sv1', studentId: 'st2', text: 'Qodirova Sevara antiplagiat bosqichini tekshiruvga yubordi.', at: at(-3, 10), read: false },
    { id: 'nt5', to: 'st5', studentId: 'st5', text: 'Ilmiy rahbaringiz ishni qayta ishlashga yubordi.', at: at(-2, 15), read: false },
    { id: 'nt6', to: 'st1', studentId: 'st1', text: 'Amaliy qism bo‘yicha hujjatingiz tekshiruvda.', at: at(-2, 17), read: false },
  ];

  return { version: 1, supervisors, students, topics, applications, activities, notifications };
}
