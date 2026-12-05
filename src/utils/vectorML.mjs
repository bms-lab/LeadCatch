// Local feature-hashing vector index; no remote model or customer-data transfer.
export function embed(text, size=256) {
 const v=new Float64Array(size);
 const tokens=String(text).normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];
 for(const token of tokens){let h=2166136261;for(const c of token){h=Math.imul(h^c.codePointAt(0),16777619);}v[(h>>>0)%size]+=1;}
 const norm=Math.hypot(...v);return Array.from(v,x=>norm?x/norm:0);
}
export function cosine(a,b){return a.reduce((s,x,i)=>s+x*(b[i]||0),0);}
export function vectorSearch(query,docs,limit=5){
 if(!String(query).trim())return [];
 const q=embed(query);return docs.map(d=>({...d,score:cosine(q,embed(d.title+' '+d.text))})).filter(d=>d.score>0).sort((a,b)=>b.score-a.score).slice(0,limit);
}
// Experimental supervised logistic regression. Train only on explicitly approved, anonymized numeric features.
export function trainLogistic(rows,iterations=200,rate=.05){
 if(!Array.isArray(rows)||rows.length<2||rows.length>10000||!rows.some(r=>r.y===0)||!rows.some(r=>r.y===1))throw Error('Both outcome classes required');
 const n=rows[0].x.length;if(n<1||n>32||rows.some(r=>!Array.isArray(r.x)||r.x.length!==n||r.x.some(x=>!Number.isFinite(x)||Math.abs(x)>1)||![0,1].includes(r.y)))throw Error('Invalid normalized training data');
 const w=Array(n+1).fill(0);for(let i=0;i<Math.min(1000,Math.max(1,iterations));i++){const g=Array(n+1).fill(0);for(const r of rows){const p=1/(1+Math.exp(-(w[0]+r.x.reduce((s,x,j)=>s+x*w[j+1],0))));const e=p-r.y;g[0]+=e;r.x.forEach((x,j)=>g[j+1]+=e*x);}w.forEach((_,j)=>w[j]-=rate*g[j]/rows.length);}
 return {weights:w,version:'local-logistic-v1',trainingCount:rows.length};
}
export function predict(model,x){if(x.length!==model.weights.length-1||x.some(v=>!Number.isFinite(v)))throw Error('Invalid features');return 1/(1+Math.exp(-(model.weights[0]+x.reduce((s,v,i)=>s+v*model.weights[i+1],0))));}
