"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, CalendarDays,
  Check, CheckCircle2, ChevronDown, CircleHelp, Clock3, Compass, Flame,
  Globe2, Leaf, LogOut, Menu, Moon, MoreHorizontal, Plus, Search, Settings,
  ShieldCheck, Sparkles, Sun, Target, Trash2, TrendingUp, X, BookOpen, Pencil,
  Archive, CheckCheck
} from "lucide-react";
import { getSupabase } from "@/lib/supabase";

type User = { id: string; email?: string };
type Experiment = {
  id: string; user_id: string; title: string; description: string; behavior_type: "start"|"stop"|"reduce"|"test";
  reason: string; goal: string; daily_question: string; start_date: string; end_date: string; status: "active"|"completed"|"archived";
  created_at: string;
};
type Log = { id: string; experiment_id: string; user_id: string; log_date: string; completed: boolean; feelings: string; obstacles: string; learning: string; rating: number|null };
type Language = "so"|"en";
type Page = "home"|"experiments"|"insights"|"settings";
type ExperimentForm = { title:string; description:string; behavior_type:Experiment["behavior_type"]; reason:string; duration:string; start_date:string; end_date:string; goal:string; daily_question:string };
type CheckinForm = { completed:boolean; feelings:string; obstacles:string; learning:string; rating:number };
const supabase = getSupabase();
const today = () => new Date().toLocaleDateString("en-CA");
const plusDays = (date:string, days:number) => { const d=new Date(date+"T12:00:00"); d.setDate(d.getDate()+days); return d.toLocaleDateString("en-CA"); };
const daysBetween = (a:string,b:string) => Math.max(1,Math.round((new Date(b+"T12:00:00").getTime()-new Date(a+"T12:00:00").getTime())/86400000)+1);
const emptyForm = ():ExperimentForm => ({title:"",description:"",behavior_type:"start",reason:"",duration:"7",start_date:today(),end_date:plusDays(today(),6),goal:"",daily_question:"Maanta sidee ayay tijaabadaadu kuu ahayd?"});
const emptyCheckin = ():CheckinForm => ({completed:true,feelings:"",obstacles:"",learning:"",rating:3});

const copy = {
 so:{
  home:"Guud",experiments:"Tijaabooyinkayga",insights:"Warbixin",settings:"Dejinta",welcome:"Ku soo dhowow",subtitle:"Isbeddel yar maanta. Faham weyn berri.",new:"Abuur tijaabo",active:"Socda",completed:"Dhammaaday",total:"Wadarta tijaabooyinka",rate:"Celceliska guusha",myActive:"Tijaabooyinka socda",seeAll:"Dhammaantood eeg",recent:"Diiwaangelintii ugu dambaysay",emptyTitle:"Tijaabadaada koowaad bilow",emptyText:"Dooro hal isbeddel yar oo aad rabto inaad tijaabiso. Adiga ayaa go'aaminaya muddada iyo hadafka.",create:"Abuur tijaabo cusub",progress:"Horumar",days:"maalin",done:"La sameeyay",missed:"La seegay",left:"Harsan",logToday:"Diiwaangeli maanta",edit:"Wax ka beddel",archive:"Kaydi",delete:"Tirtir",cancel:"Ka noqo",save:"Kaydi",title:"Magaca tijaabada",description:"Sharaxaad",behavior:"Nooca tijaabada",start:"Bilaabid",stop:"Joojin",reduce:"Yareyn",test:"Tijaabin",reason:"Sababta aad u dooratay",duration:"Muddada",custom:"Maalmo gaar ah",goal:"Hadafkaaga",question:"Su'aasha maalinlaha ah",startDate:"Taariikhda bilowga",endDate:"Taariikhda dhammaadka",choose:"Dooro",createTitle:"Abuur tijaabo cusub",editTitle:"Wax ka beddel tijaabada",checkin:"Diiwaanka maanta",did:"Maanta ma samaysay tijaabada?",yes:"Haa, waan sameeyay",no:"Maya, ma aanan samayn",feelings:"Sidee ayaad dareentay?",obstacles:"Caqabadaha ku soo maray",learning:"Maxaad maanta baratay?",rating:"Qiimee maalintaada",saveLog:"Kaydi diiwaanka",saved:"Waa la kaydiyay",noLogs:"Weli wax diiwaan ah ma jiro",overview:"Dulmar",calendar:"Jadwalka",all:"Dhammaan",search:"Raadi tijaabo...",noResults:"Wax natiijo ah lama helin",insightsTitle:"Waxa aad ka baratay tijaabooyinkaaga",consistency:"Joogteynta",weekly:"Toddobaadkan",settingsTitle:"Dejinta akoonka",language:"Luqadda",appearance:"Muuqaalka",light:"Iftiin",dark:"Madow",account:"Akoonka",signOut:"Ka bax",email:"Email",password:"Furaha sirta",signIn:"Gal akoonka",signUp:"Samee akoon",haveAccount:"Akoon ma leedahay?",noAccount:"Akoon ma lihid?",forgot:"Hubi email-kaaga si aad u xaqiijiso akoonka.",authTitle:"Tijaabi. Baro. Horumar.",authText:"Samee isbeddello yaryar, la soco horumarkaaga, oo ogow waxa adiga kuu shaqeeya.",limit:"Waxaad gaartay xadka 20 tijaabo.",deleteConfirm:"Ma hubtaa inaad tijaabadan tirtirayso? Diiwaannadeeda sidoo kale waa la tirtirayaa.",activeLabel:"Tijaabo socota",finishedLabel:"Tijaabo dhammaatay",archivedLabel:"La kaydiyay",report:"Warbixinta",finishRate:"Heerka dhammaystirka",daysDone:"Maalmo la sameeyay",daysMissed:"Maalmo la seegay",decision:"Maxaad rabtaa inaad samayso?",continue:"Sii wad caadadan",stopHabit:"Jooji caadadan",another:"Bilow tijaabo kale",tip:"Maalin kaa baaqata ma aha guuldarro. Waxaad dib u bilaabi kartaa berri.",noActive:"Ma lihid tijaabo hadda socota.",profile:"Akoon",loading:"Waa la soo rarayaa...",error:"Wax baa khaldamay. Fadlan mar kale isku day.",confirmDelete:"Haa, tirtir",allTime:"Waqti kasta",today:"Maanta",days7:"7 maalmood",days14:"14 maalmood",days20:"20 maalmood",days30:"30 maalmood",welcomeBack:"Ku soo dhowow mar kale",month:"Muddada tijaabada"
 },
 en:{
  home:"Home",experiments:"My experiments",insights:"Insights",settings:"Settings",welcome:"Welcome back",subtitle:"Small change today. Better understanding tomorrow.",new:"New experiment",active:"Active",completed:"Completed",total:"Total experiments",rate:"Average success",myActive:"Active experiments",seeAll:"See all",recent:"Recent check-ins",emptyTitle:"Start your first experiment",emptyText:"Choose one small change you want to test. You decide the duration and the goal.",create:"Create experiment",progress:"Progress",days:"days",done:"Completed",missed:"Missed",left:"Left",logToday:"Log today",edit:"Edit",archive:"Archive",delete:"Delete",cancel:"Cancel",save:"Save",title:"Experiment name",description:"Description",behavior:"Experiment type",start:"Start",stop:"Stop",reduce:"Reduce",test:"Test",reason:"Why are you trying this?",duration:"Duration",custom:"Custom days",goal:"Your goal",question:"Daily reflection question",startDate:"Start date",endDate:"End date",choose:"Choose",createTitle:"Create a new experiment",editTitle:"Edit experiment",checkin:"Today's check-in",did:"Did you do your experiment today?",yes:"Yes, I did",no:"No, I didn't",feelings:"How did you feel?",obstacles:"What got in your way?",learning:"What did you learn today?",rating:"Rate your day",saveLog:"Save check-in",saved:"Saved successfully",noLogs:"No check-ins yet",overview:"Overview",calendar:"Calendar",all:"All",search:"Search experiments...",noResults:"No results found",insightsTitle:"What your experiments are teaching you",consistency:"Consistency",weekly:"This week",settingsTitle:"Account settings",language:"Language",appearance:"Appearance",light:"Light",dark:"Dark",account:"Account",signOut:"Sign out",email:"Email",password:"Password",signIn:"Sign in",signUp:"Create account",haveAccount:"Already have an account?",noAccount:"Don't have an account?",forgot:"Check your email to confirm your account.",authTitle:"Try. Learn. Improve.",authText:"Make small changes, track your progress, and learn what works for you.",limit:"You have reached the 20 experiment limit.",deleteConfirm:"Are you sure? All check-ins for this experiment will also be deleted.",activeLabel:"Active",finishedLabel:"Completed",archivedLabel:"Archived",report:"Report",finishRate:"Completion rate",daysDone:"Days completed",daysMissed:"Days missed",decision:"What would you like to do?",continue:"Continue this habit",stopHabit:"Stop this habit",another:"Start another experiment",tip:"Missing a day isn't failure. You can begin again tomorrow.",noActive:"You have no active experiments.",profile:"Account",loading:"Loading...",error:"Something went wrong. Please try again.",confirmDelete:"Yes, delete",allTime:"All time",today:"Today",days7:"7 days",days14:"14 days",days20:"20 days",days30:"30 days",welcomeBack:"Welcome back",month:"Experiment duration"
 }
};

