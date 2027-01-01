import { grp, words, span, num, Sums } from './sums.js?v=3aac270777d9';
import { LIM, stand, change, report, plain, points, note, toLink, fromLink, about, page } from './report.js?v=3aac270777d9';
import { email } from '../send.js?v=3aac270777d9';
import { drawer } from '../casper.js?v=3aac270777d9';
(function(){var $=function(i){return document.getElementById(i)},KEY='ct-loan',DEF={p:3500000,n:20,k:5,r:8,e:0,o:0,v1:0,v3:0,v4:.5},S,pct=0,whole=false;
var clamp=function(v,a,b){return Math.min(b,Math.max(a,v))};
function load(){S=Object.assign({},DEF);try{var j=JSON.parse(localStorage.getItem(KEY)||'{}');for(var a in DEF)if(typeof j[a]=='number'&&isFinite(j[a]))S[a]=j[a]}catch(e){}}
function keep(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function fill(id){var i=$(id);if(document.activeElement!=i)i.value=id=='p'||id=='e'||id=='o'?(S[id]?grp(S[id]):''):String(+S[id].toFixed(2))}
function track(r){r.style.setProperty('--p',((r.value-r.min)/(r.max-r.min||1)*100)+'%')}
function dots(el,x){if(!el.children.length)for(var j=0;j<100;j++){var d=el.appendChild(document.createElement('i'));d.style.transitionDelay=j*5+'ms'}el.offsetWidth;[].forEach.call(el.children,function(c,j){c.className=j<x?'on':''})}
function setup(){var kmax=Math.max(0,S.n-.5);S.k=clamp(S.k,0,kmax);$('k-r').max=kmax;['p','n','k','r'].forEach(function(i){fill(i);$(i+'-r').value=S[i];track($(i+'-r'))});fill('e');fill('o');
 return stand(S)}
var base,L,P={},sel=null,years=[];
function draw(){L=setup();$('p-s').textContent=words(S.p);$('e-s').textContent=S.e?words(S.e):'about '+words(L.emi);$('o-s').textContent=S.o?words(S.o):'about '+words(L.bal);
 $('e').placeholder=grp(L.emi);$('o').placeholder=grp(L.bal);
 base=L.warn?null:L.base;$('warn').hidden=!L.warn;$('warn').textContent=L.warn;['so','facts','chart'].forEach(function(i){$(i).hidden=!!L.warn});$('do').hidden=!!L.warn;if(L.warn){$('save').classList.remove('on');return}
 whole=L.whole;pct=L.pct;$('head').innerHTML=L.head;dots($('dots'),pct);
 $('facts').innerHTML=L.facts.map(function(f){return '<div><dt>'+f[0]+'</dt><dd>'+f[1]+'</dd></div>'}).join('');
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
 var V={more:+a.value,lump:Math.min(+c.value,L.bal),cut:+d.value};$('t1').textContent=words(V.more);$('t3').textContent=words(V.lump);$('t4').textContent=points(V.cut);
 a.setAttribute('aria-valuetext',words(V.more));c.setAttribute('aria-valuetext',words(V.lump));
 [['s1',{more:V.more}],['s2',{yearly:1}],['s3',{lump:V.lump}],['s4',{cut:V.cut}]].forEach(function(m){$(m[0]).innerHTML='<b>'+words(change(S,L,m[1]).saved)+'</b><span>less interest</span>'});
 P={};if($('c1').checked)P.more=V.more;if($('c2').checked)P.yearly=1;if($('c3').checked)P.lump=V.lump;if($('c4').checked)P.cut=V.cut;var any=Object.keys(P).length,c=change(S,L,P),x=c.x,sv=c.saved,mo=c.sooner;
 $('resh').innerHTML=c.says||'Tick something above to see what changes.';
 $('a1').textContent=words(base.interest)+', '+span(base.months);$('a2').textContent=words(x.interest)+', '+span(x.months);$('b1').style.width='100%';$('b2').style.width=(base.interest?x.interest/base.interest*100:0)+'%';
 $('sv1').textContent=any?(mo?'Done '+span(mo)+' sooner':'With your ticks'):'Tick one to see';$('sv2').textContent=any?words(sv)+' less':'';links()}
['p','n','k','r','e','o'].forEach(function(id){var i=$(id);i.addEventListener('input',function(){var v=num(i.value);if(!isFinite(v)){if(id=='e'||id=='o'){S[id]=0;keep();draw()}return}if(v<LIM[id][0]||v>LIM[id][1])return;S[id]=v;S.v1=S.v3=0;keep();draw()});i.addEventListener('blur',function(){fill(id)});i.addEventListener('keydown',function(e){if(e.key=='Enter')i.blur()});
 var r=$(id+'-r');if(r)r.addEventListener('input',function(){S[id]=+r.value;if(id!='r')S.v1=S.v3=0;keep();draw()})});
['v1','v3','v4'].forEach(function(id){$(id).addEventListener('input',function(){S[id]=+$(id).value;$('c'+id[1]).checked=true;keep();moves()})});
['c1','c2','c3','c4'].forEach(function(id){$(id).addEventListener('change',moves)});
$('clear').addEventListener('click',function(){try{localStorage.removeItem(KEY)}catch(e){}S=Object.assign({},DEF);['c1','c2','c3','c4'].forEach(function(i){$(i).checked=false});$('c1').checked=true;$('ex').open=false;$('came').hidden=true;draw()});
if('IntersectionObserver' in window){var mv=document.querySelector('.moves'),rs=$('res'),on={},bo=new IntersectionObserver(function(es){es.forEach(function(e){on[e.target.id||'mv']=e.isIntersecting});$('save').classList.toggle('on',!!on.mv&&!on.res)},{threshold:.15});bo.observe(mv);bo.observe(rs)}
// report
var now=function(){return report(S,P)};
function links(){if(!base)return;var m='mailto:?subject='+encodeURIComponent('My loan check')+'&body='+encodeURIComponent(plain(now()).replace(/\n/g,'\r\n'));document.querySelectorAll('[data-send=mail]').forEach(function(a){a.href=m});help();paper()}
// take it with you: the page, and the message that goes with it. A phone can hand WhatsApp the PDF itself. A laptop can't, so there the message has a link that opens this report.
var sheet=$('sheet'),seen=false,wait,kit,doc=null,phone=false,HOME=location.origin+'/loan/';
var start=function(){return kit?Promise.resolve(kit):import('../paper.js?v=3aac270777d9').then(function(k){return k.ready().then(function(){return kit=k})})};
function make(){var R=now();return kit.file('my-loan-check.pdf',about(R),function(p){page(p,R)})}
function paper(){doc=null;say();if(!seen)return;clearTimeout(wait);wait=setTimeout(function(){start().then(function(k){if(!base)return;var R=now();doc=make();phone=k.canShare(doc);say();return k.preview(sheet,about(R),function(p){page(p,R)})}).catch(function(){})},150)}
function msg(){return note(now(),HOME+'?from=whatsapp'+(phone?'':toLink(S,P)),phone)}
function say(){if(!base)return;document.querySelector('#keep [data-send=wa]').href='https://wa.me/?text='+encodeURIComponent(msg());
 $('wa-how').textContent=phone?'Pick WhatsApp in the menu that opens. The PDF goes with the message.':'WhatsApp doesn’t let a website attach a file here. So the message has a link that opens this report, or you can attach the PDF yourself.'}
document.querySelector('#keep [data-send=wa]').addEventListener('click',function(e){if(!doc||!phone)return;e.preventDefault();var to=this.href;kit.share({files:[doc],text:msg()}).then(function(r){if(!r)location.href=to})});
if('IntersectionObserver' in window)new IntersectionObserver(function(es,o){if(es.some(function(e){return e.isIntersecting})){o.disconnect();seen=true;paper()}},{rootMargin:'800px'}).observe($('keep'));else seen=true;
$('pdf').addEventListener('click',function(){var n=$('pdf-n');n.textContent='';var go=function(){var f=doc||make();if(!kit.canShare(f)){kit.download(f);n.textContent='Saved. Look in your downloads.';return}return kit.share({files:[f]}).then(function(r){if(!r){kit.download(f);n.textContent='Saved. Look in your downloads.'}})};(kit?Promise.resolve().then(go):start().then(go)).catch(function(){n.textContent='The PDF didn’t work in this browser. You can share it via WhatsApp instead.'})});
// a link to keep or pass on. It's only made when asked for: an address that changed with every move would leave the numbers in the browser's history and in reach of the visit counter.
$('copy').addEventListener('click',function(){var n=$('copy-n'),l=HOME+'?from=link'+toLink(S,P),ok=function(){n.textContent='Copied. It opens this page with your numbers and ticks, and anyone who has it can see them.'};(navigator.clipboard?navigator.clipboard.writeText(l):Promise.reject()).then(ok,function(){var i=$('copy-l');i.hidden=false;i.value=l;i.focus();i.select();n.textContent='Copy the link above. Anyone who has it can see your numbers.'})});
// the tooltip: it shows on hover and focus (style.css), on a tap, and goes with Escape or a tap elsewhere
document.querySelectorAll('.tip').forEach(function(t){var b=t.querySelector('button'),set=function(on){t.classList.toggle('on',on);if(on)t.classList.remove('off')};
 b.addEventListener('click',function(){set(!t.classList.contains('on'))});addEventListener('click',function(e){if(!t.contains(e.target))set(false)});addEventListener('keydown',function(e){if(e.key==='Escape'){set(false);t.classList.add('off')}});t.addEventListener('pointerenter',function(){t.classList.remove('off')});b.addEventListener('focus',function(){t.classList.remove('off')})});
var ask=$('ask-me');function help(){ask.href=ask.dataset.wa+'?text='+encodeURIComponent('Hi Russel, I have a question about Loan check.'+($('inc').checked&&base?'\n\n'+plain(now(),1):''))}
$('inc').addEventListener('change',help);
// picture, percentages only
var pc=$('pic');pc.addEventListener('click',function(e){if(e.target.closest('[data-close]'))pc.close()});drawer(pc,pc.querySelector('.grip'),function(){pc.close()});
var blob;$('mk').addEventListener('click',function(){document.fonts.ready.then(function(){var c=document.createElement('canvas');c.width=c.height=1080;var g=c.getContext('2d');g.fillStyle='#0f1219';g.fillRect(0,0,1080,1080);
 for(var j=0;j<100;j++){g.beginPath();g.arc(109+(j%20)*45.4,640+Math.floor(j/20)*45.4,17,0,7);g.fillStyle=j<pct?'#e39a7e':'#94585a';g.fill()}
 g.fillStyle='#fff1dc';g.font='600 78px Inter, sans-serif';try{g.letterSpacing='-3px'}catch(e){}(whole?['Out of every ₹100','I’ll pay on my loan,']:['Out of every ₹100','I’ve paid on my loan,']).forEach(function(t,i){g.fillText(t,90,200+i*92)});g.fillStyle='#e39a7e';g.fillText('₹'+pct+(whole?' is interest.':' went to interest.'),90,384);
 g.fillStyle='#c9b3a5';g.font='400 40px Inter, sans-serif';try{g.letterSpacing='-1px'}catch(e){}g.fillText('What about yours?',90,500);g.fillStyle='#fff1dc';g.font='600 40px Inter, sans-serif';g.fillText('russel.in',90,985);
 var u=c.toDataURL('image/png');$('im').src=u;$('im').alt='Out of every ₹100, ₹'+pct+' is interest.';$('pn').textContent='';c.toBlob(function(b){blob=b;var f=b&&new File([b],'loan-check.png',{type:'image/png'});$('shr').hidden=!(navigator.canShare&&navigator.canShare({files:[f]}))});pc.showModal()})});
$('shr').addEventListener('click',function(){navigator.share({files:[new File([blob],'loan-check.png',{type:'image/png'})]}).catch(function(e){if(e.name!='AbortError')$('pn').textContent='Sharing is blocked here. Press and hold the picture to save it.'})});
// email: the page sends only the numbers, and the server writes the report from them
email({app:'loan',data:function(){return Object.assign({p:S.p,n:S.n,k:S.k,r:S.r,e:S.e,o:S.o},P)},on:function(){document.querySelectorAll('[data-how]').forEach(function(n){n.textContent='The PDF is made on your device, and you choose who gets it. For email, you type an address and I send it there once.'})}});
load();$('c1').checked=true;
// A shared link brings its own numbers. They aren't saved over the ones on this device unless something is changed.
var got=fromLink(location.hash);if(got){Object.assign(S,got.S,{v1:got.V.more,v3:got.V.lump,v4:got.V.cut||.5});[['c1','more'],['c2','yearly'],['c3','lump'],['c4','cut']].forEach(function(m){$(m[0]).checked=!!got.V[m[1]]});$('came').hidden=false;history.replaceState(null,'',location.pathname+location.search)}
draw()})();
