import {useState} from 'react';
import {monteCarlo,pairs,crossover} from '../utils/quant.mjs';
type Mode='monte'|'pairs'|'cross';
const labels={monte:'Monte Carlo Portfolio Risk',pairs:'Pairs Trading',cross:'Moving Average Crossover'};
const sample=Array.from({length:120},(_,i)=>[Math.round((100+i*.25+Math.sin(i*.32)*5)*100)/100,Math.round((90+i*.21+Math.cos(i*.27)*4)*100)/100].join(',')).join('\n');
const pct=(v:number)=>Number.isFinite(v)?(100*v).toFixed(2)+'%':'N/A';
const fmt=(v:number)=>Number.isFinite(v)?v.toLocaleString('fr-MA',{maximumFractionDigits:2}):'N/A';
type Report={metrics:[string,string][];equity?:number[];raw:unknown};
export function QuantStudio(){
 const [mode,setMode]=useState<Mode>('monte');
 const [data,setData]=useState('');
 const [demo,setDemo]=useState(false);
 const [weights,setWeights]=useState('50,50');
 const [capital,setCapital]=useState(10000);
 const [horizon,setHorizon]=useState(252);
 const [paths,setPaths]=useState(2000);
 const [seed,setSeed]=useState(42);
 const [fast,setFast]=useState(20);
 const [slow,setSlow]=useState(50);
 const [window,setWindow]=useState(20);
 const [entry,setEntry]=useState(2);
 const [exit,setExit]=useState(.5);
 const [fee,setFee]=useState(.1);
 const [report,setReport]=useState<Report|null>(null);
 const [error,setError]=useState('');
 function run(){setError('');setReport(null);try{
 if(data.length>4000000)throw Error('Input too large');
 const rows=data.trim().split(/\r?\n/).filter(x=>x.trim()).map(line=>line.trim().split(/[,;\t ]+/).map(Number));
 if(rows.length<3||rows.some(r=>r.length!==rows[0].length||r.some(v=>!Number.isFinite(v)||v<=0)))throw Error('Paste aligned positive prices, no header, oldest first.');
 const cols=rows[0].map((_,i)=>rows.map(r=>r[i]));
 if(mode==='monte'){const r=monteCarlo(cols,weights.split(',').map(v=>Number(v.trim())/100),capital,horizon,paths,seed);setReport({metrics:[['Median terminal value',fmt(r.median)],['5th percentile',fmt(r.p05)],['95th percentile',fmt(r.p95)],['VaR 95% (loss)',fmt(r.var95)],['Expected shortfall 95%',fmt(r.expectedShortfall95)],['Probability of loss',pct(r.lossProbability)]],raw:r});}
 else {if(mode==='pairs'&&cols.length!==2)throw Error('Pairs requires exactly two asset columns');const r=mode==='pairs'?pairs(cols[0],cols[1],window,entry,exit,fee/100):crossover(cols[0],fast,slow,fee/100);const m:[string,string][]=[['Strategy return',pct(r.totalReturn)],['Maximum drawdown',pct(r.maxDrawdown)],['Annualized Sharpe (zero risk-free)',r.sharpe===null?'N/A':fmt(r.sharpe)],['Position changes',String(r.trades)]];if('buyHold' in r)m.push(['Buy & hold',pct(Number(r.buyHold))]);if('lastZ' in r)m.push(['Last spread Z-score',fmt(Number(r.lastZ))]);setReport({metrics:m,equity:r.equity,raw:r});}
 }catch(e){setError(e instanceof Error?e.message:'Invalid input');}}
 const field=(label:string,value:number,set:(v:number)=>void)=><label className="text-sm font-medium">{label}<input type="number" step="any" value={Number.isNaN(value)?'':value} onChange={e=>{set(e.target.value===''?NaN:Number(e.target.value));setReport(null);}} className="block w-full border rounded-lg p-2 mt-1"/></label>;
 const exportReport=()=>{if(!report)return;const u=URL.createObjectURL(new Blob([JSON.stringify({mode,synthetic:demo,results:report.raw},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='leadcatch-'+mode+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 const equity=report?.equity;const min=equity?Math.min(...equity):0,max=equity?Math.max(...equity):1;
 return <section className="space-y-4"><header className="rounded-xl bg-slate-950 p-6 text-white"><p className="text-lime-300 text-xs font-bold tracking-widest uppercase">Quantitative research</p><h2 className="text-2xl font-bold mt-2">Quant Research Studio</h2><p className="text-sm text-slate-300 mt-2">Research simulations only. No live trading or guaranteed results.</p></header>
 <div className="flex flex-wrap gap-2">{(Object.keys(labels) as Mode[]).map(k=><button key={k} onClick={()=>{setMode(k);setReport(null);setError('')}} className={'px-4 py-2 rounded-lg text-sm font-semibold '+(mode===k?'bg-slate-900 text-white':'border bg-white')}>{labels[k]}</button>)}</div>
 <div className="bg-white border rounded-xl p-5 space-y-4"><label className="block text-sm font-semibold">Historical daily adjusted prices<textarea rows={7} value={data} onChange={e=>{setData(e.target.value);setDemo(false);setReport(null)}} placeholder="100,90&#10;101,91&#10;102,90.5" className="block w-full border rounded-lg p-3 mt-2 font-mono text-sm"/></label><p className="text-xs text-slate-500">One date per row, oldest first, one asset per column, aligned trading dates, no header. Use daily adjusted closes. Crossover uses the first column.</p><button onClick={()=>{setData(sample);setDemo(true);setReport(null)}} className="border rounded-lg px-3 py-2 text-sm">Load synthetic example</button>{demo&&<p className="text-amber-800 text-sm">Synthetic example — not market data.</p>}
 <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{mode==='monte'?<><label className="text-sm font-medium">Weights % (sum 100)<input value={weights} onChange={e=>{setWeights(e.target.value);setReport(null)}} className="block w-full border rounded-lg p-2 mt-1"/></label>{field('Initial capital',capital,setCapital)}{field('Horizon (trading days)',horizon,setHorizon)}{field('Simulation paths',paths,setPaths)}{field('Random seed',seed,setSeed)}</>:mode==='pairs'?<>{field('Rolling window',window,setWindow)}{field('Entry Z-score',entry,setEntry)}{field('Exit Z-score',exit,setExit)}{field('Fee per turnover %',fee,setFee)}</>:<>{field('Fast window',fast,setFast)}{field('Slow window',slow,setSlow)}{field('Fee per turnover %',fee,setFee)}</>}</div>
 <button onClick={run} className="bg-slate-900 text-white font-semibold rounded-lg px-5 py-3">Run research</button>{error&&<p role="alert" className="text-red-700">{error}</p>}</div>
 {report&&<><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{report.metrics.map(([k,v])=><div key={k} className="bg-white border rounded-xl p-4"><p className="text-xs text-slate-500">{k}</p><p className="text-xl font-bold mt-2">{v}</p></div>)}</div>{equity&&<div className="bg-white border rounded-xl p-4"><h3 className="font-bold mb-3">Normalized equity curve</h3><svg viewBox="0 0 600 180" className="w-full" role="img" aria-label="Strategy equity curve"><polyline fill="none" stroke="#059669" strokeWidth="2" points={equity.map((v,i)=>[10+i*580/Math.max(1,equity.length-1),170-(v-min)*160/(max-min||1)].join(',')).join(' ')}/></svg></div>}<button onClick={exportReport} className="border rounded-lg px-4 py-2">Export research JSON</button></>}
 <p className="text-xs text-slate-500">Monte Carlo uses independent resampling of aligned daily portfolio returns, constant target weights and no costs. Backtests use prior-close signals, zero interest and simplified fees; borrowing, slippage, taxes and execution gaps are excluded. Pairs uses an equal-notional log-ratio spread, not a cointegration test. Historical results are not forecasts.</p></section>;
}
