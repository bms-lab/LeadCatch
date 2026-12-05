import { useState } from 'react';
import type { Lead, Quote, BusinessProfile } from '../types';
import { recommendSalesActions } from '../utils/intelligence';
import { formatCurrency } from '../utils/formatters';
import { retrieve, authorizeProposal } from '../utils/knowledge.mjs';

type Evidence = {id:string;title:string;text:string;score:number};
export function IntelligenceCenter({leads,quotes,profile,onFollowUp,onQuote}:{leads:Lead[];quotes:Quote[];profile:BusinessProfile;onFollowUp:(l:Lead)=>void;onQuote:(l:Lead)=>void}) {
 const [query,setQuery]=useState('');
 const [document,setDocument]=useState('');
 const [evidence,setEvidence]=useState<Evidence[]>([]);
 const [searched,setSearched]=useState(false);
 const actions=recommendSalesActions(leads,quotes);
 const active=leads.filter(l=>l.status!=='won'&&l.status!=='lost');
 return <section className="space-y-4 mb-8">
 <header className="rounded-2xl bg-slate-950 text-white p-6"><p className="text-xs font-bold uppercase tracking-widest text-lime-300">LeadCatch Intelligence</p><h2 className="text-2xl font-bold mt-2">Your business copilot</h2><p className="text-sm text-slate-300 mt-2">Local decision support. No trained model, external requests or automatic messages.</p></header>
 <div className="grid lg:grid-cols-2 gap-4">
 <article className="rounded-xl bg-white border p-5"><h3 className="font-bold">Recommended actions</h3><p className="text-xs text-slate-500 mt-1">Explainable rules · {actions.length} recommendations</p>{!actions.length&&<p className="text-sm mt-4">No actionable opportunities.</p>}{actions.slice(0,8).map(a=>{const l=active.find(x=>x.id===a.leadId);if(!l)return null;return <div key={a.leadId} className="border-t mt-3 pt-3"><div className="flex justify-between gap-2"><strong>{l.contactName}</strong><span>{formatCurrency(a.estimatedValue,profile.currencySymbol)}</span></div><p className="text-sm text-slate-600">{a.reason}</p><button className="mt-2 bg-slate-900 text-white rounded-lg px-3 py-2 text-xs font-bold" onClick={()=>{if(authorizeProposal(a,true,active.map(x=>x.id))){if(a.action==='quote')onQuote(l);else onFollowUp(l);}}}>{a.action==='quote'?'Review quote draft':'Review follow-up draft'}</button></div>})}</article>
 <article className="rounded-xl bg-white border p-5"><h3 className="font-bold">Business knowledge search</h3><p className="text-xs text-slate-500 mt-1">Paste approved business policies or service information. Text stays in this session.</p><label className="block text-sm font-medium mt-3">Knowledge text<textarea value={document} maxLength={60000} onChange={e=>{setDocument(e.target.value);setEvidence([]);setSearched(false);}} rows={5} className="block w-full border rounded-lg p-2 mt-1" /></label><label className="block text-sm font-medium mt-3">Search<input value={query} maxLength={500} onChange={e=>{setQuery(e.target.value);setSearched(false);setEvidence([]);}} className="block w-full border rounded-lg p-2 mt-1"/></label><button disabled={!document.trim()||!query.trim()} onClick={()=>{setEvidence(retrieve(query,[{id:'session',title:'Business knowledge',text:document}]));setSearched(true);}} className="mt-3 bg-slate-900 text-white rounded-lg px-3 py-2 disabled:opacity-50">Find evidence</button>{searched&&!evidence.length&&<p className="mt-3 text-sm">No matching evidence found.</p>}{evidence.map(e=><div key={e.id} className="border-t mt-3 pt-3"><p className="text-xs font-bold text-slate-500">{e.title} · {e.id}</p><p className="text-sm whitespace-pre-wrap break-words">{e.text}</p></div>)}</article></div></section>;
}
