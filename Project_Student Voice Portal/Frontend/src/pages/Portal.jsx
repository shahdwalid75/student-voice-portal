import { useState, useEffect, useMemo } from "react";
import { getCap } from "../lib/backend";
const CATS = [
  "المواد والمناهج",
  "أعضاء هيئة التدريس",
  "المعامل والتجهيزات",
  "المباني والخدمات",
  "الجداول والامتحانات",
  "الأنشطة الطلابية",
  "أخرى",
];
const ST = {
  new: "جديد",
  review: "قيد المراجعة",
  progress: "قيد التنفيذ",
  done: "تم الحل",
};
const COL = {
  new: "var(--c-new)",
  review: "var(--c-review)",
  progress: "var(--c-progress)",
  done: "var(--c-done)",
};
const ICON = {
  home: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  feed: "M4 6h16M4 12h16M4 18h10",
  new: "M12 5v14M5 12h14",
  admin: "M4 20V10M10 20V4M16 20v-8M22 20H2",
};
const cx = (...a) => a.filter(Boolean).join(" ");
const fmt = (t) => (t ? new Date(t).toLocaleDateString("ar-EG") : "");
const inp = "w-full px-3 py-2.5 border border-bd rounded-lg bg-card text-tx";

/* ---------- Backend hook (claude.ai db + user) ---------- */
function useBackend() {
  const [be, setBe] = useState({
    db: null,
    user: null,
    dl: null,
    uid: null,
    admin: false,
    err: false,
  });
  const [posts, setPosts] = useState([]),
    [votes, setVotes] = useState([]),
    [loaded, setLoaded] = useState(false),
    [names, setNames] = useState({});
  useEffect(() => {
    (async () => {
      let db, user, dl;
      try {
        db = await getCap("db");
        user = await getCap("user");
        dl = await getCap("downloads");
      } catch (_) {}
      if (!db) {
        setBe((b) => ({ ...b, err: true }));
        setLoaded(true);
        return;
      }
      let uid = null;
      try {
        uid = await user.id();
      } catch (_) {}
      setBe({ db, user, dl, uid, admin: !!user?.canEdit?.(), err: false });
      db.collection("posts").onSnapshot(
        (s) => {
          setPosts(s.docs.map((d) => ({ id: d.id, ...d.data() })));
          setLoaded(true);
        },
        () => setLoaded(true),
      );
      db.collection("votes").onSnapshot((s) =>
        setVotes(s.docs.map((d) => d.data())),
      );
    })();
  }, []);
  useEffect(() => {
    const ids = [
      ...new Set(
        posts
          .filter((p) => !p.anon && p.authorId && !(p.authorId in names))
          .map((p) => p.authorId),
      ),
    ];
    if (!ids.length || !be.user?.profiles) return;
    be.user
      .profiles(ids)
      .then((ps) =>
        setNames((n) => {
          const m = { ...n };
          ids.forEach((i) => (m[i] = (ps[i] && ps[i].name) || "طالب"));
          return m;
        }),
      )
      .catch(() => {});
  }, [posts, be.user]);
  const all = useMemo(() => {
    const c = {},
      m = {};
    votes.forEach((v) => {
      c[v.postId] = (c[v.postId] || 0) + 1;
      if (v.uid === be.uid) m[v.postId] = 1;
    });
    return posts.map((p) => ({
      ...p,
      n: c[p.id] || 0,
      mine: !!m[p.id],
      author: p.anon ? "طالب مجهول" : p.name || names[p.authorId] || "طالب",
    }));
  }, [posts, votes, names, be.uid]);
  return { ...be, all, votes, loaded };
}
const byVotes = (a) =>
  [...a].sort((x, y) => y.n - x.n || (y.createdAt || 0) - (x.createdAt || 0));

