import { LOGIN_URL, REGISTER_URL } from "../config";
import { setSession } from "./backend";

export async function submitAuth({ mode, form }) {
  const isLogin = mode === "login";
  const url = isLogin ? LOGIN_URL : REGISTER_URL;

  const payload = isLogin
    ? { email: form.em.trim(), password: form.pw }
    : {
        name: form.nm.trim(),
        code: form.cd.trim(),
        email: form.em.trim(),
        password: form.pw,
        level: form.lv,
      };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        error: data?.message || data?.error || "تعذّر إتمام الطلب، تأكد من البيانات.",
      };
    }

    if (data?.token) {
      setSession({ token: data.token, user: data.user });
    }

    return { ok: true, data };
  } catch {
    return { ok: false, error: "تعذّر الاتصال بالخادم." };
  }
}