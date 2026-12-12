"use client";

import Link from "next/link";
import { FormEvent, Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AuthShell } from "../components/auth-shell";
import { api, getApiErrorMessage } from "../../lib/api";

export default function ResetPasswordPage(){return <Suspense fallback={<AuthShell><p className="text-sm text-slate-500">Loading secure reset form…</p></AuthShell>}><ResetForm/></Suspense>}

function ResetForm(){
  const params=useSearchParams();const uid=params.get("uid");const token=params.get("token");const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [error,setError]=useState("");
  async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();const form=new FormData(event.currentTarget);setBusy(true);setError("");try{const {data}=await api.post<{message:string}>("/api/auth/password-reset/confirm/",{uid,token,password:form.get("password"),password_confirm:form.get("password_confirm")});setMessage(data.message);}catch(reason){setError(getApiErrorMessage(reason,"This reset link is invalid or expired."));}finally{setBusy(false);}}
  if(!uid||!token)return <AuthShell><h2 className="text-3xl font-bold">Invalid reset link</h2><p className="mt-3 text-sm text-slate-500">Request a new password reset link to continue.</p><Link href="/forgot-password" className="mt-6 inline-flex rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white">Request another link</Link></AuthShell>;
  return <AuthShell><p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">Secure password reset</p><h2 className="mt-3 text-4xl font-bold tracking-[-0.04em]">Choose a new password</h2>{message?<div className="mt-8"><p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{message}</p><Link href="/" className="mt-5 inline-flex rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white">Sign in</Link></div>:<form onSubmit={submit} className="mt-8 space-y-5"><label className="block text-sm font-semibold">New password<input name="password" type="password" minLength={8} required autoComplete="new-password" className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"/></label><label className="block text-sm font-semibold">Confirm new password<input name="password_confirm" type="password" minLength={8} required autoComplete="new-password" className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"/></label><button disabled={busy} className="h-12 w-full rounded-xl bg-blue-700 text-sm font-bold text-white disabled:opacity-60">{busy?"Resetting…":"Reset password"}</button>{error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}</form>}</AuthShell>;
}