function Mark({small=false}:{small?:boolean}) {
 return <div className="flex items-center gap-2.5"><div className="brand-mark"><svg width="25" height="25" viewBox="0 0 40 40" fill="none"><path d="M5 6h17c4 0 7 3 7 7v2H17v15c0 3-2 5-5 5H9V15H5a4.5 4.5 0 0 1 0-9Z" fill="#22C55E"/><path d="M24 6h5c4 0 7 3 7 7v2L24 27l-5-6 9-8h-4Z" fill="white"/><circle cx="28" cy="31" r="7" fill="#22C55E"/><path d="m25 31 2 2 4-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></div>{!small&&<div className="brand-word">Try<span>First</span></div>}</div>
}
function dateLabel(date:string, lang:Language) { return new Date(date+"T12:00:00").toLocaleDateString(lang==="so"?"so-SO":"en-US",{day:"numeric",month:"short"}); }
function percent(exp:Experiment, logs:Log[]) {
 const total=daysBetween(exp.start_date,exp.end_date);
 const logged=logs.filter(l=>l.experiment_id===exp.id && l.completed).length;
 return Math.min(100,Math.round(logged/total*100));
}
function StatCard({label,value,sub,icon:Icon,tone}:{label:string;value:string|number;sub:string;icon:any;tone:string}) {
 return <div className="card p-5"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500">{label}</span><span className={"grid h-9 w-9 place-items-center rounded-xl "+tone}><Icon size={17}/></span></div><div className="stat-number mt-3">{value}</div><div className="mt-1 text-xs text-slate-500">{sub}</div></div>;
}

