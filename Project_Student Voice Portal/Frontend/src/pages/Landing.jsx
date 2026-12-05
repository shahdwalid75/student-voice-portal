import {useState,useEffect,useRef} from "react";
import {getCap} from "../lib/backend";
import PHOTO from "../assets/college.jpg";
import HERO from "../assets/heroArt.js";
import { submitAuth } from "../lib/auth.js";

const PORTAL="/portal";
const enter=e=>{e.preventDefault();window.location.href=PORTAL};
const cx=(...a)=>a.filter(Boolean).join(" ");
const W="max-w-[1100px] mx-auto px-5";
const IC={code:"M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14",ai:"M7 7h10v10H7zM9 2v5M15 2v5M9 17v5M15 17v5M2 9h5M2 15h5M17 9h5M17 15h5",data:"M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6",sec:"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4",net:"M12 7.5v4M12 11.5l-6 5M12 11.5l6 5M14.5 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM7.5 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM21.5 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z",star:"M12 2l3 7 7 1-5 5 1.5 7L12 18l-6.5 4L7 15 2 10l7-1z",vote:"M12 4l7 9h-4v7H9v-7H5z",lock:"M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3",chart:"M4 20V10M10 20V4M16 20v-8M22 20H2"};
const Icon=({k})=>(<svg className="w-8 h-8 text-acc mb-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={IC[k]}/></svg>);
function Rv({children,className=""}){
  const r=useRef(),[on,setOn]=useState(false);
  useEffect(()=>{const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){setOn(true);io.disconnect()}},{threshold:.15});io.observe(r.current);return()=>io.disconnect()},[]);
  return (<div ref={r} className={cx(className,"rv",on&&"in")}>{children}</div>);
}
const Title=({t,s})=>(<Rv><h2 className="font-serif text-3xl md:text-4xl leading-snug m-0 mb-2">{t}</h2><p className="text-mut mb-8 max-w-[58ch]">{s}</p></Rv>);
const Card=({k,t,p})=>(<Rv className="bg-card border border-bd rounded-2xl p-5 transition hover:-translate-y-1.5 hover:border-acc hover:shadow-xl"><Icon k={k}/><h3 className="m-0 mb-1.5 text-[17px] font-semibold">{t}</h3><p className="m-0 text-mut text-[15px]">{p}</p></Rv>);
const Btn=({href,children,ghost,cls=""})=>(<a href={href} className={cx("inline-block font-semibold rounded-xl px-6 py-3 text-center transition hover:-translate-y-0.5",ghost?"border border-white/35 text-white":"bg-acc text-[#14213d] hover:brightness-110",cls)}>{children}</a>);

