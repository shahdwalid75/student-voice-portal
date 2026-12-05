// إعدادات الاتصال بالباك اند.
// بنستخدم بروكسي Vite (انظر vite.config.js) فتتحول /api إلى http://localhost:5000 بدون مشاكل CORS.
// لتغيير العنوان (مثلاً بعد النشر) ضع VITE_API_BASE في ملف .env  مثال: VITE_API_BASE=https://api.example.com
export const API_BASE = import.meta.env.VITE_API_BASE ?? "";
export const FEEDBACK_URL = `${API_BASE}/api/feedback`; // الشكاوى والمقترحات
export const REGISTER_URL = `${API_BASE}/api/auth/register`; // بيانات التسجيل (غيّره لو عندك مسار منفصل مثل /api/register)
export const LOGIN_URL = `${API_BASE}/api/auth/login`;