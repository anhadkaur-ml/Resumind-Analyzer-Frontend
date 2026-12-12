"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { AuthShell } from "../components/auth-shell";
import { api, getApiErrorMessage } from "../../lib/api";

export default function ForgotPasswordPage(){
  const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [error,setError]=useState("");
  async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();const form=new FormData(event.currentTarget);setBusy(true);setError("");try{const {data}=await api.post<{message:string}>("/api/auth/password-reset/",{email:form.get("email")});setMessage(data.message);}catch(reason){setError(getApiErrorMessage(reason,"The reset request could not be sent."));}finally{setBusy(false);}}
  return <AuthShell><p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">Account recovery</p><h2 className="mt-3 text-4xl font-bold tracking-[-0.04em]">Reset your password</h2><p className="mt-3 text-sm leading-6 text-slate-500">Enter your account email and we’ll send a secure, time-limited reset link.</p>{message?<div role="status" className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800">{message}</div>:<form onSubmit={submit} className="mt-8 space-y-5"><label className="block text-sm font-semibold text-slate-700">Email address<input name="email" type="email" required autoComplete="email" className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"/></label><button disabled={busy} className="h-12 w-full rounded-xl bg-blue-700 text-sm font-bold text-white disabled:opacity-60">{busy?"Sending…":"Send reset link"}</button>{error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}</form>}<p className="mt-7 text-center text-xs text-slate-500"><Link href="/" className="font-semibold text-blue-700">Back to sign in</Link></p></AuthShell>;
}
