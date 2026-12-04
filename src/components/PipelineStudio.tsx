import React, { useState } from 'react';
import type { Lead, LeadStatus, BusinessProfile } from '../types';
import { formatCurrency, formatDate, isOverdue, isDueToday, toInternationalDigits } from '../utils/formatters';

const stages: {id: LeadStatus; label: string}[] = [
 {id:'new',label:'Nouveau'}, {id:'contacted',label:'Contacté'}, {id:'quote_sent',label:'Devis envoyé'}, {id:'followup_due',label:'À relancer'}, {id:'won',label:'Gagné'}, {id:'lost',label:'Perdu'}
];
const csvCell = (value: unknown) => {
 let s = String(value ?? '');
 if (/^[\s]*[=+\-@\t\r\n]/.test(s)) s = "'" + s;
 return '"' + s.replace(/"/g,'""') + '"';
};
export function PipelineStudio({leads,profile,onStatus,onEdit,onFollowUp}:{leads:Lead[];profile:BusinessProfile;onStatus:(id:string,status:LeadStatus)=>void;onEdit:(lead:Lead)=>void;onFollowUp:(lead:Lead)=>void}) {
 const [search,setSearch]=useState('');
 const [mode,setMode]=useState<'all'|'due'|'duplicates'>('all');
 const identities = leads.map(l=>({id:l.id,phone:toInternationalDigits(l.phone,profile.defaultCountryCode),email:l.email.trim().toLowerCase()}));
 const duplicateIds = new Set(identities.filter(a=>identities.some(b=>a.id!==b.id && ((a.phone && a.phone===b.phone)||(a.email && a.email===b.email)))).map(a=>a.id));
 const active=leads.filter(l=>l.status!=='won'&&l.status!=='lost');
 const due=active.filter(l=>isDueToday(l.nextFollowUpDate)||isOverdue(l.nextFollowUpDate));
 const visible=leads.filter(l=>(mode==='all'||(mode==='due'&&due.some(d=>d.id===l.id))||(mode==='duplicates'&&duplicateIds.has(l.id)))&&[l.contactName,l.phone,l.email,l.businessOrProperty,l.notes].join(' ').toLowerCase().includes(search.toLowerCase()));
 const sum=(rows:Lead[])=>rows.reduce((a,l)=>a+(l.status==='won'?(l.actualWonRevenue??l.estimatedValue):l.estimatedValue),0);
 const exportCsv=()=>{
  const rows=[['Contact','Phone','Email','Service','Source','Status','Estimated value','Won value','Follow up','Notes'],...visible.map(l=>[l.contactName,l.phone,l.email,l.serviceType,l.leadSource,l.status,l.estimatedValue,l.actualWonRevenue,l.nextFollowUpDate,l.notes])];
  const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(csvCell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='leadcatch-pipeline.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 return <section className="space-y-5">
 <div className="flex flex-wrap justify-between items-center gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-slate-500">LeadCatch / Sales workspace</p><h1 className="text-3xl font-bold">Pipeline Studio</h1><p className="text-sm text-slate-600">Manage opportunities from first contact to signed deal.</p></div><button onClick={exportCsv} className="bg-slate-900 text-white rounded-xl px-4 py-3 font-semibold">Export filtered CSV</button></div>
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{[['Open pipeline',formatCurrency(sum(active),profile.currencySymbol)],['Due now',String(due.length)],['Potential duplicates',String(duplicateIds.size)],['Booked value',formatCurrency(sum(leads.filter(l=>l.status==='won')),profile.currencySymbol)]].map(([label,value])=><div key={label} className="bg-white border border-slate-200 rounded-xl p-4"><p className="text-xs text-slate-500">{label}</p><p className="text-xl font-bold mt-1">{value}</p></div>)}</div>
 <div className="flex flex-wrap gap-2"><input aria-label="Search pipeline" placeholder="Search customers, notes, phone..." value={search} onChange={e=>setSearch(e.target.value)} className="border rounded-lg bg-white px-3 py-2 flex-1 min-w-48"/>{(['all','due','duplicates'] as const).map(m=><button key={m} onClick={()=>setMode(m)} aria-pressed={mode===m} className={'rounded-lg px-3 py-2 text-sm font-semibold '+(mode===m?'bg-slate-900 text-white':'bg-white border')}>{m==='all'?'All deals':m==='due'?'Action required':'Duplicates'}</button>)}</div>
 <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">{stages.map(stage=>{const rows=visible.filter(l=>l.status===stage.id).sort((a,b)=>a.nextFollowUpDate.localeCompare(b.nextFollowUpDate));return <div key={stage.id} className="bg-slate-100 rounded-xl p-3 min-h-40"><div className="flex justify-between items-center mb-3"><h2 className="font-bold">{stage.label} · {rows.length}</h2><span className="text-xs font-semibold">{formatCurrency(sum(rows),profile.currencySymbol)}</span></div>{!rows.length&&<p className="text-xs text-slate-500 p-3">No matching opportunities</p>}{rows.map(l=><article key={l.id} className="bg-white border border-slate-200 rounded-xl p-3 mb-2 space-y-2"><div className="flex justify-between gap-2"><button onClick={()=>onEdit(l)} className="font-semibold text-left hover:underline">{l.contactName}</button><span className="text-sm font-bold">{formatCurrency(l.estimatedValue,profile.currencySymbol)}</span></div><p className="text-xs text-slate-500">{l.serviceType} · {l.leadSource}</p>{duplicateIds.has(l.id)&&<p className="text-xs text-amber-800">Possible duplicate — review manually</p>}<p className="text-xs">{formatDate(l.nextFollowUpDate)}</p><select aria-label={'Status for '+l.contactName} value={l.status} onChange={e=>onStatus(l.id,e.target.value as LeadStatus)} className="w-full border rounded-lg p-2 text-sm">{stages.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select><button onClick={()=>onFollowUp(l)} className="w-full bg-slate-900 text-white rounded-lg py-2 text-xs font-semibold">Prepare follow-up</button></article>)}</div>})}</div>
 </section>;
}
