import { useState, useEffect } from "react";
import { submitAuth } from "../lib/auth";

const inp = "w-full px-3 py-2.5 border border-bd rounded-lg bg-bg text-tx";

export default function AuthModal({ open, onClose, onSuccess }) {
  const [em, setEm] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErr("");
    setPw("");
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(em.trim())) {
      setErr("اكتب بريداً إلكترونياً صحيحاً.");
      return;
    }
    if (!pw || pw.length < 6) {
      setErr("اكتب كلمة المرور (6 أحرف على الأقل).");
      return;
    }
    setBusy(true);
    setErr("");
    const res = await submitAuth({ mode: "login", form: { em, pw } });
    setBusy(false);
    if (!res.ok) {
      setErr(res.error);
      return;
    }
    onSuccess?.(res.data);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="تسجيل الدخول"
    >
      <div
        className="w-full max-w-md bg-card text-tx border border-bd rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="font-serif text-2xl m-0">تسجيل الدخول</h2>
            <p className="text-mut text-sm m-0 mt-1">
              ادخل بحسابك للوصول إلى منصة صوت الطالب.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-lg border border-bd text-mut hover:text-tx grid place-items-center"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleLogin}>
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
            {busy ? "جارٍ الدخول…" : "دخول إلى المنصة"}
          </button>
        </form>

        <div className="text-center text-sm text-mut mt-4 pt-3 border-t border-bd">
          ليس لديك حساب؟{" "}
          <a
            href="#reg"
            onClick={onClose}
            className="text-acc font-semibold hover:underline"
          >
            أنشئ حساباً جديداً
          </a>
        </div>
      </div>
    </div>
  );
}