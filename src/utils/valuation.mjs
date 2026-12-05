export function dcf(a) {
 const keys=['revenue','growth','margin','tax','da','capex','nwc','wacc','terminal','cash','debt','shares'];
 if(keys.some(k=>!Number.isFinite(a[k]))||a.revenue<0||a.shares<=0||a.wacc<=0||a.wacc<=a.terminal||a.growth<=-100||a.terminal<=-100||a.tax<0||a.tax>100||a.da<0||a.capex<0||a.nwc<0||a.cash<0||a.debt<0)throw Error('Check inputs: WACC must exceed terminal growth; shares must be positive.');
 let revenue=a.revenue, pv=0;const rows=[];
 for(let year=1;year<=5;year++){
 const prev=revenue;revenue*=1+a.growth/100;const ebit=revenue*a.margin/100;const nopat=ebit-Math.max(0,ebit)*a.tax/100;const da=revenue*a.da/100,capex=revenue*a.capex/100,nwc=(revenue-prev)*a.nwc/100;const fcf=nopat+da-capex-nwc;const discounted=fcf/(1+a.wacc/100)**year;pv+=discounted;rows.push({year,revenue,ebit,nopat,da,capex,nwc,fcf,discounted});
 }
 const nextRevenue=revenue*(1+a.terminal/100),ebit=nextRevenue*a.margin/100;
 const terminalFcf=ebit-Math.max(0,ebit)*a.tax/100+nextRevenue*(a.da-a.capex)/100-(nextRevenue-revenue)*a.nwc/100;
 const terminalValue=terminalFcf/((a.wacc-a.terminal)/100);const pvTerminal=terminalValue/(1+a.wacc/100)**5;const ev=pv+pvTerminal;const equity=ev+a.cash-a.debt;return {rows,pv,terminalValue,pvTerminal,ev,equity,perShare:equity/a.shares};
}
export function sensitivity(a){return [-2,-1,0,1,2].map(dw=>({wacc:a.wacc+dw,values:[-1,-.5,0,.5,1].map(dg=>{try{return dcf({...a,wacc:a.wacc+dw,terminal:a.terminal+dg}).perShare}catch{return null}})}));}
