# UniThesis Monitoring

Oliy ta’lim muassasalarida bitiruv malakaviy ishlari (BMI) va magistrlik dissertatsiyalarini taqsimlash va monitoring qilish veb-ilovasi.

**Texnologiyalar:** React 18, Vite, Tailwind CSS 3, Lucide React.

## O‘rnatish va ishga tushirish

Talab: Node.js 18 yoki undan yangi versiya (20 LTS va undan yuqorisi tavsiya etiladi) hamda npm. Paketlarni yuklash uchun internet kerak.

```bash
cd unithesis-monitoring-react
npm install
npm run dev
```

Terminalda ko‘rsatilgan manzilni brauzerda oching (odatda `http://localhost:5173`).

## Joylashtirish (deploy)

```bash
npm run build     # tayyor fayllar dist/ papkasida
npm run preview   # yig‘ilgan versiyani tekshirish
```

`dist/` papkasini istalgan statik xostingga (Netlify, Vercel, GitHub Pages, Nginx) joylang. Yo‘llar nisbiy (`base: './'`), sahifalar manzili `#/` orqali ishlaydi, shuning uchun serverda qo‘shimcha sozlama shart emas.

## Demo rollar

Yuqoridagi **“Rolni almashtirish (Demo rejim)”** panelidan foydalaning.

| Rol | Imkoniyatlar |
|---|---|
| Kafedra mudiri | Mavzu qo‘shish, tahrirlash, o‘chirish; talabaga biriktirish; arizalarni tasdiqlash yoki rad etish; rahbar kvotasini o‘zgartirish; barcha hisobotlar |
| Ilmiy rahbar | O‘z talabalari: bosqichni tasdiqlash, qayta ishlashga yuborish, foiz, originallik, muddat va izoh; o‘z hisobotlari |
| Talaba / Magistrant | Mavzuga ariza yuborish, o‘z mavzusini taklif qilish, arizani qaytarib olish, hujjat yuklash, izohlarni ko‘rish |

## Sinov ssenariysi

1. **Talaba** rolida “Abdurahmonov Islom (mavzusiz)” ni tanlab, bo‘sh mavzuga ariza yuboring.
2. **Kafedra mudiri** rolida *Mavzular va taqsimot → Arizalar* bo‘limida arizani tasdiqlang.
3. **Talaba** rolida *Mening ishim → Hujjatlar* bo‘limida fayl yuklang (“Namunaviy fayl tanlash” ham mumkin).
4. **Ilmiy rahbar** rolida (talabaga biriktirilgan rahbarni tanlang) *Rahbar paneli* orqali bosqichni tasdiqlang yoki qayta ishlashga yuboring.

## Asosiy qoidalar

- Har bir rahbarning talabalar kvotasi bor; to‘lgan kvotaga yangi talaba biriktirilmaydi.
- Mavzu darajasi (bakalavr yoki magistratura) talaba darajasiga mos bo‘lishi kerak.
- Talabada bir vaqtda faqat bitta kutilayotgan ariza bo‘ladi.
- Antiplagiat bosqichi uchun minimal originallik: bakalavr 70%, magistratura 80%. Bu namunaviy qiymatlar bo‘lib, rasmiy me’yor emas. Ularni `src/data/mockData.js` faylidagi `MIN_ORIGINALITY` da o‘zgartiring.
- 100% ko‘rsatkich faqat barcha bosqichlar tasdiqlangach qo‘yiladi.
- “Muddati o‘tgan” holati joriy bosqich muddati bo‘yicha aniqlanadi.

## Ma’lumotlar

- O‘zgarishlar brauzerning `localStorage` xotirasida saqlanadi.
- Chap menyudagi **“Ma’lumotlarni asl holiga qaytarish”** tugmasi boshlang‘ich holatni tiklaydi (yorug‘/qorong‘i mavzu tanlovi saqlanadi).
- Namunaviy sanalar ilova birinchi ochilgan (yoki qayta tiklangan) kunga nisbatan hisoblanadi.
- Barcha ismlar, elektron manzillar va ko‘rsatkichlar to‘qib chiqarilgan. OTM nomlari faqat namoyish uchun ishlatilgan.

## Eksport

CSV fayli UTF-8 (BOM) kodlashida, ajratuvchisi nuqtali vergul (`;`). Agar Excel sozlamalarida boshqa ajratuvchi tanlangan bo‘lsa, *Ma’lumotlar → Matn/CSV dan* orqali import qiling. Chop etish tugmasi A4 albom formatiga mos ko‘rinishni ochadi.

## Demo versiya cheklovlari

Bu ilovada server qismi va autentifikatsiya yo‘q; rollar faqat namoyish uchun. Yuklangan fayllarning mazmuni saqlanmaydi (faqat nomi, hajmi va izohi). Real foydalanish uchun server, ma’lumotlar bazasi, kirish tizimi va server tomonida ruxsatlarni tekshirish zarur. Shriftlar Google Fonts’dan yuklanadi; internet bo‘lmasa, tizim shrifti ishlatiladi.

## Loyiha tuzilmasi

```
src/
  main.jsx, App.jsx, index.css
  data/mockData.js        namunaviy ma’lumotlar va bosqichlar
  store/AppContext.jsx    holat va localStorage
  store/actions.js        biznes qoidalari
  utils/helpers.js        hisob-kitob, sana, CSV
  components/ui/          tugma, oyna, bildirishnoma
  components/layout/      yon menyu va yuqori panel
  components/pages/       sahifalar va talaba paneli
```