export default function HomePage() {
 const [lang,setLang]=useState<Language>("so");
 const [dark,setDark]=useState(false);
 const [user,setUser]=useState<User|null>(null);
 const [authReady,setAuthReady]=useState(false);
 const [authMode,setAuthMode]=useState<"login"|"signup">("login");
 const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
 const [authBusy,setAuthBusy]=useState(false); const [authMessage,setAuthMessage]=useState("");
 const [experiments,setExperiments]=useState<Experiment[]>([]);
 const [logs,setLogs]=useState<Log[]>([]);
 const [loading,setLoading]=useState(false); const [busy,setBusy]=useState(false); const [notice,setNotice]=useState("");
 const [page,setPage]=useState<Page>("home"); const [query,setQuery]=useState("");
 const [selected,setSelected]=useState<string|null>(null);
 const [formOpen,setFormOpen]=useState(false); const [editing,setEditing]=useState<Experiment|null>(null); const [form,setForm]=useState<ExperimentForm>(emptyForm());
 const [checkOpen,setCheckOpen]=useState(false); const [checkExp,setCheckExp]=useState<Experiment|null>(null); const [check,setCheck]=useState<CheckinForm>(emptyCheckin());
 const [logDate,setLogDate]=useState(today());
 const [showMobileMenu,setShowMobileMenu]=useState(false);
 const t=copy[lang];

 useEffect(()=>{
  if(!supabase){setAuthReady(true);return;}
  supabase.auth.getSession().then(({data})=>{setUser(data.session?.user?{id:data.session.user.id,email:data.session.user.email}:null);setAuthReady(true);});
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>setUser(session?.user?{id:session.user.id,email:session.user.email}:null));
  return ()=>subscription.unsubscribe();
 },[]);

 const loadData=useCallback(async()=>{
  if(!supabase||!user)return;
  setLoading(true);
  const [e,l]=await Promise.all([
   supabase.from("experiments").select("*").order("created_at",{ascending:false}),
   supabase.from("experiment_logs").select("*").order("log_date",{ascending:false})
  ]);
  if(e.error||l.error){setNotice(e.error?.message||l.error?.message||t.error);}
  else {setExperiments((e.data||[]) as Experiment[]);setLogs((l.data||[]) as Log[]);}
  setLoading(false);
 },[user,t.error]);
 useEffect(()=>{if(user)loadData();else{setExperiments([]);setLogs([]);}},[user,loadData]);

 const doAuth=async(e:React.FormEvent)=>{
  e.preventDefault(); if(!supabase){setAuthMessage("Supabase environment variables are missing.");return;}
  setAuthBusy(true);setAuthMessage("");
  const result=authMode==="login"
   ? await supabase.auth.signInWithPassword({email:email.trim(),password})
   : await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:typeof window!=="undefined"?window.location.origin:undefined}});
  if(result.error)setAuthMessage(result.error.message);
  else if(authMode==="signup"&&!result.data.session)setAuthMessage(t.forgot);
  else setAuthMessage("");
  setAuthBusy(false);
 };
 const signOut=async()=>{await supabase?.auth.signOut();setPage("home");};
 const openCreate=()=>{setEditing(null);setForm(emptyForm());setFormOpen(true);};
 const openEdit=(exp:Experiment)=>{setEditing(exp);setForm({title:exp.title,description:exp.description,behavior_type:exp.behavior_type,reason:exp.reason,duration:"custom",start_date:exp.start_date,end_date:exp.end_date,goal:exp.goal,daily_question:exp.daily_question});setFormOpen(true);};
 const setDuration=(v:string)=>setForm(f=>({...f,duration:v,end_date:v==="custom"?f.end_date:plusDays(f.start_date,Number(v)-1)}));
 const saveExperiment=async(e:React.FormEvent)=>{
  e.preventDefault(); if(!supabase||!user)return;
  if(form.end_date<form.start_date){setNotice(lang==="so"?"Taariikhda dhammaadku waa inay ka dambaysaa bilowga.":"End date must be after start date.");return;}
  if(!editing&&experiments.length>=20){setNotice(t.limit);return;}
  setBusy(true);setNotice("");
  const payload={user_id:user.id,title:form.title.trim(),description:form.description,behavior_type:form.behavior_type,reason:form.reason,goal:form.goal,daily_question:form.daily_question,start_date:form.start_date,end_date:form.end_date};
  const result=editing
   ? await supabase.from("experiments").update(payload).eq("id",editing.id)
   : await supabase.from("experiments").insert(payload);
  if(result.error)setNotice(result.error.message.includes("TRYFIRST_EXPERIMENT_LIMIT")?t.limit:result.error.message);
  else{setFormOpen(false);await loadData();setNotice(t.saved);}
  setBusy(false);
 };
 const openCheckin=(exp:Experiment, date=today())=>{
  const old=logs.find(l=>l.experiment_id===exp.id&&l.log_date===date);
  setCheckExp(exp);setLogDate(date);setCheck(old?{completed:old.completed,feelings:old.feelings,obstacles:old.obstacles,learning:old.learning,rating:old.rating||3}:emptyCheckin());setCheckOpen(true);
 };
 const saveCheckin=async(e:React.FormEvent)=>{
  e.preventDefault();if(!supabase||!user||!checkExp)return;
  setBusy(true);setNotice("");
  const payload={experiment_id:checkExp.id,user_id:user.id,log_date:logDate,completed:check.completed,feelings:check.feelings,obstacles:check.obstacles,learning:check.learning,rating:check.rating};
  const result=await supabase.from("experiment_logs").upsert(payload,{onConflict:"experiment_id,log_date"});
  if(result.error)setNotice(result.error.message);
  else{setCheckOpen(false);await loadData();setNotice(t.saved);}
  setBusy(false);
 };
 const removeExperiment=async(exp:Experiment)=>{
  if(!supabase||!window.confirm(t.deleteConfirm))return;
  const result=await supabase.from("experiments").delete().eq("id",exp.id);
  if(result.error)setNotice(result.error.message);else{setSelected(null);await loadData();setNotice(t.saved);}
 };
 const archiveExperiment=async(exp:Experiment)=>{
  if(!supabase)return;
  const result=await supabase.from("experiments").update({status:"archived"}).eq("id",exp.id);
  if(result.error)setNotice(result.error.message);else{setSelected(null);await loadData();}
 };

 const active=experiments.filter(e=>e.status==="active"&&e.end_date>=today());
 const completed=experiments.filter(e=>e.status==="completed"||(e.status==="active"&&e.end_date<today()));
 const allCompleted=logs.filter(l=>l.completed).length;
 const allLogs=logs.length;
 const overall=allLogs?Math.round(allCompleted/allLogs*100):0;
 const filtered=experiments.filter(e=>(page==="experiments"||page==="home")&&(e.title+" "+e.description).toLowerCase().includes(query.toLowerCase())&&(page!=="home"||e.status!=="archived"));
 const selectedExp=experiments.find(e=>e.id===selected)||null;
 const selectedLogs=selected?logs.filter(l=>l.experiment_id===selected):[];
 const selectedDone=selectedLogs.filter(l=>l.completed).length;
 const selectedMissed=selectedLogs.filter(l=>!l.completed).length;
 const currentProgress=selectedExp?percent(selectedExp,logs):0;
 const greetingName=user?.email?.split("@")[0]||"";
 const navItems:[Page,any,string][]=[["home",Compass,t.home],["experiments",Target,t.experiments],["insights",BarChart3,t.insights],["settings",Settings,t.settings]];
 const navigate=(p:Page)=>{setPage(p);setSelected(null);setQuery("");};

 if(!authReady)return <div className="auth-bg"><div className="text-sm text-slate-500">{t.loading}</div></div>;
 if(!user)return <main className="auth-bg"><div className="card auth-card">
  <Mark/><div className="mt-8"><div className="pill" style={{background:"#E8F7EF",color:"#13834B"}}><Sparkles size={12}/>{t.authTitle}</div><h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0B1F3B]">{t.welcomeBack}</h1><p className="mt-2 text-sm leading-6 text-slate-500">{t.authText}</p></div>
  {!supabase&&<div className="mt-5 rounded-xl bg-red-50 p-3 text-xs text-red-700">Supabase env variables lama dejin. Ku dar NEXT_PUBLIC_SUPABASE_URL iyo NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.</div>}
  <form className="mt-7 space-y-4" onSubmit={doAuth}>
   <div><label className="label">{t.email}</label><input className="field" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></div>
   <div><label className="label">{t.password}</label><input className="field" type="password" required minLength={8} autoComplete={authMode==="login"?"current-password":"new-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••"/></div>
   {authMessage&&<div className="rounded-xl bg-[#E8F7EF] p-3 text-xs leading-5 text-[#13834B]">{authMessage}</div>}
   <button className="btn btn-primary w-full py-3" disabled={authBusy||!supabase}>{authBusy?t.loading:authMode==="login"?t.signIn:t.signUp}<ArrowRight size={16}/></button>
  </form>
  <div className="mt-5 text-center text-xs text-slate-500">{authMode==="login"?t.noAccount:t.haveAccount} <button className="font-bold text-[#13834B]" onClick={()=>{setAuthMode(authMode==="login"?"signup":"login");setAuthMessage("");}}>{authMode==="login"?t.signUp:t.signIn}</button></div>
  <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-5"><button className="btn btn-ghost" onClick={()=>setLang(lang==="so"?"en":"so")}><Globe2 size={15}/>{lang==="so"?"English":"Soomaali"}</button><span className="text-[11px] text-slate-400">© 2026 TryFirst</span></div>
 </div></main>;

 return <div className={dark?"dark app-shell":"app-shell"}>
  <aside className="sidebar"><Mark/><div className="mt-11 mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[.16em] text-slate-400">{lang==="so"?"Meeshaada":"Workspace"}</div>
   <nav className="space-y-1">{navItems.map(([key,Icon,label])=><button key={key} onClick={()=>navigate(key)} className={"nav-item "+(page===key&&!selected?"active":"")}><Icon size={17}/>{label}</button>)}</nav>
   <div className="mt-auto rounded-2xl bg-[#F0FAF4] p-4"><div className="grid h-9 w-9 place-items-center rounded-xl bg-white text-[#159653]"><Leaf size={19}/></div><p className="mt-3 text-xs font-bold text-[#123E2A]">{lang==="so"?"Tallaabo yar, horumar joogto ah.":"Small steps, lasting progress."}</p><p className="mt-1 text-[11px] leading-5 text-[#56806A]">{t.tip}</p></div>
   <div className="mt-4 flex items-center gap-3 rounded-xl p-2"><div className="grid h-9 w-9 place-items-center rounded-full bg-[#E8F7EF] text-xs font-extrabold text-[#13834B]">{user.email?.[0]?.toUpperCase()}</div><div className="min-w-0 flex-1"><div className="truncate text-xs font-bold">{greetingName}</div><div className="truncate text-[10px] text-slate-400">{user.email}</div></div><button className="text-slate-400 hover:text-red-500" onClick={signOut} title={t.signOut}><LogOut size={16}/></button></div>
  </aside>
  <div className="main-wrap">
   <header className="topbar"><div><div className="text-xs font-semibold text-slate-400">{lang==="so"?"Isbeddelkaaga, adiga ayaa maamula":"Your change, your pace"}</div><div className="mt-1 text-sm font-extrabold">{selectedExp?selectedExp.title:page==="home"?t.home:page==="experiments"?t.experiments:page==="insights"?t.insights:t.settings}</div></div>
    <div className="flex items-center gap-2"><button className="btn btn-ghost !px-2.5" onClick={()=>setLang(lang==="so"?"en":"so")}><Globe2 size={16}/><span className="text-xs">{lang.toUpperCase()}</span></button><button className="btn btn-ghost !px-2.5" onClick={()=>setDark(!dark)}>{dark?<Sun size={17}/>:<Moon size={17}/>}</button><div className="ml-1 grid h-9 w-9 place-items-center rounded-full bg-[#E8F7EF] text-sm font-extrabold text-[#13834B]">{user.email?.[0]?.toUpperCase()}</div></div>
   </header>
   <main className="content">
    {notice&&<div className="mb-5 flex items-center justify-between rounded-xl border border-[#BDE8CC] bg-[#F0FAF4] px-4 py-3 text-xs font-semibold text-[#167B45]"><span>{notice}</span><button onClick={()=>setNotice("")}><X size={15}/></button></div>}
    {selectedExp? <section>
     <button className="mb-5 inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#13834B]" onClick={()=>setSelected(null)}>← {t.experiments}</button>
     <div className="card p-6 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><div className="pill" style={{background:selectedExp.status==="completed"?"#E8F7EF":"#EEF5FF",color:selectedExp.status==="completed"?"#13834B":"#477FD1"}}>{selectedExp.status==="completed"?t.finishedLabel:t.activeLabel}</div><h1 className="mt-3 text-2xl font-extrabold tracking-tight">{selectedExp.title}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{selectedExp.description||selectedExp.goal}</p><div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500"><span className="flex items-center gap-1"><CalendarDays size={14}/>{dateLabel(selectedExp.start_date,lang)} – {dateLabel(selectedExp.end_date,lang)}</span><span className="flex items-center gap-1"><Clock3 size={14}/>{daysBetween(selectedExp.start_date,selectedExp.end_date)} {t.days}</span></div></div><div className="flex gap-2"><button className="btn btn-secondary" onClick={()=>openEdit(selectedExp)}><Pencil size={14}/>{t.edit}</button><button className="btn btn-primary" onClick={()=>openCheckin(selectedExp)}><Plus size={15}/>{t.logToday}</button><button className="btn btn-ghost !px-2" onClick={()=>archiveExperiment(selectedExp)} title={t.archive}><Archive size={16}/></button><button className="btn btn-ghost !px-2 text-red-500" onClick={()=>removeExperiment(selectedExp)} title={t.delete}><Trash2 size={16}/></button></div></div>
      <div className="mt-8 grid gap-4 sm:grid-cols-4"><div className="rounded-2xl bg-[#F4FAF6] p-4"><div className="text-xs text-slate-500">{t.progress}</div><div className="mt-1 text-2xl font-extrabold text-[#13834B]">{currentProgress}%</div></div><div className="rounded-2xl bg-[#F7FAF8] p-4"><div className="text-xs text-slate-500">{t.daysDone}</div><div className="mt-1 text-2xl font-extrabold">{selectedDone}</div></div><div className="rounded-2xl bg-[#F7FAF8] p-4"><div className="text-xs text-slate-500">{t.daysMissed}</div><div className="mt-1 text-2xl font-extrabold">{selectedMissed}</div></div><div className="rounded-2xl bg-[#F7FAF8] p-4"><div className="text-xs text-slate-500">{t.left}</div><div className="mt-1 text-2xl font-extrabold">{Math.max(0,daysBetween(today()>selectedExp.start_date?today():selectedExp.start_date,selectedExp.end_date)-selectedLogs.length)}</div></div></div>
      <div className="mt-5"><div className="mb-2 flex justify-between text-xs font-bold"><span>{t.progress}</span><span>{currentProgress}%</span></div><div className="progress-track"><div className="progress-fill" style={{width:currentProgress+"%"}}/></div></div>
     </div>
     <div className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
      <div className="card p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-extrabold">{t.calendar}</h2><span className="text-[11px] text-slate-400">{daysBetween(selectedExp.start_date,selectedExp.end_date)} {t.days}</span></div><div className="calendar-grid mb-2">{(lang==="so"?["Is","Sa","Ax","Ar","Kh","Jm","Sb"]:["M","T","W","T","F","S","S"]).map((d,i)=><div key={i} className="text-center text-[10px] font-bold text-slate-400">{d}</div>)}</div><div className="calendar-grid">{Array.from({length:daysBetween(selectedExp.start_date,selectedExp.end_date)},(_,i)=>{const date=plusDays(selectedExp.start_date,i);const log=selectedLogs.find(l=>l.log_date===date);return <button key={date} onClick={()=>openCheckin(selectedExp,date)} title={date} className={"calendar-day "+(log?(log.completed?"done":"missed"):"")+(date===today()?" today":"")}>{new Date(date+"T12:00:00").getDate()}</button>;})}</div><div className="mt-4 flex flex-wrap gap-4 text-[10px] text-slate-500"><span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded bg-[#D9F5E4]"/> {t.done}</span><span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded bg-[#FCE8E8]"/> {t.missed}</span><span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded border-2 border-[#22C55E]"/> {t.today}</span></div></div>
      <div className="card p-5"><h2 className="font-extrabold">{t.recent}</h2><div className="mt-4 space-y-3">{selectedLogs.slice(0,6).map(log=><div key={log.id} className="flex gap-3 border-b border-slate-100 pb-3 last:border-0"><div className={"mt-0.5 grid h-8 w-8 place-items-center rounded-full "+(log.completed?"bg-[#E8F7EF] text-[#13834B]":"bg-red-50 text-red-500")}>{log.completed?<Check size={15}/>:<X size={15}/>}</div><div className="min-w-0 flex-1"><div className="flex justify-between text-xs font-bold"><span>{dateLabel(log.log_date,lang)}</span><span className="text-slate-400">{log.rating? "★".repeat(log.rating):""}</span></div>{log.feelings&&<p className="mt-1 text-xs leading-5 text-slate-500">{log.feelings}</p>}{log.learning&&<p className="mt-1 text-[11px] text-[#13834B]">{log.learning}</p>}</div></div>)}{!selectedLogs.length&&<div className="empty-dash py-8"><BookOpen className="mx-auto text-slate-300" size={25}/><p className="mt-2 text-xs text-slate-500">{t.noLogs}</p></div>}</div></div>
     </div>
     <div className="card mt-5 p-5"><h2 className="font-extrabold">{t.report}</h2><p className="mt-2 text-sm text-slate-500">{selectedExp.goal||t.tip}</p><div className="mt-3 flex flex-wrap gap-2"><span className="pill bg-[#E8F7EF] text-[#13834B]">{t.done}: {selectedDone}</span><span className="pill bg-red-50 text-red-500">{t.missed}: {selectedMissed}</span></div>{selectedExp.end_date<today()&&<div className="mt-5 rounded-xl bg-[#F4FAF6] p-4"><p className="text-sm font-bold">{t.decision}</p><div className="mt-3 flex flex-wrap gap-2"><button className="btn btn-primary" onClick={()=>openCreate()}>{t.another}</button><button className="btn btn-secondary" onClick={()=>archiveExperiment(selectedExp)}>{t.archive}</button></div></div>}</div>
    </section>
    : page==="home"? <section>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><div className="pill bg-[#E8F7EF] text-[#13834B]"><Sparkles size={12}/>{t.welcome}</div><h1 className="mt-3 text-3xl font-extrabold tracking-tight">{t.welcome}{greetingName?", "+greetingName:""}.</h1><p className="mt-2 text-sm text-slate-500">{t.subtitle}</p></div><button className="btn btn-primary" onClick={openCreate}><Plus size={17}/>{t.new}</button></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label={t.total} value={experiments.length} sub=" / 20" icon={Target} tone="bg-[#E8F7EF] text-[#13834B]"/><StatCard label={t.active} value={active.length} sub={t.activeLabel} icon={Activity} tone="bg-[#EEF5FF] text-[#477FD1]"/><StatCard label={t.completed} value={completed.length} sub={t.finishedLabel} icon={CheckCircle2} tone="bg-[#FFF7E8] text-[#D48A20]"/><StatCard label={t.rate} value={overall+"%"} sub={allLogs+" "+t.days} icon={TrendingUp} tone="bg-[#F2EEFF] text-[#8063C7]"/></div>
      <div className="mt-8 flex items-center justify-between"><div><h2 className="text-lg font-extrabold">{t.myActive}</h2><p className="mt-1 text-xs text-slate-500">{lang==="so"?"La soco tijaabooyinka aad hadda waddo.":"Keep an eye on the changes you're testing."}</p></div><button className="btn btn-ghost" onClick={()=>navigate("experiments")}>{t.seeAll}<ArrowRight size={14}/></button></div>
      {loading?<div className="py-12 text-center text-sm text-slate-400">{t.loading}</div>:active.length===0?<div className="empty-dash mt-4"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#E8F7EF] text-[#13834B]"><Leaf size={26}/></div><h3 className="mt-4 font-extrabold">{t.emptyTitle}</h3><p className="mx-auto mt-2 max-w-md text-xs leading-6 text-slate-500">{t.emptyText}</p><button className="btn btn-primary mt-5" onClick={openCreate}><Plus size={15}/>{t.create}</button></div>:<div className="mt-4 grid gap-4 lg:grid-cols-2">{active.slice(0,4).map(exp=><ExperimentCard key={exp.id} exp={exp} logs={logs} lang={lang} t={t} onOpen={()=>setSelected(exp.id)} onLog={()=>openCheckin(exp)} onEdit={()=>openEdit(exp)}/>)}</div>}
      <div className="mt-8 grid gap-5 lg:grid-cols-[1.15fr_.85fr]"><div className="card p-5"><div className="flex items-center justify-between"><h2 className="font-extrabold">{t.recent}</h2><span className="text-[11px] text-slate-400">{t.allTime}</span></div><div className="mt-4 space-y-3">{logs.slice(0,5).map(log=>{const exp=experiments.find(e=>e.id===log.experiment_id);return <div key={log.id} className="flex items-center gap-3 border-b border-slate-100 pb-3 last:border-0"><div className={"grid h-9 w-9 place-items-center rounded-xl "+(log.completed?"bg-[#E8F7EF] text-[#13834B]":"bg-red-50 text-red-500")}>{log.completed?<Check size={16}/>:<X size={16}/>}</div><div className="min-w-0 flex-1"><div className="truncate text-xs font-bold">{exp?.title||"—"}</div><div className="mt-1 text-[10px] text-slate-400">{dateLabel(log.log_date,lang)}</div></div><span className="text-xs text-slate-400">{log.completed?t.done:t.missed}</span></div>})}{!logs.length&&<p className="py-7 text-center text-xs text-slate-400">{t.noLogs}</p>}</div></div>
       <div className="card overflow-hidden p-5" style={{background:"linear-gradient(145deg,#0B1F3B,#123E35)"}}><div className="flex items-center gap-2 text-[#7BE3A2]"><Leaf size={18}/><span className="text-xs font-bold">TryFirst note</span></div><h3 className="mt-5 text-xl font-extrabold leading-7 text-white">{lang==="so"?"Tijaabo kasta waxay ku baraysaa wax cusub.":"Every experiment teaches you something new."}</h3><p className="mt-3 text-xs leading-6 text-[#C2D8CE]">{t.tip}</p><div className="mt-6 flex items-end gap-1.5">{[25,40,32,57,48,76,100].map((v,i)=><div key={i} className="flex-1 rounded-t-md bg-[#22C55E]" style={{height:v*.55,opacity:.45+i*.08}}/>)}</div></div></div>
     </section>
    : page==="experiments"? <section><div className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-2xl font-extrabold">{t.experiments}</h1><p className="mt-2 text-sm text-slate-500">{experiments.length} / 20</p></div><button className="btn btn-primary" onClick={openCreate} disabled={experiments.length>=20}><Plus size={16}/>{t.create}</button></div><div className="mt-5 flex flex-wrap items-center gap-3"><div className="relative min-w-[220px] flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15}/><input className="field pl-9" value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search}/></div><span className="text-xs text-slate-400">{experiments.length} / 20</span></div>{filtered.length?<div className="mt-4 grid gap-4 lg:grid-cols-2">{filtered.map(exp=><ExperimentCard key={exp.id} exp={exp} logs={logs} lang={lang} t={t} onOpen={()=>setSelected(exp.id)} onLog={()=>openCheckin(exp)} onEdit={()=>openEdit(exp)}/>)}</div>:<div className="empty-dash mt-5"><Target className="mx-auto text-slate-300" size={28}/><p className="mt-3 text-sm font-bold">{t.noResults}</p><button className="btn btn-primary mt-4" onClick={openCreate}><Plus size={15}/>{t.create}</button></div>}</section>
    : page==="insights"? <section><div><h1 className="text-2xl font-extrabold">{t.insightsTitle}</h1><p className="mt-2 text-sm text-slate-500">{lang==="so"?"Tirooyinku waa qalab aad ku fahanto horumarkaaga, ma aha tartan.":"Use your numbers to understand progress, not to compete."}</p></div><div className="mt-6 grid gap-4 sm:grid-cols-3"><StatCard label={t.daysDone} value={allCompleted} sub={t.allTime} icon={CheckCircle2} tone="bg-[#E8F7EF] text-[#13834B]"/><StatCard label={t.daysMissed} value={logs.filter(l=>!l.completed).length} sub={t.allTime} icon={Clock3} tone="bg-red-50 text-red-500"/><StatCard label={t.consistency} value={overall+"%"} sub={t.finishRate} icon={TrendingUp} tone="bg-[#EEF5FF] text-[#477FD1]"/></div><div className="card mt-5 p-5"><h2 className="font-extrabold">{t.weekly}</h2><div className="mt-6 flex h-44 items-end gap-3">{Array.from({length:7},(_,i)=>{const d=plusDays(today(),i-6);const count=logs.filter(l=>l.log_date===d&&l.completed).length;const max=Math.max(1,...Array.from({length:7},(_,j)=>logs.filter(l=>l.log_date===plusDays(today(),j-6)&&l.completed).length));return <div key={d} className="flex flex-1 flex-col items-center gap-2"><span className="text-[10px] font-bold text-slate-500">{count||""}</span><div className="flex h-32 w-full items-end rounded-lg bg-[#F0F5F2]"><div className="w-full rounded-lg bg-[#22C55E]" style={{height:Math.max(5,count/max*100)+"%"}}/></div><span className="text-[10px] text-slate-400">{new Date(d+"T12:00:00").toLocaleDateString(lang==="so"?"so-SO":"en-US",{weekday:"short"})}</span></div>})}</div></div><div className="card mt-5 p-5"><h2 className="font-extrabold">{t.experiments}</h2><div className="mt-4 space-y-4">{experiments.map(exp=><div key={exp.id}><div className="mb-2 flex justify-between text-xs"><span className="font-bold">{exp.title}</span><span className="text-slate-500">{percent(exp,logs)}%</span></div><div className="progress-track"><div className="progress-fill" style={{width:percent(exp,logs)+"%"}}/></div></div>)}{!experiments.length&&<p className="text-xs text-slate-400">{t.emptyText}</p>}</div></div></section>
    : <section><h1 className="text-2xl font-extrabold">{t.settingsTitle}</h1><p className="mt-2 text-sm text-slate-500">{t.account}</p><div className="card mt-5 max-w-2xl divide-y divide-slate-100"><div className="flex items-center gap-3 p-5"><div className="grid h-10 w-10 place-items-center rounded-full bg-[#E8F7EF] font-bold text-[#13834B]">{user.email?.[0]?.toUpperCase()}</div><div><div className="text-sm font-bold">{user.email}</div><div className="mt-1 text-[11px] text-slate-400">{t.profile}</div></div><ShieldCheck className="ml-auto text-[#22A45C]" size={19}/></div><div className="flex items-center justify-between p-5"><div><div className="text-sm font-bold">{t.language}</div><div className="mt-1 text-xs text-slate-500">Soomaali / English</div></div><button className="btn btn-secondary" onClick={()=>setLang(lang==="so"?"en":"so")}><Globe2 size={15}/>{lang==="so"?"Soomaali":"English"}</button></div><div className="flex items-center justify-between p-5"><div><div className="text-sm font-bold">{t.appearance}</div><div className="mt-1 text-xs text-slate-500">{dark?t.dark:t.light}</div></div><button className="btn btn-secondary" onClick={()=>setDark(!dark)}>{dark?<Sun size={15}/>:<Moon size={15}/>} {dark?t.light:t.dark}</button></div><div className="flex items-center justify-between p-5"><div><div className="text-sm font-bold">{t.signOut}</div><div className="mt-1 text-xs text-slate-500">{user.email}</div></div><button className="btn btn-danger" onClick={signOut}><LogOut size={15}/>{t.signOut}</button></div></div><div className="mt-5 max-w-2xl rounded-xl bg-[#E8F7EF] p-4 text-xs leading-6 text-[#246044]"><ShieldCheck className="mb-2" size={18}/>{lang==="so"?"Xogta tijaabooyinkaaga waxaa ilaaliya Supabase Row Level Security. Qof kale ma arki karo xogtaada.":"Your experiments are protected by Supabase Row Level Security. Other users cannot read your data."}</div></section>}
   </main>
  </div>
  <nav className="mobile-nav">{navItems.map(([key,Icon,label])=><button key={key} onClick={()=>navigate(key)} className={page===key&&!selected?"active":""}><Icon size={19}/>{label}</button>)}</nav>

  {formOpen&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setFormOpen(false);}}><div className="modal"><form onSubmit={saveExperiment}><div className="flex items-center justify-between border-b border-slate-100 p-5 md:px-7"><div><div className="text-[10px] font-extrabold uppercase tracking-widest text-[#13834B]">TryFirst / {t.experiments}</div><h2 className="mt-1 text-lg font-extrabold">{editing?t.editTitle:t.createTitle}</h2></div><button type="button" className="btn btn-ghost !px-2" onClick={()=>setFormOpen(false)}><X size={19}/></button></div><div className="grid gap-4 p-5 md:grid-cols-2 md:p-7"><div className="md:col-span-2"><label className="label">{t.title} *</label><input required minLength={2} maxLength={100} className="field" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder={lang==="so"?"Tusaale: Socod 20 daqiiqo maalin kasta":"e.g. Walk 20 minutes every day"}/></div><div className="md:col-span-2"><label className="label">{t.description}</label><textarea className="field min-h-[72px]" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder={lang==="so"?"Faahfaahin kooban...":"A short description..."}/></div><div><label className="label">{t.behavior}</label><select className="field" value={form.behavior_type} onChange={e=>setForm({...form,behavior_type:e.target.value as Experiment["behavior_type"]})}>{(["start","stop","reduce","test"] as const).map(v=><option key={v} value={v}>{t[v]}</option>)}</select></div><div><label className="label">{t.duration}</label><select className="field" value={form.duration} onChange={e=>setDuration(e.target.value)}><option value="7">{t.days7}</option><option value="14">{t.days14}</option><option value="20">{t.days20}</option><option value="30">{t.days30}</option><option value="custom">{t.custom}</option></select></div><div><label className="label">{t.startDate}</label><input required type="date" className="field" value={form.start_date} onChange={e=>setForm(f=>({...f,start_date:e.target.value,end_date:f.duration==="custom"?f.end_date:plusDays(e.target.value,Number(f.duration)-1)}))}/></div><div><label className="label">{t.endDate}</label><input required type="date" min={form.start_date} className="field" value={form.end_date} onChange={e=>setForm({...form,end_date:e.target.value,duration:"custom"})}/></div><div className="md:col-span-2"><label className="label">{t.reason}</label><textarea className="field min-h-[64px]" value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})}/></div><div className="md:col-span-2"><label className="label">{t.goal}</label><input className="field" value={form.goal} onChange={e=>setForm({...form,goal:e.target.value})}/></div><div className="md:col-span-2"><label className="label">{t.question}</label><input className="field" value={form.daily_question} onChange={e=>setForm({...form,daily_question:e.target.value})}/></div></div><div className="flex justify-end gap-2 border-t border-slate-100 p-5 md:px-7"><button type="button" className="btn btn-secondary" onClick={()=>setFormOpen(false)}>{t.cancel}</button><button className="btn btn-primary" disabled={busy}>{busy?t.loading:t.save}<Check size={15}/></button></div></form></div></div>}
  {checkOpen&&checkExp&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setCheckOpen(false);}}><div className="modal max-w-[560px]"><form onSubmit={saveCheckin}><div className="flex items-center justify-between border-b border-slate-100 p-5 md:px-7"><div><div className="text-[10px] font-extrabold uppercase tracking-widest text-[#13834B]">{t.checkin}</div><h2 className="mt-1 text-lg font-extrabold">{checkExp.title}</h2><p className="mt-1 text-xs text-slate-400">{dateLabel(logDate,lang)}</p></div><button type="button" className="btn btn-ghost !px-2" onClick={()=>setCheckOpen(false)}><X size={19}/></button></div><div className="space-y-5 p-5 md:p-7"><div><label className="label">{t.did}</label><div className="grid grid-cols-2 gap-2"><button type="button" onClick={()=>setCheck({...check,completed:true})} className={"btn "+(check.completed?"btn-primary":"btn-secondary")}><CheckCircle2 size={16}/>{t.yes}</button><button type="button" onClick={()=>setCheck({...check,completed:false})} className={"btn "+(!check.completed?"bg-red-500 text-white":"btn-secondary")}><X size={16}/>{t.no}</button></div></div><div><label className="label">{t.feelings}</label><textarea className="field min-h-[70px]" value={check.feelings} onChange={e=>setCheck({...check,feelings:e.target.value})} placeholder={checkExp.daily_question}/></div><div><label className="label">{t.obstacles}</label><textarea className="field min-h-[60px]" value={check.obstacles} onChange={e=>setCheck({...check,obstacles:e.target.value})}/></div><div><label className="label">{t.learning}</label><textarea className="field min-h-[60px]" value={check.learning} onChange={e=>setCheck({...check,learning:e.target.value})}/></div><div><label className="label">{t.rating}</label><div className="flex gap-2">{[1,2,3,4,5].map(n=><button type="button" key={n} onClick={()=>setCheck({...check,rating:n})} className={"grid h-10 w-10 place-items-center rounded-xl text-sm font-bold "+(check.rating>=n?"bg-[#DDF6E6] text-[#13834B]":"bg-slate-100 text-slate-400")}>{n}</button>)}</div></div></div><div className="flex justify-end gap-2 border-t border-slate-100 p-5 md:px-7"><button type="button" className="btn btn-secondary" onClick={()=>setCheckOpen(false)}>{t.cancel}</button><button className="btn btn-primary" disabled={busy}>{busy?t.loading:t.saveLog}<Check size={15}/></button></div></form></div></div>}
 </div>;
}

