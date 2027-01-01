// Pure loan sums. Monthly reducing balance, interest charged on last month's balance.
export const Sums={
 emi:function(p,rate,n){var r=rate/1200;return r?p*r/(1-Math.pow(1+r,-n)):p/n},
 owed:function(p,rate,n,k){var r=rate/1200,e=Sums.emi(p,rate,n);if(k>=n)return 0;return r?p*Math.pow(1+r,k)-e*(Math.pow(1+r,k)-1)/r:p-e*k},
 // plan: {more: extra a month, yearly: one extra EMI every 12th month, lump: paid today, cut: points off the rate}
 run:function(bal,rate,emi,plan){plan=plan||{};var r=(rate-(plan.cut||0))/1200,b=Math.max(0,bal-(plan.lump||0)),m=0,tot=0,rows=[];
  while(b>.005){if(m>=1200||emi+(plan.more||0)<=b*r+.005&&!plan.yearly)return null;var i=b*r,pay=emi+(plan.more||0);m++;if(plan.yearly&&m%12==0)pay+=emi;pay=Math.min(pay,b+i);b=b+i-pay;tot+=i;rows.push([i,pay-i])}
  return{months:m,interest:tot,rows:rows}}
};

// How numbers are written and read: lakh and crore, Indian commas.
export const grp=function(x){return Math.round(x).toLocaleString('en-IN')};
export const words=function(x){x=Math.max(0,x);if(x>=99.95e5)return '₹'+(x/1e7).toFixed(2).replace(/\.?0+$/,'')+' crore';if(x>=99950)return '₹'+(x/1e5).toFixed(1).replace(/\.0$/,'')+' lakh';return '₹'+grp(x>=10000?Math.round(x/100)*100:x)};
export const span=function(m){var y=Math.floor(m/12),q=m%12,a=[];if(y)a.push(y+(y==1?' year':' years'));if(q)a.push(q+(q==1?' month':' months'));return a.join(' ')||'0 months'};
export const num=function(t){t=String(t).toLowerCase();var v=parseFloat(t.replace(/[^\d.]/g,''));if(!isFinite(v))return NaN;return /cr/.test(t)?v*1e7:/la|lk|\dl|\d l/.test(t)?v*1e5:v};