function Header(){
  return (<header className="sticky top-0 z-20 bg-[rgba(20,33,61,.92)] backdrop-blur text-stone-100"><div className={cx(W,"flex items-center justify-between gap-3.5 py-2.5")}>
    <div className="flex items-center gap-3"><div className="w-[42px] h-[42px] rounded-xl border-[1.5px] border-acc grid place-items-center font-serif text-2xl text-acc shrink-0">ك</div>
      <div><b className="block text-[15px] text-white leading-snug">كلية الحاسبات والمعلومات</b><small className="opacity-70 text-xs">جامعة كفر الشيخ</small></div></div>
    <nav className="hidden md:flex gap-6 text-sm">{[["about","عن الكلية"],["fields","المجالات"],["how","كيف تعمل المنصة"],["faq","أسئلة شائعة"]].map(([h,t])=>(<a key={h} href={"#"+h} className="opacity-85 hover:text-acc">{t}</a>))}</nav>
    <a href={"/login"} className="border border-white/30 px-4 py-1.5 rounded-lg text-sm hover:text-acc hover:border-acc">تسجيل الدخول</a></div></header>);
}
const FIELDS=["الذكاء الاصطناعي","هندسة البرمجيات","نظم المعلومات","علوم البيانات","الأمن السيبراني","الشبكات والحوسبة السحابية","تطوير الويب والتطبيقات"];
function Hero(){
  return (<div className="relative overflow-hidden text-stone-100" style={{background:"radial-gradient(1200px 500px at 85% -10%,var(--pri2),var(--pri))"}}>
    <div className={cx(W,"grid md:grid-cols-[1.1fr_.9fr] gap-8 items-center py-7 md:py-12 relative z-[1]")}>
      <div><span className="inline-block text-[13px] px-3.5 py-1 border border-white/25 rounded-full mb-4 text-acc">منصة الطلاب الرسمية للمقترحات والشكاوى</span>
        <h1 className="font-serif text-4xl md:text-6xl leading-tight m-0 mb-3.5 text-white">صوتك يصنع الفرق في كليتك.</h1>
        <p className="m-0 mb-5 max-w-[50ch] opacity-85 text-[17px]">قناة مباشرة بين طلاب كلية الحاسبات والمعلومات وإدارة الكلية: اطرح مشكلتك أو فكرتك، وصوّت على أولويات زملائك، وتابع الحل حتى «تم الحل».</p>
        <div className="flex gap-2.5 flex-wrap"><Btn href="#reg">أنشئ حسابك الآن</Btn><Btn href="#about" ghost={true}>تعرّف على الكلية</Btn></div></div>
      <div dangerouslySetInnerHTML={{__html:HERO}}></div></div>
    <div className="bg-pri text-stone-300 overflow-hidden border-t border-white/10 py-3" dir="ltr" aria-hidden="true"><div className="tk">{[...FIELDS,...FIELDS].map((f,i)=>(<span key={i} className="whitespace-nowrap text-[15px]"><span className="text-acc text-[10px] me-11">◆</span>{f}</span>))}</div></div></div>);
}
function About(){
  return (<section id="about" className="py-16"><div className={cx(W,"grid md:grid-cols-2 gap-10 items-center")}>
    <Rv><h2 className="font-serif text-3xl md:text-4xl m-0 mb-2">عن الكلية</h2>
      <p className="text-mut mb-3.5">كلية الحاسبات والمعلومات بجامعة كفر الشيخ إحدى كليات الحاسبات والمعلومات بالجامعات الحكومية المصرية، وتُعنى بإعداد خريجين قادرين على المنافسة في سوق التكنولوجيا الحديث.</p>
      <p className="text-mut mb-3.5">وفي ظل التحول الرقمي المتسارع، يزداد الطلب على متخصصي البرمجيات والبيانات والذكاء الاصطناعي، وتأتي هذه المنصة لتكون جزءاً من بيئة تعليمية يُسمَع فيها صوت الطالب ويُترجَم إلى تطوير حقيقي.</p>
      <Btn href="#reg" cls="mt-1.5">انضم إلى منصة الطلاب</Btn></Rv>
    <Rv><figure className="m-0 bg-card border border-bd rounded-2xl p-2.5 shadow-2xl max-w-[560px] mx-auto transition hover:-translate-y-1">
      <img src={PHOTO} alt="مبنى كلية الحاسبات والمعلومات - جامعة كفر الشيخ" loading="lazy" className="block w-full h-auto rounded-xl"/><figcaption className="pt-2 text-center text-mut text-sm">مبنى الكلية</figcaption></figure></Rv></div></section>);
}
function Fields(){
  const L=[["code","البرمجيات والتطبيقات","تصميم وتطوير البرمجيات وتطبيقات الويب والموبايل وفق أحدث الممارسات."],["ai","الذكاء الاصطناعي","تعلّم الآلة والرؤية الحاسوبية ومعالجة اللغات الطبيعية وتطبيقاتها العملية."],["data","البيانات ونظم المعلومات","قواعد البيانات وتحليل البيانات وبناء نظم المعلومات للمؤسسات."],["sec","الأمن السيبراني","حماية الأنظمة والشبكات والبيانات من التهديدات الرقمية."],["net","الشبكات والحوسبة السحابية","تصميم الشبكات وإدارة الخدمات السحابية والبنية التحتية."],["star","الابتكار وريادة الأعمال","تحويل الأفكار التقنية إلى مشروعات ومنتجات ذات أثر."]];
  return (<section id="fields" className="py-16 bg-soft"><div className={W}><Title t="مجالات المعرفة في عالم الحاسبات" s="مجالات تقنية يتعلمها ويعمل بها طلاب الحاسبات والمعلومات، وهي أيضاً التصنيفات التي ستجدها داخل المنصة."/>
    <div className="grid md:grid-cols-3 gap-4">{L.map(([k,t,p])=>(<Card key={k} k={k} t={t} p={p}/>))}</div></div></section>);
}
function How(){
  const S=[["سجّل حسابك","أنشئ حسابك بكودك الجامعي في أقل من دقيقة."],["اطرح موضوعك","اكتب المشكلة أو الفكرة واختر التصنيف، بهويتك أو دونها."],["يصوّت زملاؤك","الموضوعات الأعلى تصويتاً تتصدر لوحة الإدارة."],["تتابع الحل","تتغير الحالة إلى «قيد التنفيذ» ثم «تم الحل» مع ردّ الإدارة."]];
  return (<section id="how" className="py-16"><div className={W}><Title t="كيف تعمل منصة صوت الطالب؟" s="أربع خطوات من المشكلة إلى الحل."/>
    <div className="grid md:grid-cols-4 gap-4">{S.map(([t,p],i)=>(<Rv key={t} className="relative pt-14"><div className="absolute top-0 start-0 w-10 h-10 rounded-full bg-pri text-acc grid place-items-center font-serif text-xl">{i+1}</div><h3 className="m-0 mb-1 font-semibold">{t}</h3><p className="m-0 text-mut text-[15px]">{p}</p></Rv>))}</div>
    <div className="grid md:grid-cols-3 gap-4 mt-9"><Card k="vote" t="تصويت على الأولويات" p="كل طالب يصوّت على ما يهمه فترتفع المشكلات الأكثر تأثيراً تلقائياً."/><Card k="lock" t="خصوصية وإخفاء هوية" p="اطرح شكواك باسم «طالب مجهول» دون ظهور اسمك لأحد في المنصة."/><Card k="chart" t="لوحة متابعة للإدارة" p="إحصائيات وحالات واضحة تحوّل الشكاوى إلى قرارات وتقارير."/></div></div></section>);
}
const inp="w-full px-3 py-2.5 border border-bd rounded-lg bg-bg text-tx";
function Register(){
  const [mode,setMode] =useState("register");
  const [f,setF]=useState({nm:"",cd:"",lv:"الأولى",em:"",pw:"",ag:false}),[err,setErr]=useState(""),[busy,setBusy]=useState(false),[done,setDone]=useState(false);
  const set=k=>e=>setF({...f,[k]:e.target.type==="checkbox"?e.target.checked:e.target.value});
  const submit=async()=>{
    setErr("");
    const bad=f.nm.trim().split(/\s+/).length<2?"اكتب اسمك الثلاثي.":!/^\d{5,12}$/.test(f.cd.trim())?"الكود الجامعي أرقام فقط (5 إلى 12 رقماً).":!/^\S+@\S+\.\S+$/.test(f.em.trim())?"اكتب بريداً إلكترونياً صحيحاً.":!f.pw||f.pw.length<6?"اكتب كلمة مرور (6 أحرف على الأقل).":!f.ag?"يجب الموافقة على الالتزام بآداب الحوار.":"";
    if(bad){setErr(bad);return}
    setBusy(true);setErr("");
    const authRes=await submitAuth({mode:"register",form:f});
    if(!authRes.ok){setBusy(false);setErr(authRes.error);return}
    try{const db=await getCap("db"),user=await getCap("user");if(db&&user){const id=await user.id();await db.collection("data/users/"+id).doc("profile").set({name:f.nm.trim(),code:f.cd.trim(),email:f.em.trim(),level:f.lv,at:Date.now()})}}catch(_){}
    setBusy(false);setDone(true);setTimeout(()=>enter({preventDefault(){}}),2500);
  };
  const L=t=>(<label className="block mt-3 mb-1 font-semibold text-sm">{t}</label>);
  return (<div id="reg" className="bg-card border border-bd rounded-2xl p-6 shadow-2xl scroll-mt-24">
    {done?(<div className="text-center py-3.5"><div className="w-14 h-14 rounded-full bg-[#2f7d5b] text-white grid place-items-center mx-auto mb-3 text-2xl">✓</div>
      <h2 className="font-serif text-2xl m-0">أهلاً بك، {f.nm.trim().split(/\s+/)[0]}</h2><p className="text-mut text-sm mb-4">تم إنشاء حسابك. سننقلك إلى المنصة الآن…</p><Btn href={PORTAL}>الدخول إلى المنصة</Btn></div>):(<div>
      <h2 className="font-serif text-2xl m-0">أنشئ حسابك</h2><p className="text-mut text-sm m-0">ثم ننقلك مباشرة إلى المنصة.</p>
      {L("الاسم بالكامل")}<input className={inp} autoComplete="name" placeholder="الاسم الثلاثي" value={f.nm} onChange={set("nm")}/>
      <div className="grid grid-cols-2 gap-2.5"><div>{L("الكود الجامعي")}<input className={inp} inputMode="numeric" placeholder="مثال: 2024xxxx" value={f.cd} onChange={set("cd")}/></div>
      <div>{L("الفرقة")}<select className={inp} value={f.lv} onChange={set("lv")}>{["الأولى","الثانية","الثالثة","الرابعة"].map(x=>(<option key={x}>{x}</option>))}</select></div></div>
      {L("البريد الإلكتروني")}<input className={cx(inp,"text-right")} dir="ltr" type="email" autoComplete="email" placeholder="name@example.com" value={f.em} onChange={set("em")}/>
      {L("كلمة المرور")}<input className={cx(inp,"text-right")} dir="ltr" type="password" autoComplete="new-password" placeholder="••••••••" value={f.pw} onChange={set("pw")}/>
      <div className="flex gap-2.5 mt-4 text-[13px] text-mut"><input type="checkbox" id="ag" className="mt-1" checked={f.ag} onChange={set("ag")}/><label htmlFor="ag">أتعهد بالالتزام بآداب الحوار، وأن يكون ما أطرحه موضوعياً ومحترماً.</label></div>
      <div className="text-red-600 text-sm min-h-[1.3em] mt-2" role="alert">{err}</div>
      <button disabled={busy} onClick={submit} className="w-full mt-2 py-3 rounded-xl bg-acc text-[#14213d] font-semibold hover:brightness-110 disabled:opacity-50">إنشاء الحساب والدخول للمنصة</button>
      <div className="text-center text-sm text-mut mt-3">لديك حساب؟ <a href={"/login"}className="text-acc font-semibold">تسجيل دخول</a></div></div>)}</div>);
}
function Faq(){
  const Q=[["هل يمكن للإدارة معرفة هويتي إذا أخفيتها؟","عند اختيار «إخفاء الهوية» يظهر الموضوع باسم «طالب مجهول» لكل المستخدمين، ومنهم الإدارة، داخل واجهة المنصة."],["كم مرة يمكنني التصويت على موضوع؟","صوت واحد لكل موضوع، ويمكنك سحبه في أي وقت."],["كيف أعرف أن مشكلتي وصلت للإدارة؟","تظهر حالة موضوعك (جديد، قيد المراجعة، قيد التنفيذ، تم الحل) وأي ردّ رسمي أسفله مباشرة."]];
  return (<section id="faq" className="py-16"><div className="max-w-[780px] mx-auto px-5"><Title t="أسئلة شائعة" s="إجابات سريعة قبل أن تبدأ."/>
    {Q.map(([q,a])=>(<Rv key={q}><details className="bg-card border border-bd rounded-xl px-4 py-3.5 mb-2.5"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 mb-0 text-mut">{a}</p></details></Rv>))}
    <Rv className="mt-11 rounded-3xl p-10 text-center text-stone-100 bg-gradient-to-br from-pri to-pri2"><h2 className="font-serif text-3xl m-0 mb-2 text-white">كليتك تسمعك، فابدأ الآن.</h2><p className="m-0 mb-5 opacity-80">موضوع واحد جيد الصياغة قد يغيّر تجربة آلاف الطلاب.</p><Btn href="#reg">أنشئ حسابك</Btn></Rv></div></section>);
}
function App(){
  return (<div><Header/><Hero/><About/><Fields/><How/>
    <section className="py-16 bg-soft"><div className={cx(W,"grid md:grid-cols-2 gap-8 items-start")}><Rv><h2 className="font-serif text-3xl md:text-4xl m-0 mb-2">ابدأ الآن</h2><p className="text-mut max-w-[46ch]">انضم إلى زملائك في كليتك وشارك في تطوير المنظومة التعليمية والخدمات. التسجيل يستغرق أقل من دقيقة، وبياناتك لا تظهر لأي طالب آخر.</p></Rv><Rv><Register/></Rv></div></section>
    <Faq/>
    <footer className="bg-pri text-stone-300 text-sm pt-6 pb-[calc(24px+env(safe-area-inset-bottom,0px))]"><div className={cx(W,"flex flex-wrap justify-between gap-2.5")}><span>كلية الحاسبات والمعلومات · جامعة كفر الشيخ</span><span>منصة صوت الطالب</span></div></footer></div>);
}

export default App;