function ExperimentCard({exp,logs,lang,t,onOpen,onLog,onEdit}:{exp:Experiment;logs:Log[];lang:Language;t:any;onOpen:()=>void;onLog:()=>void;onEdit:()=>void}) {
 const pct=percent(exp,logs); const done=logs.filter(l=>l.experiment_id===exp.id&&l.completed).length;
 const total=daysBetween(exp.start_date,exp.end_date);
 return <div className="card p-5 transition hover:-translate-y-0.5 hover:shadow-lg"><div className="flex items-start justify-between gap-3"><button onClick={onOpen} className="min-w-0 flex-1 text-left"><div className="pill bg-[#E8F7EF] text-[#13834B]">{exp.status==="completed"?t.finishedLabel:t.activeLabel}</div><h3 className="mt-3 truncate text-base font-extrabold">{exp.title}</h3><p className="mt-1 line-clamp-2 min-h-[34px] text-xs leading-5 text-slate-500">{exp.description||exp.goal||exp.reason}</p></button><button className="btn btn-ghost !px-2" onClick={onEdit}><MoreHorizontal size={18}/></button></div><div className="mt-5 flex items-center justify-between text-xs"><span className="font-bold">{t.progress}</span><span className="font-extrabold text-[#13834B]">{pct}%</span></div><div className="progress-track mt-2"><div className="progress-fill" style={{width:pct+"%"}}/></div><div className="mt-3 flex items-center justify-between text-[11px] text-slate-500"><span>{done}/{total} {t.daysDone}</span><span>{dateLabel(exp.start_date,lang)} – {dateLabel(exp.end_date,lang)}</span></div><div className="mt-5 flex gap-2"><button className="btn btn-primary flex-1" onClick={onLog}><Plus size={14}/>{t.logToday}</button><button className="btn btn-secondary" onClick={onOpen}>{t.overview}<ArrowRight size={14}/></button></div></div>;
}
