const words = text => [...new Set(String(text).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])];
export function retrieve(query, documents, limit = 4) {
  const terms = words(query).filter(w=>w.length>1);
  if (!terms.length) return [];
  return documents.flatMap(doc => {
    const chunks = String(doc.text).slice(0,60000).split(/\n+/).flatMap(line => line.match(/[\s\S]{1,600}/g)||[]);
    return chunks.map((text,index)=>{
      const tokens=new Set(words(doc.title+' '+text));
      return {id:doc.id+':'+index,title:doc.title,text,score:terms.filter(w=>tokens.has(w)).length/terms.length};
    });
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,Math.max(0,Math.min(10,limit)));
}
export function authorizeProposal(proposal, approved, activeIds) {
  return approved===true && ['followup','quote'].includes(proposal?.action) && activeIds.includes(proposal?.leadId);
}
export function evaluateRetrieval(query,documents,expectedId) {
  const hits=retrieve(query,documents);
  return {hit:hits.some(h=>h.id.startsWith(expectedId+':')),top1:hits[0]?.id.startsWith(expectedId+':')||false};
}
