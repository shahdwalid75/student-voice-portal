import { useState } from "react";
import { submitAuth } from "../lib/auth";

const inp = "w-full px-3 py-2.5 border border-bd rounded-lg bg-bg text-tx";

export default function Login() {
  const [em, setEm] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    if (!/^\S+@\S+\.\S+$/.test(em.trim())) {
      setErr("اكتب بريداً إلكترونياً صحيحاً.");
      return;
    }
    if (!pw || pw.length < 6) {
      setErr("اكتب كلمة المرور (6 أحرف على الأقل).");
      return;
    }

    setBusy(true);
    const res = await submitAuth({ mode: "login", form: { em, pw } });
    setBusy(false);

    if (!res.ok) {
      setErr(res.error);
      return;
    }
    window.location.href = "/portal";
  };

  return (
    <div className="min-h-screen bg-bg text-tx flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-card border border-bd rounded-2xl p-6 shadow-2xl">
        <h1 className="font-serif text-2xl m-0">تسجيل الدخول</h1>
        <p className="text-mut text-sm mt-1 mb-4">
          ادخل ببريدك الإلكتروني وكلمة المرور للوصول إلى منصة صوت الطالب.
        </p>

        <form onSubmit={handleSubmit}>
          <label className="block mt-3 mb-1 font-semibold text-sm">
            البريد الإلكتروني
          </label>
          <input
            className={`${inp} text-right`}
            dir="ltr"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={em}
            onChange={(e) => setEm(e.target.value)}
          />

          <label className="block mt-3 mb-1 font-semibold text-sm">
            كلمة المرور
          </label>
          <input
            className={`${inp} text-right`}
            dir="ltr"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
          />

          <div className="text-red-600 text-sm min-h-[1.3em] mt-2" role="alert">
            {err}
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full mt-2 py-3 rounded-xl bg-acc text-[#14213d] font-semibold hover:brightness-110 disabled:opacity-50"
          >
            {busy ? "جارٍ الدخول…" : "تسجيل الدخول"}
          </button>
        </form>

        <div className="flex items-center justify-between text-sm text-mut mt-4 pt-3 border-t border-bd">
          <a href="/#reg" className="text-acc font-semibold hover:underline">
            إنشاء حساب جديد
          </a>
          <a href="/" className="hover:underline">
            العودة للرئيسية
          </a>
        </div>
      </div>
    </div>
  );
}