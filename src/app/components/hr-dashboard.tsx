"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";

import { api, clearStoredSession, getApiErrorMessage, isUnauthorized } from "../../lib/api";

type UserProfile = { id:number; full_name:string; email:string; role:"employee"|"hr" };
type HRDashboardData = {
  total_employees:number; active_employees:number; resume_analyses:number;
  resume_analyses_this_month:number; interviews_completed:number;
  interviews_completed_this_week:number; average_resume_score:number;
  resume_engagement_percent:number; interview_engagement_percent:number;
  active_employee_percent:number; updated_resumes_this_week:number;
  open_jobs:number; total_candidates:number; shortlisted_candidates:number; selected_candidates:number;
};
type IconName = "home"|"users"|"document"|"calendar"|"chart"|"settings"|"help"|"bell"|"arrow"|"add";

const actions = [
  {title:"Manage recruitment",detail:"Create jobs, review candidates and update stages",icon:"users" as const,href:"/hr/recruitment"},
  {title:"Add employee",detail:"Onboard and assign development tracks",icon:"add" as const,href:"/hr/employees"},
  {title:"View employee reports",detail:"Review team benchmarks and skills",icon:"chart" as const,href:"/hr/reports"},
  {title:"Review resume analyses",detail:"Inspect ATS match scores and improvements",icon:"document" as const,href:"/hr/resume-analyses"},
  {title:"View interview results",detail:"Check candidate mock scores and feedback",icon:"calendar" as const,href:"/hr/interviews"},
];

