import { Sums, grp, words, span, num } from './sums.js';
(function(){var $=function(i){return document.getElementById(i)},KEY='ct-loan',DEF={p:3500000,n:20,k:5,r:8,e:0,o:0,v1:0,v3:0,v4:.5},S,pct=0,whole=false;
var clamp=function(v,a,b){return Math.min(b,Math.max(a,v))},LIM={p:[10000,5e8],n:[.5,40],k:[0,40],r:[.5,40],e:[0,5e7],o:[0,5e8]};
function load(){S=Object.assign({},DEF);try{var j=JSON.parse(localStorage.getItem(KEY)||'{}');for(var a in DEF)if(typeof j[a]=='number'&&isFinite(j[a]))S[a]=j[a]}catch(e){}}
function keep(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function fill(id){var i=$(id);if(document.activeElement!=i)i.value=id=='p'||id=='e'||id=='o'?(S[id]?grp(S[id]):''):String(+S[id].toFixed(2))}
function track(r){r.style.setProperty('--p',((r.value-r.min)/(r.max-r.min||1)*100)+'%')}
function dots(el,x){if(!el.children.length)for(var j=0;j<100;j++)el.appendChild(document.createElement('i'));[].forEach.call(el.children,function(c,j){c.className=j<x?'on':''})}
function setup(){var kmax=Math.max(0,S.n-.5);S.k=clamp(S.k,0,kmax);$('k-r').max=kmax;['p','n','k','r'].forEach(function(i){fill(i);$(i+'-r').value=S[i];track($(i+'-r'))});fill('e');fill('o');
 var N=Math.round(S.n*12),K=Math.round(S.k*12),est=Sums.emi(S.p,S.r,N),emi=S.e||est,bal=S.o||Sums.owed(S.p,S.r,N,K);return{N:N,K:K,emi:emi,bal:bal,exact:!!(S.e||S.o)}}
var FACTS=[],base,L,sel=null,years=[];
function draw(){L=setup();$('p-s').textContent=words(S.p);$('e-s').textContent=S.e?words(S.e):'about '+words(L.emi);$('o-s').textContent=S.o?words(S.o):'about '+words(L.bal);
 $('e').placeholder=grp(L.emi);$('o').placeholder=grp(L.bal);
 var paid=L.emi*L.K,off=S.p-L.bal,int=paid-off,w='';base=Sums.run(L.bal,S.r,L.emi);
 if(L.bal>S.p)w='What you still owe is more than what you borrowed. Please check those two numbers.';
 else if(!base)w='At this rate, an EMI of '+words(L.emi)+' doesn’t cover the interest on '+words(L.bal)+'. The loan would never end. Please check the numbers, and if they’re right, call your bank.';
 else if(L.K&&(int<0))w='These numbers don’t add up. '+span(L.K)+' of this EMI comes to less than the amount that came off the loan. You may have paid some extra, or the EMI may have changed.';
 $('warn').hidden=!w;$('warn').textContent=w;['so','facts','chart'].forEach(function(i){$(i).hidden=!!w});$('do').hidden=!!w;if(w){$('save').classList.remove('on');return}
 whole=!L.K;var I=whole?base.interest:int,T=whole?base.interest+L.bal:paid;pct=Math.round(I/T*100);
 $('head').innerHTML=(whole?'Out of every ₹100 you’ll pay, ':'Out of every ₹100 you’ve paid so far, ')+'<b>₹'+pct+' '+(whole?'is':'went to')+' interest.</b>';dots($('dots'),pct);
 var F=whole?[['EMI',words(L.emi)],['You’ll pay in all',words(T)]]:[['Interest paid so far',words(int)],['Came off the loan',words(off)]];F.push(['You still owe',words(L.bal)],['Interest still to come',words(base.interest)]);if(!whole)F.push(['EMI',words(L.emi)]);F.push(['Time left',span(base.months)]);FACTS=F;
 $('facts').innerHTML=F.map(function(f){return '<div><dt>'+f[0]+'</dt><dd>'+f[1]+'</dd></div>'}).join('');
 var rows=L.exact?base.rows:Sums.run(S.p,S.r,Sums.emi(S.p,S.r,L.N)).rows;years=[];rows.forEach(function(x,i){var y=Math.floor(i/12);years[y]=years[y]||[0,0];years[y][0]+=x[0];years[y][1]+=x[1]});
 var top=Math.max.apply(0,years.map(function(y){return y[0]+y[1]}));
 $('plot').innerHTML=years.map(function(y){return '<div class="y"><u style="height:'+y[1]/top*100+'%"></u><u class="i" style="height:'+y[0]/top*100+'%"></u></div>'}).join('')+(L.exact||!L.K?'':'<div class="now'+(L.K/12/years.length>.7?' r':'')+'" style="left:'+(L.K/12/years.length*100)+'%"><span>You are here</span></div>');
 $('ax1').textContent=L.exact?'Next 12 months':'Year 1';$('ax2').textContent='Year '+years.length;$('plot').setAttribute('aria-valuemax',years.length);sel=null;read();moves()}
function read(){var t,P=$('plot');if(sel==null){var x=years.findIndex(function(y){return y[1]>y[0]});t=x<1?(x<0?'':'More of each year’s money already goes to the loan than to interest.'):(L.exact?'From today, it’s ':'It’s ')+'year '+(x+1)+' before more of your money goes to the loan than to interest.';t+=' Slide across to see each year.'}else t=(L.exact?'Year '+(sel+1)+' from today: ':'Year '+(sel+1)+': ')+words(years[sel][0])+' interest, '+words(years[sel][1])+' off the loan.';
 $('read').textContent=t.trim();P.setAttribute('aria-valuenow',(sel||0)+1);P.setAttribute('aria-valuetext',t.trim());[].forEach.call(P.querySelectorAll('.y'),function(c,i){c.classList.toggle('sel',i===sel)})}
function pick(e){var b=$('plot').getBoundingClientRect();sel=clamp(Math.floor((e.clientX-b.left)/b.width*years.length),0,years.length-1);read()}
$('plot').addEventListener('pointermove',pick);$('plot').addEventListener('pointerdown',pick);
$('plot').addEventListener('keydown',function(e){var d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!d)return;e.preventDefault();sel=clamp((sel==null?-1:sel)+d,0,years.length-1);read()});
function moves(){var a=$('v1'),c=$('v3'),d=$('v4');a.max=Math.max(1000,Math.round(L.emi/500)*500);c.max=Math.max(20000,Math.floor(L.bal*.5/10000)*10000);d.max=Math.max(.05,Math.min(2,S.r-.5)).toFixed(2);
 a.value=S.v1||Math.max(500,Math.round(L.emi*.1/500)*500);c.value=S.v3||clamp(1e5,1e4,c.max);d.value=S.v4;[a,c,d].forEach(track);
 var V={more:+a.value,lump:Math.min(+c.value,L.bal),cut:+d.value};$('t1').textContent=words(V.more);$('t3').textContent=words(V.lump);$('t4').textContent=V.cut.toFixed(2).replace(/0$/,'')+' points';
 a.setAttribute('aria-valuetext',words(V.more));c.setAttribute('aria-valuetext',words(V.lump));
 [['s1',{more:V.more}],['s2',{yearly:1}],['s3',{lump:V.lump}],['s4',{cut:V.cut}]].forEach(function(m){var x=Sums.run(L.bal,S.r,L.emi,m[1]);$(m[0]).innerHTML='<b>'+words(base.interest-x.interest)+'</b><span>less interest</span>'});
 var P={};if($('c1').checked)P.more=V.more;if($('c2').checked)P.yearly=1;if($('c3').checked)P.lump=V.lump;if($('c4').checked)P.cut=V.cut;var any=Object.keys(P).length,x=Sums.run(L.bal,S.r,L.emi,P),sv=base.interest-x.interest,mo=base.months-x.months;
 $('resh').innerHTML=any?(x.months?'You’d pay <b>'+words(sv)+' less interest</b>'+(mo?' and finish '+span(mo)+' sooner.':'.'):'That clears the loan today.'):'Tick something above to see what changes.';
 $('a1').textContent=words(base.interest)+', '+span(base.months);$('a2').textContent=words(x.interest)+', '+span(x.months);$('b1').style.width='100%';$('b2').style.width=(base.interest?x.interest/base.interest*100:0)+'%';
 $('sv1').textContent=any?(mo?'Done '+span(mo)+' sooner':'With your ticks'):'Tick one to see';$('sv2').textContent=any?words(sv)+' less':'';links()}
['p','n','k','r','e','o'].forEach(function(id){var i=$(id);i.addEventListener('input',function(){var v=num(i.value);if(!isFinite(v)){if(id=='e'||id=='o'){S[id]=0;keep();draw()}return}if(v<LIM[id][0]||v>LIM[id][1])return;S[id]=v;S.v1=S.v3=0;keep();draw()});i.addEventListener('blur',function(){fill(id)});i.addEventListener('keydown',function(e){if(e.key=='Enter')i.blur()});
 var r=$(id+'-r');if(r)r.addEventListener('input',function(){S[id]=+r.value;if(id!='r')S.v1=S.v3=0;keep();draw()})});
['v1','v3','v4'].forEach(function(id){$(id).addEventListener('input',function(){S[id]=+$(id).value;$('c'+id[1]).checked=true;keep();moves()})});
['c1','c2','c3','c4'].forEach(function(id){$(id).addEventListener('change',moves)});
$('clear').addEventListener('click',function(){try{localStorage.removeItem(KEY)}catch(e){}S=Object.assign({},DEF);['c1','c2','c3','c4'].forEach(function(i){$(i).checked=false});$('c1').checked=true;$('ex').open=false;draw()});
// views: the app, and its printable report at #report
function view(){var r=location.hash=='#report'&&!!base;$('app').hidden=r;$('rep').hidden=!r;$('help').hidden=r;document.title=r?'My loan check':TITLE;$('save').classList.remove('on');if(r||view.was){scrollTo(0,0);$(r?'reph':'apph').focus({preventScroll:true})}view.was=r}
var TITLE=document.title;addEventListener('hashchange',view);
if('IntersectionObserver' in window){var mv=document.querySelector('.moves'),rs=$('res'),on={},bo=new IntersectionObserver(function(es){es.forEach(function(e){on[e.target.id||'mv']=e.isIntersecting});$('save').classList.toggle('on',!!on.mv&&!on.res)},{threshold:.15});bo.observe(mv);bo.observe(rs)}
// report
var bank=['Will you keep my EMI the same and cut the years if I pay extra?','What do you charge if I pay some of it early?','Has my loan been made longer since I took it?','Can I have my latest statement, with the principal and interest paid till date?'];
function report(){if(!base)return null;var pl=[];if($('c1').checked)pl.push('Pay '+$('t1').textContent+' more every month');if($('c2').checked)pl.push('Pay one extra EMI every year');if($('c3').checked)pl.push('Pay '+$('t3').textContent+' once, now');if($('c4').checked)pl.push('Get the rate down by '+$('t4').textContent);
 return{date:new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),loan:words(S.p)+' over '+span(L.N)+', at '+(+S.r.toFixed(2))+'% a year. '+(L.K?'Paying for '+span(L.K)+' so far.':'Not started paying yet.'),head:$('head').textContent,facts:FACTS,plan:pl,res:pl.length?$('resh').textContent:''}}
function plain(b){var R=report(),s=function(t){return b?'*'+t+'*':t};return s('My loan check')+', '+R.date+'\n'+R.loan+'\n\n'+s(R.head)+'\n\n'+R.facts.map(function(f){return f[0]+': '+f[1]}).join('\n')+(R.plan.length?'\n\n'+s('What I could do')+'\n'+R.plan.map(function(x){return '- '+x}).join('\n')+'\n'+R.res:'')+'\n\n'+s('What to ask the bank')+'\n'+bank.map(function(x,i){return i+1+'. '+x}).join('\n')+'\n\nWorked out at russel.in. An estimate, not financial advice.'}
function links(){if(!base)return;var m='mailto:?subject='+encodeURIComponent('My loan check')+'&body='+encodeURIComponent(plain().replace(/\n/g,'\r\n')),w='https://wa.me/?text='+encodeURIComponent(plain(1));document.querySelectorAll('[data-send]').forEach(function(a){a.href=a.dataset.send=='wa'?w:m});help();paper()}
function paper(){var R=report(),li=function(x){var l=document.createElement('li');l.textContent=x;return l};$('rd').textContent=R.date;$('ri').textContent=R.loan;$('rh').innerHTML=$('head').innerHTML;dots($('rdots'),pct);$('rf').innerHTML=$('facts').innerHTML;var q=$('rp');q.textContent='';if(R.plan.length){var u=document.createElement('ul');R.plan.forEach(function(x){u.append(li(x))});var b=document.createElement('p');b.className='ct-title res1';b.textContent=R.res;q.append(u,b)}else q.textContent='Nothing ticked yet. Go back and tick what you could do.';$('rq').replaceChildren.apply($('rq'),bank.map(li))}
$('prn').addEventListener('click',function(){var ok=0,f=function(){ok=1};addEventListener('beforeprint',f,{once:true});$('prn-n').textContent='';try{print()}catch(e){}setTimeout(function(){if(!ok)$('prn-n').textContent='This browser can’t print from here. Email or WhatsApp it instead.'},700)});
var ask=$('ask-me');function help(){ask.href=ask.dataset.wa+'?text='+encodeURIComponent('Hi Russel, I have a question about Loan check.'+($('inc').checked&&base?'\n\n'+plain(1):''))}
$('inc').addEventListener('change',help);
// picture, percentages only
var pc=$('pic');pc.addEventListener('click',function(e){if(e.target==pc||e.target.closest('[data-close]'))pc.close()});
var blob;$('mk').addEventListener('click',function(){document.fonts.ready.then(function(){var c=document.createElement('canvas');c.width=c.height=1080;var g=c.getContext('2d');g.fillStyle='#0f1219';g.fillRect(0,0,1080,1080);
 for(var j=0;j<100;j++){g.beginPath();g.arc(109+(j%20)*45.4,640+Math.floor(j/20)*45.4,17,0,7);g.fillStyle=j<pct?'#e39a7e':'#94585a';g.fill()}
 g.fillStyle='#fff1dc';g.font='600 78px Inter, sans-serif';try{g.letterSpacing='-3px'}catch(e){}(whole?['Out of every ₹100','I’ll pay on my loan,']:['Out of every ₹100','I’ve paid on my loan,']).forEach(function(t,i){g.fillText(t,90,200+i*92)});g.fillStyle='#e39a7e';g.fillText('₹'+pct+(whole?' is interest.':' went to interest.'),90,384);
 g.fillStyle='#c9b3a5';g.font='400 40px Inter, sans-serif';try{g.letterSpacing='-1px'}catch(e){}g.fillText('What about yours?',90,500);g.fillStyle='#fff1dc';g.font='600 40px Inter, sans-serif';g.fillText('russel.in',90,985);
 var u=c.toDataURL('image/png');$('im').src=u;$('im').alt='Out of every ₹100, ₹'+pct+' is interest.';$('pn').textContent='';c.toBlob(function(b){blob=b;var f=b&&new File([b],'loan-check.png',{type:'image/png'});$('shr').hidden=!(navigator.canShare&&navigator.canShare({files:[f]}))});pc.showModal()})});
$('shr').addEventListener('click',function(){navigator.share({files:[new File([blob],'loan-check.png',{type:'image/png'})]}).catch(function(e){if(e.name!='AbortError')$('pn').textContent='Sharing is blocked here. Press and hold the picture to save it.'})});
load();$('c1').checked=true;draw();view()})();
