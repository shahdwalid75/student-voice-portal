# صوت الطالب — كلية الحاسبات والمعلومات، جامعة كفر الشيخ

React 18 + Vite + Tailwind CSS 3 + React Router. صفحتان: `/` (Landing + تسجيل) و `/portal` (المنصة + لوحة الإدارة).

## التشغيل
```bash
npm install
npm run dev        # http://localhost:5173
```
شغّل الباك اند على `http://localhost:5000` (الطلبات على `/api/*` تتحوّل له تلقائياً عبر بروكسي Vite).

## الربط بالباك اند
الإعدادات في `src/config.js` والمنطق في `src/lib/backend.js`:

| الإجراء | الطلب |
|---|---|
| إضافة شكوى/مقترح | `POST /api/feedback` بجسم JSON فيه `kind:"feedback"` و `title, body, type, cat, anon, authorId, status, createdAt` |
| التسجيل | `POST /api/feedback` بجسم JSON فيه `kind:"registration"` و `authorId, name, code, email, level, at` (غيّر `REGISTER_URL` لو عندك مسار منفصل) |
| تحميل الموضوعات | `GET /api/feedback` ← مصفوفة (أو `{data:[...]}`) |
| تحديث الحالة/الرد | `PATCH /api/feedback/:id` بجسم `{status, reply}` (اختياري) |

- التصويت حالياً محلي (localStorage) ولا يُرسل للباك اند.
- لو الباك اند غير متاح، المشروع يكمل بالتخزين المحلي (ستجد تحذيراً في الكونسول).
- لو الباك اند ما يدعم CORS وأنت لا تستخدم البروكسي، أضف `app.use(cors())`.

## وضع الإدارة (تجريبي)
افتح `http://localhost:5173/portal?admin=1` مرة واحدة فتظهر «لوحة الإدارة». للإنتاج استبدله بتسجيل دخول وصلاحيات حقيقية في الباك اند.

## هيكل المشروع
```
src/
  main.jsx            المسارات
  config.js           روابط الباك اند
  index.css           Tailwind + ألوان الثيم (فاتح/داكن) + الحركات
  lib/backend.js      طبقة البيانات
  pages/Landing.jsx   صفحة الهبوط والتسجيل
  pages/Portal.jsx    المنصة (الموضوعات، التصويت، لوحة الإدارة)
  assets/             صورة الكلية heroArt.js
```
لتغيير صورة الكلية: استبدل `src/assets/college.jpg`. الشعار الرسمي: عدّل الحرف «ك» في `Landing.jsx` (مكوّن `Header`).

## البناء
```bash
npm run build   # الناتج في dist/ (يحتاج SPA fallback على الاستضافة لمسار /portal)
```