export function HrDashboard(){
  const router=useRouter();
  const [profile,setProfile]=useState<UserProfile|null>(null);
  const [dashboard,setDashboard]=useState<HRDashboardData|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [employeeDialogOpen,setEmployeeDialogOpen]=useState(false);
  const [menuOpen,setMenuOpen]=useState(false);

  useEffect(()=>{
    const role=localStorage.getItem("userRole")??sessionStorage.getItem("userRole");
    const token=localStorage.getItem("accessToken")??sessionStorage.getItem("accessToken");
    if(!token||role!=="hr"){router.replace(role==="employee"?"/employee/dashboard":"/");return;}
    Promise.all([
      api.get<UserProfile>("/api/auth/profile/"),
      api.get<HRDashboardData>("/api/auth/hr/dashboard/"),
    ]).then(([profileResponse,dashboardResponse])=>{
      if(profileResponse.data.role!=="hr"){router.replace("/employee/dashboard");return;}
      setProfile(profileResponse.data);
      setDashboard(dashboardResponse.data);
    }).catch((reason)=>{
      if(isUnauthorized(reason)){clearStoredSession();router.replace("/");return;}
      setError(getApiErrorMessage(reason,"The HR dashboard could not be loaded."));
    }).finally(()=>setLoading(false));
  },[router]);

  function logout(){clearStoredSession();router.replace("/");router.refresh();}
  const initials=(profile?.full_name||"HR").split(" ").map((part)=>part[0]).join("").slice(0,2).toUpperCase();
  const summary = dashboard ? [
    {label:"Total employees",value:String(dashboard.total_employees),detail:`${dashboard.active_employees} active employees`,icon:"users" as const},
    {label:"Resume analyses",value:String(dashboard.resume_analyses),detail:`${dashboard.resume_analyses_this_month} completed this month`,icon:"document" as const},
    {label:"Interviews completed",value:String(dashboard.interviews_completed),detail:`${dashboard.interviews_completed_this_week} completed this week`,icon:"calendar" as const},
    {label:"Recruitment",value:String(dashboard.total_candidates),detail:`${dashboard.open_jobs} open jobs · ${dashboard.shortlisted_candidates} shortlisted`,icon:"users" as const},
  ] : [];

  return <main className="min-h-screen bg-[#f7f8fa] text-slate-950">
    <div className="grid min-h-screen lg:grid-cols-[260px_1fr]">
      <aside className="flex flex-col border-b border-slate-200 bg-white px-5 py-5 lg:fixed lg:inset-y-0 lg:w-[260px] lg:border-b-0 lg:border-r">
        <Brand/>
        <p className="mb-2 mt-7 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Workspace</p>
        <nav className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1" aria-label="HR navigation">
          <NavItem label="Overview" icon="home" href="/hr/dashboard" active/>
          <NavItem label="Employees" icon="users" href="/hr/employees"/>
          <NavItem label="Recruitment" icon="users" href="/hr/recruitment"/>
          <NavItem label="Resume Analyses" icon="document" href="/hr/resume-analyses"/>
          <NavItem label="Interview Activity" icon="calendar" href="/hr/interviews"/>
          <NavItem label="Reports" icon="chart" href="/hr/reports"/>
        </nav>
        <div className="mt-6 lg:mt-auto">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Account</p>
          <NavItem label="Settings" icon="settings" href="/hr/settings"/>
          <NavItem label="Help center" icon="help" href="/hr/help"/>
          <div className="relative mt-5 border-t border-slate-100 pt-5">
            <button type="button" onClick={()=>setMenuOpen((value)=>!value)} className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-slate-50">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">{initials}</span>
              <span className="min-w-0 flex-1"><strong className="block truncate text-xs">{profile?.full_name||"HR User"}</strong><span className="block truncate text-[9px] text-slate-500">{profile?.email||"Loading profile..."}</span></span>
            </button>
            {menuOpen&&<div className="absolute bottom-14 left-2 right-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"><button type="button" onClick={logout} className="w-full rounded-lg px-3 py-2 text-left text-[10px] font-semibold text-red-600 hover:bg-red-50">Log out</button></div>}
          </div>
        </div>
      </aside>

      <section className="lg:col-start-2">
        <header className="border-b border-slate-200 bg-white px-5 py-5 sm:px-8 lg:px-10">
          <div className="flex items-start justify-between gap-4"><div><div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-bold tracking-tight">HR Dashboard</h1><span className="rounded-full border border-violet-200 bg-violet-50 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-violet-700">HR Workspace</span></div><p className="mt-1 text-xs text-slate-500">Organization-wide employee development and platform activity.</p></div><div className="flex items-center gap-3"><button type="button" aria-label="Open notifications" className="relative grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-50"><Icon name="bell"/><span className="absolute right-1 top-1 size-1.5 rounded-full bg-blue-600"/></button><span className="grid size-10 place-items-center rounded-full border border-violet-200 bg-violet-50 text-xs font-bold text-violet-700">{initials}</span></div></div>
          <label className="mt-5 flex h-10 max-w-md items-center gap-3 rounded-lg bg-slate-50 px-4 text-slate-400"><Icon name="document"/><input aria-label="Search HR dashboard" placeholder="Search employees, reports, or activity..." className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"/></label>
        </header>

        <div className="space-y-6 px-5 py-7 sm:px-8 lg:px-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-xl font-bold tracking-tight">Good Afternoon, HR Team</h2><p className="mt-1 text-xs text-slate-500">Here&apos;s what&apos;s happening across your organization today.</p></div><button type="button" onClick={()=>setEmployeeDialogOpen(true)} className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-blue-700 px-5 text-xs font-bold text-white shadow-sm hover:bg-blue-800"><span className="text-lg font-light">＋</span>Add Employee</button></div>

          {error&&<div role="alert" className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"><span>{error}</span><button type="button" onClick={()=>window.location.reload()} className="font-bold">Retry</button></div>}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{loading?[0,1,2,3].map((item)=><SummarySkeleton key={item}/>):summary.map((item)=><SummaryCard key={item.label} {...item}/>)}</div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(340px,.75fr)]">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">Employee activity</p><h3 className="mt-3 text-lg font-bold">Organization Engagement &amp; Performance</h3><p className="mt-1 text-[11px] text-slate-400">Updated now · {dashboard?.total_employees??0} employees monitored</p></div><div className="flex items-center gap-3"><span className="h-9 rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-semibold text-slate-600">Live data</span><Link href="/hr/reports" className="text-[10px] font-bold text-blue-700">View full report →</Link></div></div>
              <div className="mt-7 grid gap-6 sm:grid-cols-[180px_1fr]"><div className="grid min-h-36 place-items-center rounded-2xl border border-blue-100 bg-blue-50/70 text-center"><div><strong className="block text-4xl text-blue-700">{dashboard?.average_resume_score??0}</strong><span className="mt-2 block text-[9px] font-bold uppercase tracking-wider text-blue-600">Avg resume score</span></div></div><div className="space-y-5"><Metric label="Resume engagement" value={`${dashboard?.resume_engagement_percent??0}%`} width={`${dashboard?.resume_engagement_percent??0}%`}/><Metric label="Interview engagement" value={`${dashboard?.interview_engagement_percent??0}%`} width={`${dashboard?.interview_engagement_percent??0}%`}/><Metric label="Active employees" value={`${dashboard?.active_employee_percent??0}%`} width={`${dashboard?.active_employee_percent??0}%`}/></div></div>
              <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4"><strong className="text-[11px] text-amber-900">● &nbsp;Key HR Insight</strong><p className="mt-2 text-[11px] leading-5 text-amber-800">{dashboard?.updated_resumes_this_week??0} resume{dashboard?.updated_resumes_this_week===1?" was":"s were"} updated during the last seven days.</p></div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Quick actions</p><h3 className="mt-3 text-xl font-bold">What do you want to do?</h3><div className="mt-6 divide-y divide-slate-100">{actions.map((action)=><Link key={action.title} href={action.href} className="flex items-center gap-4 py-4 first:pt-2 hover:text-blue-700"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700"><Icon name={action.icon}/></span><span className="min-w-0 flex-1"><strong className="block text-xs">{action.title}</strong><span className="mt-1 block text-[10px] text-slate-400">{action.detail}</span></span><span className="text-slate-400"><Icon name="arrow"/></span></Link>)}</div></section>
          </div>
        </div>
      </section>
    </div>
    {employeeDialogOpen&&<AddEmployeeDialog onClose={()=>setEmployeeDialogOpen(false)} onCreated={()=>{setEmployeeDialogOpen(false);window.location.reload();}}/>}
  </main>;
}

