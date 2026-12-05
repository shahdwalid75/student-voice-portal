// طبقة البيانات (هجينة):
//  - الإضافة والتسجيل  → تُرسل إلى الباك اند عبر POST (src/config.js)
//  - التحميل            → GET من نفس المسار، ويُدمج مع نسخة محلية
//  - التصويت وتغيير الحالة → محلياً (localStorage) + PATCH اختياري للباك اند مع إرسال التوكن
// لو الباك اند مقفول، المشروع يكمل شغال بالتخزين المحلي بدون أخطاء.
import { FEEDBACK_URL, REGISTER_URL, LOGIN_URL } from "../config";

const PFX = "svp:";
const TOKEN_KEY = PFX + "token";
const AUTH_USER_KEY = PFX + "auth_user";
const bus = new EventTarget();

const read = (p) => {
  try {
    return JSON.parse(localStorage.getItem(PFX + p) || "{}");
  } catch {
    return {};
  }
};

const write = (p, o) => {
  localStorage.setItem(PFX + p, JSON.stringify(o));
  bus.dispatchEvent(new Event(p));
};

const rid = () =>
  "d_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// دوال إدارة التوكن والمستخدم المسجل دخوله
export const getToken = () => localStorage.getItem(TOKEN_KEY) || "";

export const getAuthUser = () => {
  try {
    return JSON.parse(localStorage.getItem(AUTH_USER_KEY) || "null");
  } catch {
    return null;
  }
};

export const setSession = ({ token, user: authUser } = {}) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (authUser) localStorage.setItem(AUTH_USER_KEY, JSON.stringify(authUser));
  bus.dispatchEvent(new Event("auth"));
};

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
  bus.dispatchEvent(new Event("auth"));
};

export const isAuthenticated = () => Boolean(getToken() && getAuthUser());

async function send(url, body, method = "POST") {
  try {
    const token = getToken();
    const headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;

    const r = await fetch(url, {
      method,
      headers,
      body: JSON.stringify(body),
    });

    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = data?.message || data?.error || "HTTP " + r.status;
      return { ok: false, status: r.status, error: msg, data };
    }
    return { ok: true, status: r.status, data };
  } catch (e) {
    console.warn("[backend] تعذّر الاتصال بـ", url, e.message);
    return { ok: false, status: 0, error: e.message, data: null };
  }
}

// دوال المصادقة المباشرة مع الباك إند
export async function loginUser({ email, password }) {
  const res = await send(LOGIN_URL, { email, password }, "POST");
  if (res.ok && res.data?.token) {
    setSession({ token: res.data.token, user: res.data.user });
  }
  return res;
}

export async function registerUser({ name, email, password, code }) {
  const res = await send(REGISTER_URL, { name, email, password, code }, "POST");
  if (res.ok && res.data?.token) {
    setSession({ token: res.data.token, user: res.data.user });
  }
  return res;
}

const rowId = (x) => x?.id ?? x?._id ?? x?.data?._id ?? x?.data?.id;

function collection(path) {
  const isPosts = path === "posts";
  return {
    doc: (id) => ({
      get: async () => read(path)[id] ?? null,
      set: async (d) => {
        const o = read(path);
        o[id] = d;
        write(path, o);
      },
      update: async (d) => {
        const o = read(path);
        o[id] = { ...o[id], ...d };
        write(path, o);
        if (isPosts) {
          const res = await send(`${FEEDBACK_URL}/${id}`, d, "PATCH");
          if (!res.ok) {
            console.warn("[backend] فشل تحديث الشكوى في الباك إند:", res.error);
          }
          return res;
        }
        return { ok: true };
      },
      delete: async () => {
        const o = read(path);
        delete o[id];
        write(path, o);
      },
    }),
    add: async (d) => {
      const res = isPosts
        ? await send(FEEDBACK_URL, { kind: "feedback", ...d }, "POST")
        : null;
      const id = rowId(res?.data) || rid();
      const o = read(path);
      o[id] = d;
      write(path, o);
      return { id, apiResult: res };
    },
    onSnapshot: (cb) => {
      const emit = () =>
        cb({
          docs: Object.entries(read(path)).map(([id, d]) => ({
            id,
            data: () => d,
          })),
        });
      const onStorage = (e) => {
        if (e.key === PFX + path) emit();
      };
      emit();
      bus.addEventListener(path, emit);
      window.addEventListener("storage", onStorage);
      if (isPosts) {
        fetch(FEEDBACK_URL)
          .then((r) => r.json())
          .then((j) => {
            const arr = Array.isArray(j) ? j : j?.data || j?.feedback || [];
            if (!Array.isArray(arr) || !arr.length) return;
            const o = read(path);
            arr.forEach((x) => {
              const id = rowId(x);
              if (id) {
                o[id] = {
                  ...x,
                  ...o[id],
                  id: undefined,
                  _id: undefined,
                };
              }
            });
            write(path, o);
          })
          .catch(() => {});
      }
      return () => {
        bus.removeEventListener(path, emit);
        window.removeEventListener("storage", onStorage);
      };
    },
  };
}

const myId = () => {
  const authUser = getAuthUser();
  return authUser?.id || authUser?._id || null;
};

const user = {
  id: async () => myId(),
  canEdit: () => {
    const authUser = getAuthUser();
    return authUser?.role === "admin";
  },
  logout: () => {
    clearSession();
    window.location.href = "/login";
  },
  profiles: async (ids) =>
    Object.fromEntries(
      ids.map((i) => [i, { name: (read("data/users/" + i).profile || {}).name }])
    ),
};

const downloads = {
  save: async ({ filename, data }) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([data], { type: "text/csv;charset=utf-8" })
    );
    a.download = filename;
    a.click();
    return { status: "saved" };
  },
};

const db = { collection };
export const getCap = async (name) => ({ db, user, downloads }[name]);