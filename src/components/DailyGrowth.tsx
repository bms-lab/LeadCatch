import React, { useState } from 'react';
import type { Lead, Quote, BusinessProfile } from '../types';
import { formatCurrency, isOverdue, isDueToday, toLocalISODate, addDaysISO } from '../utils/formatters';

export function DailyGrowth({leads,quotes,profile,onFollowUp,onQuote,onAdd,onReports}:{leads:Lead[];quotes:Quote[];profile:BusinessProfile;onFollowUp:(lead:Lead)=>void;onQuote:(lead:Lead)=>void;onAdd:()=>void;onReports:()=>void}) {
 const today=toLocalISODate();
 const [goal,setGoal]=useState(3);
 const open=leads.filter(l=>l.status!=='won'&&l.status!=='lost');
 const due=open.filter(l=>isOverdue(l.nextFollowUpDate)||isDueToday(l.nextFollowUpDate)).sort((a,b)=>a.nextFollowUpDate.localeCompare(b.nextFollowUpDate)||b.estimatedValue-a.estimatedValue);
 const fresh=open.filter(l=>l.status==='new'&&!due.some(d=>d.id===l.id));
 const unquoted=open.filter(l=>!quotes.some(q=>q.leadId===l.id)&&l.status!=='quote_sent');
 const upcoming=open.filter(l=>l.nextFollowUpDate>today&&l.nextFollowUpDate<=addDaysISO(7));
 const added=leads.filter(l=>toLocalISODate(new Date(l.createdAt))===today).length;
 const fmt=(n:number)=>formatCurrency(n,profile.currencySymbol);
 return <section className="space-y-5 mb-8" aria-label="Daily growth plan">
 <div className="rounded-2xl border bg-white p-5 sm:p-6">
 <div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs uppercase tracking-widest font-bold text-emerald-700">Your daily growth ritual</p><h2 className="text-2xl font-bold mt-1">Make today count.</h2><p className="text-sm text-slate-600">Capture new business, follow up, prepare quotes and review your pipeline.</p></div><button onClick={onReports} className="border rounded-xl px-4 py-2 text-sm font-semibold">Review performance</button></div>
 <div className="mt-5 grid sm:grid-cols-2 gap-4"><div className="rounded-xl bg-slate-50 p-4"><div className="flex justify-between items-center gap-2"><strong>New inquiries today</strong><label className="text-xs">Target <select value={goal} onChange={e=>setGoal(Number(e.target.value))} className="border rounded p-1"><option>1</option><option>3</option><option>5</option><option>10</option></select></label></div><p className="text-2xl font-bold mt-2">{added} / {goal}</p><progress value={Math.min(added,goal)} max={goal} className="w-full accent-emerald-600"/><button onClick={onAdd} className="mt-2 text-sm font-bold text-emerald-800">+ Capture new inquiry</button></div>
 <div className="rounded-xl bg-slate-50 p-4"><strong>Next 7 days</strong><p className="text-2xl font-bold mt-2">{upcoming.length} follow-ups</p><p className="text-sm text-slate-600">{fmt(upcoming.reduce((s,l)=>s+l.estimatedValue,0))} potential pipeline</p></div></div></div>
 <div className="grid lg:grid-cols-3 gap-3">{[{title:'1. Follow up today',rows:due,action:onFollowUp,label:'Prepare message'},{title:'2. Contact new customers',rows:fresh,action:onFollowUp,label:'Start conversation'},{title:'3. Prepare estimates',rows:unquoted,action:onQuote,label:'Create quote'}].map(group=><div key={group.title} className="bg-white rounded-xl border p-4"><h3 className="font-bold">{group.title}</h3><p className="text-xs text-slate-500 mt-1">{group.rows.length} opportunities</p>{group.rows.length===0?<p className="text-sm text-emerald-700 mt-4">All clear.</p>:group.rows.slice(0,5).map(l=><div key={l.id} className="border-t mt-3 pt-3"><div className="flex justify-between gap-2"><span className="font-semibold text-sm">{l.contactName}</span><span className="text-xs font-bold">{fmt(l.estimatedValue)}</span></div><button onClick={()=>group.action(l)} className="mt-2 text-xs font-bold bg-slate-900 text-white px-3 py-2 rounded-lg">{group.label}</button></div>)}</div>)}</div>
 </section>;
}
