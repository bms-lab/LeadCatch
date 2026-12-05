const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const sd=a=>Math.sqrt(mean(a.map(v=>(v-mean(a))**2)));
function validate(a){if(!Array.isArray(a)||a.length<3||a.length>10000||a.some(v=>!Number.isFinite(v)||v<=0))throw Error('Provide 3–10000 positive prices in chronological order');}
function rng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function quantile(a,p){return a[Math.floor((a.length-1)*p)];}
export function monteCarlo(series,weights,capital=10000,horizon=252,paths=2000,seed=42){
 if(!Array.isArray(series)||!series.length||series.length>20)throw Error('Provide 1–20 assets');
 series.forEach(validate);
 if(series.some(s=>s.length!==series[0].length)||weights.length!==series.length||weights.some(w=>!Number.isFinite(w)||w<0)||Math.abs(weights.reduce((s,w)=>s+w,0)-1)>1e-6||!Number.isFinite(capital)||capital<=0||!Number.isInteger(horizon)||horizon<1||horizon>1000||!Number.isInteger(paths)||paths<100||paths>10000||horizon*paths>3000000)throw Error('Invalid aligned series, weights or simulation parameters');
 const returns=series[0].slice(1).map((_,i)=>series.reduce((s,p,j)=>s+weights[j]*(p[i+1]/p[i]-1),0));
 const random=rng(seed),ends=[];
 for(let p=0;p<paths;p++){let value=capital;for(let t=0;t<horizon;t++)value*=1+returns[Math.floor(random()*returns.length)];ends.push(value);}
 ends.sort((a,b)=>a-b);const q=quantile(ends,.05),tail=ends.filter(v=>v<=q);
 return {median:quantile(ends,.5),p05:q,p95:quantile(ends,.95),var95:capital-q,expectedShortfall95:capital-mean(tail),lossProbability:ends.filter(v=>v<capital).length/paths,paths,horizon,seed};
}
function metrics(equity,returns,trades){let peak=equity[0],drawdown=0;for(const v of equity){peak=Math.max(peak,v);drawdown=Math.max(drawdown,1-v/peak);}const vol=sd(returns);return {totalReturn:equity.at(-1)/equity[0]-1,maxDrawdown:drawdown,sharpe:vol?mean(returns)/vol*Math.sqrt(252):null,trades,equity};}
function checkFee(fee){if(!Number.isFinite(fee)||fee<0||fee>0.05)throw Error('Fee must be 0–5% per unit turnover');}
export function crossover(prices,fast=20,slow=50,fee=.001){
 validate(prices);checkFee(fee);if(!Number.isInteger(fast)||!Number.isInteger(slow)||fast<1||slow<=fast||slow>=prices.length-1)throw Error('Require 1 ≤ fast < slow < number of prices minus one');
 let position=0,next=0,value=1,trades=0;const equity=[1],returns=[];
 for(let t=1;t<prices.length;t++){const turnover=Math.abs(next-position);if(turnover)trades++;position=next;const r=(1-fee*turnover)*(1+position*(prices[t]/prices[t-1]-1))-1;value*=1+r;equity.push(value);returns.push(r);if(t>=slow-1)next=mean(prices.slice(t-fast+1,t+1))>mean(prices.slice(t-slow+1,t+1))?1:0;}
 return {...metrics(equity,returns,trades),buyHold:prices.at(-1)/prices[0]-1};
}
export function pairs(a,b,window=20,entry=2,exit=.5,fee=.001){
 validate(a);validate(b);checkFee(fee);if(a.length!==b.length||!Number.isInteger(window)||window<3||window>=a.length-1||!Number.isFinite(entry)||!Number.isFinite(exit)||entry<=exit||exit<0)throw Error('Invalid aligned prices or thresholds');
 const spread=a.map((v,i)=>Math.log(v/b[i]));let pos=0,next=0,value=1,trades=0;const equity=[1],returns=[];let z=0;
 for(let t=1;t<a.length;t++){const turnover=Math.abs(next-pos);if(turnover)trades++;pos=next;const r=(1-fee*turnover)*(1+pos*.5*(a[t]/a[t-1]-b[t]/b[t-1]))-1;value*=Math.max(0,1+r);equity.push(value);returns.push(r);if(t>=window-1){const sample=spread.slice(t-window+1,t+1),sigma=sd(sample);z=sigma?(spread[t]-mean(sample))/sigma:0;if(Math.abs(z)<=exit)next=0;else if(z>=entry)next=-1;else if(z<=-entry)next=1;}if(value===0)break;}
 return {...metrics(equity,returns,trades),lastZ:z};
}