/* ---------- UI pieces ---------- */
function Admin({ p, onSave }) {
  const [st, setSt] = useState(p.status),
    [rp, setRp] = useState(p.reply || "");
  return (
    <div className="flex flex-wrap gap-2 mt-3.5 pt-3.5 border-t border-dashed border-bd">
      <select
        className={cx(inp, "!w-auto")}
        value={st}
        onChange={(e) => setSt(e.target.value)}
      >
        {Object.entries(ST).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
      <input
        className={cx(inp, "flex-1 min-w-[180px]")}
        placeholder="ردّ الإدارة…"
        value={rp}
        onChange={(e) => setRp(e.target.value)}
      />
      <button
        className="px-5 py-2 rounded-lg bg-pri text-white font-semibold"
        onClick={() => onSave(p, st, rp.trim())}
      >
        حفظ
      </button>
    </div>
  );
}
function Post({ p, rank, admin, onVote, onSave }) {
  return (
    <article
      className="flex gap-4 bg-card border border-bd border-s-4 rounded-xl p-4 mb-3.5"
      style={{ borderInlineStartColor: COL[p.status] }}
    >
      {rank ? (
        <div className="font-serif text-2xl text-acc min-w-[26px]">{rank}</div>
      ) : null}
      {!admin && (
        <button
          aria-label="تصويت"
          disable={admin}
          onClick={() => onVote(p)}
          className={cx(
            "flex flex-col items-center min-w-[58px] h-fit px-1.5 py-2 border rounded-xl transition",
            p.mine
              ? "bg-pri text-white border-pri"
              : "bg-bg text-mut border-bd hover:border-acc",
          )}
        >
          <svg width="16" height="16" viewBox="0 0 16 16">
            <path d="M8 3l6 8H2z" fill="currentColor" />
          </svg>
          <b className="text-xl leading-snug">{p.n}</b>
          <small className="text-[11px]">صوت</small>
        </button>
      )}
      <div className="flex-1 min-w-0">
        <h3 className="m-0 mb-1.5 text-lg font-semibold">{p.title}</h3>
        <div className="flex flex-wrap gap-x-3.5 text-[13px] text-mut items-center">
          <span
            className="font-semibold flex items-center gap-1.5"
            style={{ color: COL[p.status] }}
          >
            <i
              className="w-2 h-2 rounded-full inline-block"
              style={{ background: COL[p.status] }}
            ></i>
            {ST[p.status]}
          </span>
          <span>
            {p.type} • {p.cat}
          </span>
          <span>{p.author}</span>
          <span>{fmt(p.createdAt)}</span>
          <span className="font-semibold text-tx">عدد الأصوات: {p.n}</span>
        </div>
        <p className="mt-2 text-mut whitespace-pre-wrap break-words max-w-prose">
          {p.body}
        </p>
        {p.reply && (
          <div className="mt-3 px-3.5 py-2.5 bg-soft border-s-[3px] border-acc rounded text-sm">
            <b className="text-xs text-acc">ردّ إدارة الكلية</b>
            <br />
            {p.reply}
          </div>
        )}
        {admin && (
          <Admin
            key={p.id + p.status + (p.reply || "")}
            p={p}
            onSave={onSave}
          />
        )}
      </div>
    </article>
  );
}
const Empty = ({ t, s }) => (
  <div className="text-center text-mut py-10 px-4">
    <h3 className="m-0 text-tx font-semibold">{t}</h3>
    {s}
  </div>
);
const Kpi = ({ l, v, dark }) => (
  <div
    className={cx(
      "rounded-xl px-4 py-3.5 border",
      dark ? "bg-white/10 border-white/15" : "bg-card border-bd",
    )}
  >
    <span className={cx("text-[13px]", dark ? "text-stone-300" : "text-mut")}>
      {l}
    </span>
    <b
      className={cx(
        "block text-3xl font-semibold leading-snug",
        dark && "text-acc",
      )}
    >
      {v}
    </b>
  </div>
);
const Skel = () => (
  <div>
    {[1, 2, 3].map((i) => (
      <div
        key={i}
        className="h-24 rounded-xl bg-soft animate-pulse mb-3.5"
      ></div>
    ))}
  </div>
);
function kpis(a, nv) {
  const d = a.filter((p) => p.status === "done").length;
  return [
    ["إجمالي الموضوعات", a.length],
    ["بانتظار المراجعة", a.filter((p) => p.status === "new").length],
    [
      "قيد المتابعة",
      a.filter((p) => p.status === "progress" || p.status === "review").length,
    ],
    ["تم حلّها", d],
    ["نسبة الحل", a.length ? Math.round((d / a.length) * 100) + "%" : "0%"],
    ["إجمالي الأصوات", nv],
  ];
}

function Home({ a, nv, go, ctx }) {
  const top = byVotes(a.filter((p) => p.status !== "done")).slice(0, 3),
    done = a
      .filter((p) => p.status === "done")
      .sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0))
      .slice(0, 2);
  const List = (l, rk, e1, e2) =>
    l.length ? (
      l.map((p, i) => <Post key={p.id} p={p} rank={rk ? i + 1 : 0} {...ctx} />)
    ) : (
      <Empty t={e1} s={e2} />
    );
  return (
    <div>
      <div className="bg-pri text-stone-100 rounded-2xl p-6 md:p-10 mb-6">
        <h1 className="font-serif text-3xl md:text-5xl leading-tight m-0 mb-2.5 text-white max-w-[20ch]">
          صوتك يصل إلى إدارة الكلية، وأولوياتك يحددها زملاؤك.
        </h1>
        <p className="m-0 mb-5 max-w-[54ch] opacity-80">
          اطرح مشكلة أو فكرة بهويتك أو دونها. الموضوعات الأعلى تصويتاً تُعرض على
          الإدارة أولاً، وتتابع حالتها حتى الحل.
        </p>
        <button
          onClick={() => go("new")}
          className="px-6 py-2.5 rounded-lg bg-acc text-[#14213d] font-semibold hover:brightness-110"
        >
          اطرح موضوعاً الآن
        </button>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(135px,1fr))] gap-3 mt-6">
          {kpis(a, nv)
            .slice(0, 4)
            .map(([l, v]) => (
              <Kpi key={l} l={l} v={v} dark={true} />
            ))}
        </div>
      </div>
      <h2 className="flex justify-between items-center text-lg font-semibold mt-6 mb-3">
        الأكثر تصويتاً الآن{" "}
        <a
          onClick={() => go("feed")}
          className="text-sm text-acc cursor-pointer font-medium"
        >
          عرض الكل
        </a>
      </h2>
      {List(
        top,
        true,
        "لا توجد موضوعات بعد",
        "كن أول من يطرح فكرة لصالح زملائك.",
      )}
      <h2 className="text-lg font-semibold mt-6 mb-3">حلول حديثة من الإدارة</h2>
      {List(
        done,
        false,
        "لم تُسجَّل حلول بعد",
        "ستظهر هنا الموضوعات التي تغلقها الإدارة.",
      )}
    </div>
  );
}
function Feed({ a, uid, ctx }) {
  const [q, setQ] = useState(""),
    [cat, setCat] = useState(""),
    [sort, setSort] = useState("v"),
    [f, setF] = useState(""),
    [mineOnly, setMine] = useState(false);
  let l = a.filter(
    (p) =>
      (!f || p.status === f) &&
      (!cat || p.cat === cat) &&
      (!q || (p.title + p.body).includes(q)) &&
      (!mineOnly || p.authorId === uid),
  );
  l =
    sort === "d"
      ? [...l].sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0))
      : byVotes(l);
  const chip = (on, fn, t) => (
    <button
      key={t}
      onClick={fn}
      className={cx(
        "px-3.5 py-1.5 rounded-full border text-sm",
        on ? "bg-pri text-white border-pri" : "bg-card text-mut border-bd",
      )}
    >
      {t}
    </button>
  );
  return (
    <div>
      <h1 className="font-serif text-3xl m-0 mb-1">الموضوعات</h1>
      <p className="text-mut mb-5">
        صوّت على ما يهمك؛ كل صوت يرفع الموضوع في أولويات الإدارة.
      </p>
      <div className="flex flex-wrap gap-2.5">
        <input
          className={cx(inp, "flex-[2] min-w-[150px]")}
          placeholder="ابحث…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          className={cx(inp, "flex-1 min-w-[150px]")}
          value={cat}
          onChange={(e) => setCat(e.target.value)}
        >
          <option value="">كل التصنيفات</option>
          {CATS.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          className={cx(inp, "flex-1 min-w-[150px]")}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="v">الأعلى تصويتاً</option>
          <option value="d">الأحدث</option>
        </select>
      </div>
      <div className="flex flex-wrap gap-2 my-3.5">
        {[["", "الكل"], ...Object.entries(ST)].map(([k, v]) =>
          chip(
            f === k && !mineOnly,
            () => {
              setF(k);
              setMine(false);
            },
            `${v} (${k ? a.filter((p) => p.status === k).length : a.length})`,
          ),
        )}
        {chip(mineOnly, () => setMine(true), "موضوعاتي")}
      </div>
      {l.length ? (
        l.map((p) => <Post key={p.id} p={p} {...ctx} />)
      ) : (
        <Empty
          t="لا نتائج مطابقة"
          s="جرّب تغيير الفلاتر أو اطرح موضوعاً جديداً."
        />
      )}
    </div>
  );
}
function NewPost({ be, toast, go }) {
  const [t, setT] = useState(""),
    [b, setB] = useState(""),
    [type, setType] = useState("شكوى"),
    [cat, setCat] = useState(CATS[0]),
    [anon, setAnon] = useState(true),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);
  const send = async () => {
    if (t.trim().length < 5 || b.trim().length < 10) {
      setErr("اكتب عنواناً وتفاصيل كافية.");
      return;
    }
    if (!be.db || !be.uid) {
      setErr("سجّل الدخول أولاً للمشاركة.");
      return;
    }
    setBusy(true);
    try {
      await be.db.collection("posts").add({
        title: t.trim(),
        body: b.trim(),
        type,
        cat,
        anon,
        authorId: be.uid,
        status: "new",
        reply: "",
        createdAt: Date.now(),
      });
      toast("تم إرسال موضوعك بنجاح");
      go("feed");
    } catch (e) {
      setErr("تعذّر الإرسال: " + (e.message || e.code));
      setBusy(false);
    }
  };
  const L = (t) => (
    <label className="block mt-3.5 mb-1 font-semibold text-sm">{t}</label>
  );
  return (
    <div>
      <h1 className="font-serif text-3xl m-0 mb-1">طرح موضوع جديد</h1>
      <p className="text-mut mb-5">
        كن محدداً قدر الإمكان؛ التفاصيل الواضحة تُسرّع الاستجابة.
      </p>
      <div className="bg-card border border-bd rounded-xl p-5">
        <div className="flex flex-wrap gap-2.5">
          <div className="flex-1 min-w-[150px]">
            {L("النوع")}
            <select
              className={inp}
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option>شكوى</option>
              <option>مقترح</option>
            </select>
          </div>
          <div className="flex-1 min-w-[150px]">
            {L("التصنيف")}
            <select
              className={inp}
              value={cat}
              onChange={(e) => setCat(e.target.value)}
            >
              {CATS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
        {L("العنوان")}
        <input
          className={inp}
          maxLength="100"
          placeholder="مثال: نقص أجهزة في معمل الحاسب"
          value={t}
          onChange={(e) => setT(e.target.value)}
        />
        {L("التفاصيل")}
        <textarea
          className={inp}
          rows="6"
          maxLength="1500"
          placeholder="اشرح المشكلة أو الفكرة والحل المقترح…"
          value={b}
          onChange={(e) => setB(e.target.value)}
        ></textarea>
        <div className="flex gap-2.5 my-4 p-3.5 bg-soft rounded-lg">
          <input
            type="checkbox"
            id="an"
            checked={anon}
            onChange={(e) => setAnon(e.target.checked)}
          />
          <label htmlFor="an">
            إخفاء هويتي. يظهر الموضوع باسم «طالب مجهول» للجميع.
          </label>
        </div>
        <button
          disabled={busy}
          onClick={send}
          className="px-6 py-2.5 rounded-lg bg-acc text-[#14213d] font-semibold disabled:opacity-50"
        >
          إرسال الموضوع
        </button>
        <span className="text-red-600 ms-3">{err}</span>
      </div>
    </div>
  );
}
function Donut({ a }) {
  const R = 42,
    C = 2 * Math.PI * R,
    tot = a.length || 1;
  let off = 0;
  return (
    <div className="flex items-center gap-5 flex-wrap">
      <svg width="130" height="130" viewBox="0 0 120 120">
        <circle
          r={R}
          cx="60"
          cy="60"
          fill="none"
          stroke="var(--soft)"
          strokeWidth="18"
        />
        {a.length
          ? Object.keys(ST).map((k) => {
              const len = (a.filter((p) => p.status === k).length / tot) * C,
                o = off;
              off += len;
              return (
                <circle
                  key={k}
                  r={R}
                  cx="60"
                  cy="60"
                  fill="none"
                  stroke={COL[k]}
                  strokeWidth="18"
                  strokeDasharray={len + " " + (C - len)}
                  strokeDashoffset={-o}
                  transform="rotate(-90 60 60)"
                />
              );
            })
          : null}
        <text
          x="60"
          y="66"
          textAnchor="middle"
          fontSize="20"
          fontWeight="600"
          fill="var(--tx)"
        >
          {a.length}
        </text>
      </svg>
      <div className="text-sm grid gap-1">
        {Object.entries(ST).map(([k, v]) => (
          <div key={k} className="flex items-center gap-2">
            <i
              className="w-2.5 h-2.5 rounded-sm inline-block"
              style={{ background: COL[k] }}
            ></i>
            {v}: <b>{a.filter((p) => p.status === k).length}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
function Activity({ a }) {
  const days = [...Array(14)].map((_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - 13 + i);
    return d.getTime();
  });
  const cnt = days.map(
      (t) =>
        a.filter((p) => p.createdAt >= t && p.createdAt < t + 864e5).length,
    ),
    m = Math.max(1, ...cnt);
  return (
    <svg
      viewBox="0 0 560 110"
      width="100%"
      role="img"
      aria-label="النشاط اليومي"
    >
      {cnt.map((n, i) => {
        const h = (n / m) * 70;
        return (
          <g key={i}>
            <rect
              x={i * 40 + 6}
              y={80 - h}
              width="28"
              height={Math.max(h, 2)}
              rx="4"
              fill="var(--acc)"
            />
            <text
              x={i * 40 + 20}
              y={74 - h}
              textAnchor="middle"
              fontSize="11"
              fill="var(--mut)"
            >
              {n || ""}
            </text>
            <text
              x={i * 40 + 20}
              y="100"
              textAnchor="middle"
              fontSize="10"
              fill="var(--mut)"
            >
              {new Date(days[i]).getDate()}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
function AdminView({ a, nv, be, toast, ctx }) {
  const [f, setF] = useState("");
  const mx = Math.max(
    1,
    ...CATS.map((c) => a.filter((p) => p.cat === c).length),
  );
  const exp = async () => {
    if (!be.dl) {
      toast("التصدير غير متاح");
      return;
    }
    const q = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"',
      rows = [
        [
          "الترتيب",
          "العنوان",
          "النوع",
          "التصنيف",
          "الأصوات",
          "الحالة",
          "ردّ الإدارة",
          "التاريخ",
        ],
      ];
    byVotes(a).forEach((p, i) =>
      rows.push([
        i + 1,
        p.title,
        p.type,
        p.cat,
        p.n,
        ST[p.status],
        p.reply,
        fmt(p.createdAt),
      ]),
    );
    try {
      await be.dl.save({
        filename: "student-voice-report.csv",
        data: "\ufeff" + rows.map((r) => r.map(q).join(",")).join("\n"),
      });
      toast("تم تجهيز التقرير");
    } catch (_) {
      toast("لم يتم التصدير");
    }
  };
  const P = (t, c) => (
    <div className="bg-card border border-bd rounded-xl p-5">
      <h3 className="m-0 mb-3.5 text-base font-semibold">{t}</h3>
      {c}
    </div>
  );
  const l = byVotes(a.filter((p) => !f || p.status === f));
  return (
    <div>
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl m-0 mb-1">لوحة إدارة الكلية</h1>
          <p className="text-mut mb-5">
            نظرة شاملة وأولويات مرتبة بتصويت الطلاب.
          </p>
        </div>
        <button
          onClick={exp}
          className="h-fit px-5 py-2.5 rounded-lg bg-pri text-white font-semibold"
        >
          تصدير تقرير CSV
        </button>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(135px,1fr))] gap-3 mb-6">
        {kpis(a, nv).map(([k, v]) => (
          <Kpi key={k} l={k} v={v} />
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-3.5">
        {P("توزيع الحالات", <Donut a={a} />)}
        {P(
          "الموضوعات حسب التصنيف",
          CATS.map((c) => {
            const n = a.filter((p) => p.cat === c).length;
            return (
              <div key={c} className="my-2 text-sm">
                <span>
                  {c} <b>{n}</b>
                </span>
                <div className="h-2 bg-soft rounded mt-1 overflow-hidden">
                  <i
                    className="block h-full bg-acc rounded"
                    style={{ width: (n / mx) * 100 + "%" }}
                  ></i>
                </div>
              </div>
            );
          }),
        )}
      </div>
      <div className="mt-3.5">
        {P("النشاط خلال آخر 14 يوماً", <Activity a={a} />)}
      </div>
      <h2 className="text-lg font-semibold mt-6 mb-3">قائمة الأولويات</h2>
      <div className="flex flex-wrap gap-2 mb-3.5">
        {[["", "الكل"], ...Object.entries(ST)].map(([k, v]) => (
          <button
            key={k}
            onClick={() => setF(k)}
            className={cx(
              "px-3.5 py-1.5 rounded-full border text-sm",
              f === k
                ? "bg-pri text-white border-pri"
                : "bg-card text-mut border-bd",
            )}
          >
            {v}
          </button>
        ))}
      </div>
      {l.length ? (
        l.map((p, i) => (
          <Post key={p.id} p={p} rank={i + 1} {...ctx} admin={true} />
        ))
      ) : (
        <Empty t="لا توجد عناصر" s="" />
      )}
    </div>
  );
}

/* ---------- App ---------- */
function App() {
  const be = useBackend(),
    [view, setView] = useState("home"),
    [msg, setMsg] = useState("");
  const isAdmin = !!be.admin;

  const toast = (t) => {
    setMsg(t);
    clearTimeout(window.__t);
    window.__t = setTimeout(() => setMsg(""), 2600);
  };
  const go = (v) => {
    setView(v);
    scrollTo(0, 0);
  };
  const onVote = async (p) => {
    if (isAdmin) return;
    if (!be.db || !be.uid) {
      toast("سجّل الدخول للتصويت");
      return;
    }
    try {
      const ref = be.db.collection("votes").doc(p.id + "_" + be.uid);
      p.mine
        ? await ref.delete()
        : await ref.set({ postId: p.id, uid: be.uid, at: Date.now() });
    } catch (e) {
      toast("تعذّر التنفيذ");
    }
  };
  const onSave = async (p, status, reply) => {
    try {
      await be.db.collection("posts").doc(p.id).update({ status, reply });
      toast("تم حفظ التحديث");
    } catch (e) {
      toast("تعذّر الحفظ");
    }
  };
  const ctx = { onVote, onSave, admin: isAdmin };
  const tabs = [
    ["home", "الرئيسية"],
    ["feed", "الموضوعات"],
    ...(!isAdmin ? [["new", "طرح موضوع"]] : []),
    ...(isAdmin ? [["admin", "لوحة الإدارة"]] : []),
  ];
  const body = !be.loaded ? (
    <Skel />
  ) : view === "home" ? (
    <Home a={be.all} nv={be.votes.length} go={go} ctx={ctx} />
  ) : view === "feed" ? (
    <Feed a={be.all} uid={be.uid} ctx={ctx} />
  ) : view === "new" ? (
    <NewPost be={be} toast={toast} go={go} />
  ) : (
    <AdminView
      a={be.all}
      nv={be.votes.length}
      be={be}
      toast={toast}
      ctx={ctx}
    />
  );
  return (
    <div className="md:grid md:grid-cols-[250px_1fr] min-h-screen">
      <aside className="fixed bottom-0 inset-x-0 z-10 bg-pri text-stone-200 flex md:sticky md:top-0 md:h-screen md:flex-col md:gap-1.5 md:p-4 px-1.5 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom,0px))]">
        <div className="hidden md:block font-serif text-2xl text-white px-2.5">
          صوت الطالب
          <small className="block font-sans text-xs opacity-60 font-normal">
            منصة المقترحات والشكاوى الأكاديمية
          </small>
        </div>
        <nav className="flex md:flex-col w-full justify-around md:justify-start gap-1 md:mt-5">
          {tabs.map(([k, t]) => (
            <button
              key={k}
              onClick={() => go(k)}
              className={cx(
                "flex flex-1 md:flex-none flex-col md:flex-row items-center gap-0.5 md:gap-3 px-2 py-1.5 md:px-3 md:py-2.5 rounded-lg text-[11px] md:text-base md:text-start",
                view === k
                  ? "bg-white/15 text-white md:shadow-[inset_-3px_0_var(--acc)]"
                  : "opacity-80 hover:bg-white/10",
              )}
            >
              <svg
                className="w-5 h-5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={ICON[k]} />
              </svg>
              {t}
            </button>
          ))}
        </nav>
        <div className="hidden md:block mt-auto text-xs p-2.5">
          {be.uid ? (
            <div className="flex items-center justify-between gap-2">
              <span className="opacity-60">
                {be.admin ? "حساب الإدارة" : "حساب طالب"}
              </span>
              <button
                type="button"
                onClick={() => be.user?.logout?.()}
                className="px-2.5 py-1 rounded-md border border-white/20 text-stone-200 hover:bg-white/10 text-[11px]"
              >
                تسجيل الخروج
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <span className="opacity-60">غير مسجل دخول</span>
              <a
                href="/login"
                className="px-2.5 py-1 rounded-md border border-white/20 text-stone-200 hover:bg-white/10 text-[11px]"
              >
                دخول
              </a>
            </div>
          )}
        </div>
      </aside>
      <main className="w-full max-w-5xl px-4 md:px-10 py-7 pb-28 md:pb-16">
        {be.err && (
          <div className="text-center text-mut py-6">
            افتح الصفحة داخل claude.ai مع تسجيل الدخول لتفعيل التصويت والحفظ.
          </div>
        )}
        {body}
      </main>
      <div
        role="status"
        className={cx(
          "fixed inset-x-0 mx-auto w-max max-w-[90%] bottom-[calc(84px+env(safe-area-inset-bottom,0px))] bg-pri text-white px-5 py-2.5 rounded-lg z-20 transition-opacity pointer-events-none",
          msg ? "opacity-100" : "opacity-0",
        )}
      >
        {msg}
      </div>
    </div>
  );
}

export default App;
