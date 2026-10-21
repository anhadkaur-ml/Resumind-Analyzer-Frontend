"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { api, clearStoredSession, isUnauthorized } from "../../lib/api";

type UserProfile = { id:number; full_name:string; email:string; role:"employee"|"hr" };
type IconName = "home"|"users"|"document"|"calendar"|"chart"|"settings"|"help"|"bell"|"arrow"|"add";

const summary = [
  {label:"Total employees",value:"48",detail:"42 active employees",icon:"users" as const},
  {label:"Resume analyses",value:"126",detail:"18 completed this month",icon:"document" as const},
  {label:"Interviews completed",value:"74",detail:"12 completed this week",icon:"calendar" as const},
];

const actions = [
  {title:"Add employee",detail:"Onboard and assign development tracks",icon:"add" as const,href:"/hr/employees"},
  {title:"View employee reports",detail:"Review team benchmarks and skills",icon:"chart" as const,href:"/hr/reports"},
  {title:"Review resume analyses",detail:"Inspect ATS match scores and improvements",icon:"document" as const,href:"/hr/resume-analyses"},
  {title:"View interview results",detail:"Check candidate mock scores and feedback",icon:"calendar" as const,href:"/hr/interviews"},
];

export function HrDashboard(){
  const router=useRouter();
  const [profile,setProfile]=useState<UserProfile|null>(null);
  const [menuOpen,setMenuOpen]=useState(false);

  useEffect(()=>{
    const role=localStorage.getItem("userRole")??sessionStorage.getItem("userRole");
    const token=localStorage.getItem("accessToken")??sessionStorage.getItem("accessToken");
    if(!token||role!=="hr"){router.replace(role==="employee"?"/employee/dashboard":"/");return;}
    api.get<UserProfile>("/api/auth/profile/").then(({data})=>{
      if(data.role!=="hr"){router.replace("/employee/dashboard");return;}
      setProfile(data);
    }).catch((error)=>{if(isUnauthorized(error)){clearStoredSession();router.replace("/");}});
  },[router]);

  function logout(){clearStoredSession();router.replace("/");router.refresh();}
  const initials=(profile?.full_name||"HR").split(" ").map((part)=>part[0]).join("").slice(0,2).toUpperCase();

  return <main className="min-h-screen bg-[#f7f8fa] text-slate-950">
    <div className="grid min-h-screen lg:grid-cols-[260px_1fr]">
      <aside className="flex flex-col border-b border-slate-200 bg-white px-5 py-5 lg:fixed lg:inset-y-0 lg:w-[260px] lg:border-b-0 lg:border-r">
        <Brand/>
        <p className="mb-2 mt-7 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Workspace</p>
        <nav className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1" aria-label="HR navigation">
          <NavItem label="Overview" icon="home" href="/hr/dashboard" active/>
          <NavItem label="Employees" icon="users" href="/hr/employees"/>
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
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-xl font-bold tracking-tight">Good Afternoon, HR Team</h2><p className="mt-1 text-xs text-slate-500">Here&apos;s what&apos;s happening across your organization today.</p></div><Link href="/hr/employees" className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-blue-700 px-5 text-xs font-bold text-white shadow-sm hover:bg-blue-800"><span className="text-lg font-light">＋</span>Add Employee</Link></div>

          <div className="grid gap-4 md:grid-cols-3">{summary.map((item)=><SummaryCard key={item.label} {...item}/>)}</div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(340px,.75fr)]">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">Employee activity</p><h3 className="mt-3 text-lg font-bold">Organization Engagement &amp; Performance</h3><p className="mt-1 text-[11px] text-slate-400">Updated today · 48 employees monitored across Engineering, Design &amp; Product</p></div><div className="flex items-center gap-3"><button type="button" className="h-9 rounded-lg border border-slate-200 px-3 text-[10px] font-semibold text-slate-600">Last 30 Days</button><Link href="/hr/reports" className="text-[10px] font-bold text-blue-700">View full report →</Link></div></div>
              <div className="mt-7 grid gap-6 sm:grid-cols-[180px_1fr]"><div className="grid min-h-36 place-items-center rounded-2xl border border-blue-100 bg-blue-50/70 text-center"><div><strong className="block text-4xl text-blue-700">86</strong><span className="mt-2 block text-[9px] font-bold uppercase tracking-wider text-blue-600">Avg health score</span></div></div><div className="space-y-5"><Metric label="Resume Analyses" value="126 / 150 (84%)" width="84%"/><Metric label="Mock Interviews" value="74 / 100 (74%)" width="74%"/><Metric label="Active Talent Retention" value="92%" width="92%"/></div></div>
              <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4"><strong className="text-[11px] text-amber-900">● &nbsp;Key HR Insight</strong><p className="mt-2 text-[11px] leading-5 text-amber-800">8 employees in Engineering have updated their skill profiles for Senior Full Stack roles this week.</p></div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Quick actions</p><h3 className="mt-3 text-xl font-bold">What do you want to do?</h3><div className="mt-6 divide-y divide-slate-100">{actions.map((action)=><Link key={action.title} href={action.href} className="flex items-center gap-4 py-4 first:pt-2 hover:text-blue-700"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700"><Icon name={action.icon}/></span><span className="min-w-0 flex-1"><strong className="block text-xs">{action.title}</strong><span className="mt-1 block text-[10px] text-slate-400">{action.detail}</span></span><span className="text-slate-400"><Icon name="arrow"/></span></Link>)}</div></section>
          </div>
        </div>
      </section>
    </div>
  </main>;
}

function Brand(){return <Link href="/hr/dashboard" className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-blue-700 text-lg font-bold text-white">R</span><span><strong className="block text-base tracking-wide">RESUMIND</strong><span className="block text-[10px] text-slate-500">AI Resume Intelligence</span></span></Link>}
function NavItem({label,icon,href,active=false}:{label:string;icon:IconName;href:string;active?:boolean}){return <Link href={href} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-semibold transition ${active?"bg-blue-50 text-blue-700":"text-slate-600 hover:bg-slate-50 hover:text-slate-950"}`}><Icon name={icon}/>{label}</Link>}
function SummaryCard({label,value,detail,icon}:{label:string;value:string;detail:string;icon:IconName}){return <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><Icon name={icon}/></span><p className="mt-5 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">{label}</p><strong className="mt-2 block text-3xl tracking-tight">{value}</strong><p className="mt-2 text-[11px] text-slate-500">{detail}</p></article>}
function Metric({label,value,width}:{label:string;value:string;width:string}){return <div><div className="mb-2 flex items-center justify-between gap-3 text-[11px]"><span className="text-slate-700">{label}</span><strong>{value}</strong></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-blue-600" style={{width}}/></div></div>}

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