function Brand(){return <Link href="/hr/dashboard" className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-blue-700 text-lg font-bold text-white">R</span><span><strong className="block text-base tracking-wide">RESUMIND</strong><span className="block text-[10px] text-slate-500">AI Resume Intelligence</span></span></Link>}
function NavItem({label,icon,href,active=false}:{label:string;icon:IconName;href:string;active?:boolean}){return <Link href={href} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-semibold transition ${active?"bg-blue-50 text-blue-700":"text-slate-600 hover:bg-slate-50 hover:text-slate-950"}`}><Icon name={icon}/>{label}</Link>}
function SummaryCard({label,value,detail,icon}:{label:string;value:string;detail:string;icon:IconName}){return <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><Icon name={icon}/></span><p className="mt-5 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">{label}</p><strong className="mt-2 block text-3xl tracking-tight">{value}</strong><p className="mt-2 text-[11px] text-slate-500">{detail}</p></article>}
function SummarySkeleton(){return <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="size-10 rounded-xl bg-slate-100"/><div className="mt-5 h-3 w-28 rounded bg-slate-100"/><div className="mt-3 h-8 w-16 rounded bg-slate-100"/><div className="mt-3 h-3 w-36 rounded bg-slate-100"/></div>}
function Metric({label,value,width}:{label:string;value:string;width:string}){return <div><div className="mb-2 flex items-center justify-between gap-3 text-[11px]"><span className="text-slate-700">{label}</span><strong>{value}</strong></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-blue-600" style={{width}}/></div></div>}

function AddEmployeeDialog({onClose,onCreated}:{onClose:()=>void;onCreated:()=>void}){
  const [submitting,setSubmitting]=useState(false);
  const [error,setError]=useState("");

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    const password=String(form.get("password")||"");
    setSubmitting(true);setError("");
    try{
      await api.post("/api/auth/hr/employees/",{
        full_name:String(form.get("full_name")||"").trim(),
        email:String(form.get("email")||"").trim(),
        password,
        password_confirm:password,
      });
      onCreated();
    }catch(reason){setError(getApiErrorMessage(reason,"The employee account could not be created."));}
    finally{setSubmitting(false);}
  }

  return <div role="dialog" aria-modal="true" aria-labelledby="add-employee-title" className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4" onMouseDown={(event)=>{if(event.target===event.currentTarget)onClose();}}>
    <form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-7">
      <div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">Employee onboarding</p><h2 id="add-employee-title" className="mt-2 text-xl font-bold">Add employee</h2><p className="mt-1 text-xs text-slate-500">Create an employee login for the Resumind workspace.</p></div><button type="button" onClick={onClose} aria-label="Close" className="rounded-lg px-2 py-1 text-xl text-slate-400 hover:bg-slate-100">×</button></div>
      <div className="mt-6 space-y-4"><DialogInput label="Full name" name="full_name" type="text" autoComplete="name"/><DialogInput label="Email address" name="email" type="email" autoComplete="email"/><DialogInput label="Temporary password" name="password" type="password" autoComplete="new-password"/></div>
      {error&&<p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
      <div className="mt-6 flex justify-end gap-3"><button type="button" onClick={onClose} className="h-10 rounded-lg border border-slate-200 px-4 text-xs font-bold text-slate-600">Cancel</button><button disabled={submitting} className="h-10 rounded-lg bg-blue-700 px-5 text-xs font-bold text-white disabled:opacity-60">{submitting?"Creating…":"Create employee"}</button></div>
    </form>
  </div>;
}

function DialogInput({label,name,type,autoComplete}:{label:string;name:string;type:string;autoComplete:string}){return <label className="block text-xs font-semibold text-slate-700">{label}<input required name={name} type={type} autoComplete={autoComplete} minLength={type==="password"?8:undefined} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none ring-blue-100 focus:border-blue-400 focus:ring-2"/></label>}

function Icon({name}:{name:IconName}){
  const paths:Record<IconName,ReactNode>={
    home:<><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
    users:<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    document:<><path d="M6 2h8l4 4v16H6z"/><path d="M14 2v5h5M9 12h6M9 16h6"/></>,
    calendar:<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    chart:<><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></>,
    settings:<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.1V21h-4v-.1A1.7 1.7 0 0 0 8.6 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1.1-.4H3v-4h.1A1.7 1.7 0 0 0 4.6 8.6a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-.6 1.7 1.7 0 0 0 .4-1.1V3h4v.1A1.7 1.7 0 0 0 15.4 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9c.3.35.5.8.6 1.3h.1v4H20c-.1.5-.3.95-.6 1.3Z"/></>,
    help:<><circle cx="12" cy="12" r="10"/><path d="M9.5 9a2.5 2.5 0 1 1 4.3 1.7c-1 .9-1.8 1.3-1.8 2.8M12 17h.01"/></>,
    bell:<><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/></>,
    arrow:<path d="m9 18 6-6-6-6"/>,
    add:<><path d="M12 5v14M5 12h14"/><circle cx="12" cy="12" r="10"/></>,
  };
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
