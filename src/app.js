(function(){
var d=document,root=d.documentElement,L=window.LML||{},T=L.t||{},M=L.m||[];
function ev(n,p){try{window.ievt&&ievt(n,p||{})}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var tb=d.querySelector('.theme');if(tb)tb.addEventListener('click',function(){var cur=root.dataset.theme||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');var n=cur==='dark'?'light':'dark';root.dataset.theme=n;try{localStorage.setItem('lml-theme',n)}catch(e){}});
d.addEventListener('click',function(e){
 var b=e.target.closest('.copy');if(b){e.preventDefault();e.stopPropagation();var txt=b.getAttribute('data-copy');var o=b.textContent,done=function(){b.textContent=(L.copied||T.copied||'✓');setTimeout(function(){b.textContent=o},1400)};if(navigator.clipboard)navigator.clipboard.writeText(txt).then(done,done);else done();ev('copy_command',{cmd:txt.split(' ')[0]});return}
 var os=e.target.closest('.os button');if(os){var box=os.closest('.detail');[].forEach.call(box.querySelectorAll('.os button'),function(x){x.setAttribute('aria-selected',x===os)});[].forEach.call(box.querySelectorAll('.os-pane'),function(p){p.hidden=p.dataset.os!==os.dataset.os});return}
});
var rtf=null;try{rtf=new Intl.RelativeTimeFormat(L.code||T.code||root.lang,{numeric:'auto'})}catch(e){}
function rel(){[].forEach.call(d.querySelectorAll('time.rel'),function(el){if(!rtf)return;var s=(Date.now()-new Date(el.getAttribute('datetime')))/1e3;var v,u;if(s<3600){v=-Math.max(0,Math.round(s/60));u='minute'}else if(s<86400){v=-Math.round(s/3600);u='hour'}else{v=-Math.round(s/86400);u='day'}el.textContent=rtf.format(v,u)})}
rel();setInterval(rel,30000);
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px'});[].forEach.call(d.querySelectorAll('.reveal'),function(x){io.observe(x)})}else[].forEach.call(d.querySelectorAll('.reveal'),function(x){x.classList.add('in')});
if(!M.length)return;
var nf=new Intl.NumberFormat(T.code,{maximumFractionDigits:1}),cf=new Intl.NumberFormat(T.code,{notation:'compact',maximumFractionDigits:1});
var BY={};M.forEach(function(m){BY[m.s]=m});
/* ---------- will it run ---------- */
var PRE={phone:[6,8,12,16],laptop:[8,16,32],mac:[8,16,24,36,64]};
var st={kind:'laptop',ram:16,auto:true,uc:'all',rank:'score'};
var dm=navigator.deviceMemory,mob=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent),mac=/Macintosh/.test(navigator.userAgent);
var detectEl=d.getElementById('detect'),gpu=false;
function setDetect(){var s=dm?T.detected.replace('{n}',dm):T.noDetect;detectEl.textContent=s+' · '+(gpu?T.webgpuY:T.webgpuN)}
if(st.auto){st.kind=mob?'phone':mac?'mac':'laptop';st.ram=dm?Math.max(dm,mob?8:dm):(mob?8:16)}
function budget(){var r=st.ram;return st.kind==='phone'?r*.5:st.kind==='mac'?r*.7:Math.max(1,r-3)}
function fitOf(m){var b=budget();return m.e<=b*.8?'fits':m.e<=b?'tight':'no'}
var ram=d.getElementById('ram'),ramv=d.getElementById('ramv');
function drawPresets(){var k=st.kind;d.getElementById('presets').innerHTML=(PRE[k]||[]).map(function(g){return '<button type="button" data-g="'+g+'" aria-pressed="'+(g===st.ram)+'">'+g+' GB</button>'}).join('')}
d.getElementById('devkind').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var k=b.dataset.k;st.auto=k==='auto';if(st.auto){st.kind=mob?'phone':mac?'mac':'laptop';st.ram=dm?dm:(mob?8:16)}else{st.kind=k;if(PRE[k].indexOf(st.ram)<0)st.ram=PRE[k][1]}[].forEach.call(this.children,function(x){x.setAttribute('aria-pressed',x===b)});ev('wir_device',{kind:k});all()});
d.getElementById('presets').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;st.ram=+b.dataset.g;all()});
ram.addEventListener('input',function(){st.ram=+ram.value;all()});
/* ---------- cards ---------- */
function benchTxt(m){return m.b?nf.format(m.b.avg):'—'}
function heatT(m){return Math.max(0,Math.min(1,m.p/9.5)).toFixed(3)}
function card(m,size){var f=fitOf(m),b=budget(),on=cmp.indexOf(m.s)>-1;
 return '<article class="card mc '+(size||'')+' f-'+f+'" data-s="'+esc(m.s)+'" style="--t:'+heatT(m)+'">'+
 '<div class="mc-top">'+(m.av?'<img class="mc-av" src="'+esc(m.av)+'" alt="" width="36" height="36" loading="lazy" referrerpolicy="no-referrer">':'<span class="mc-av av0">'+esc(m.a[0]||'?')+'</span>')+'<span class="mc-org">'+esc(m.a)+'</span>'+(m.nw?'<span class="newb">'+esc(T.newB)+'</span>':'')+'<span class="fitb '+f+'">'+esc(T[f])+'</span></div>'+
 '<div class="mc-mid"><span class="mc-num" aria-hidden="true">'+nf.format(m.p)+'<small>B</small></span><h3><a class="stretch" href="m/'+esc(m.s)+'/">'+esc(m.n)+'</a></h3></div>'+
 '<p class="mc-spec"><span class="mono">'+esc(m.q)+'</span><span>'+esc(T.file)+' '+nf.format(m.sz)+' GB</span>'+(m.v?'<span>'+esc(T.vision)+'</span>':'')+(m.b?'<span class="mc-bench">'+esc(T.colScore)+' <b>'+nf.format(m.b.avg)+'</b></span>':'')+'</p>'+
 '<div class="mc-mem"><span class="mc-mem-l">'+esc(T.ram)+' <b>'+nf.format(m.e)+'</b> / '+nf.format(b)+' GB</span><span class="mc-bar"><i style="width:'+Math.min(100,m.e/Math.max(b,.1)*100).toFixed(1)+'%"></i></span></div>'+
 '<div class="mc-foot"><span class="lic">'+esc(m.lic)+'</span><span>'+cf.format(m.dl)+' ↓</span><button type="button" class="cmp-btn" data-cmp="'+esc(m.s)+'" aria-pressed="'+on+'" aria-label="'+esc(T.addCmp)+'">'+(on?'✓':'＋')+'</button></div></article>'}
function ucOk(m,u){return u==='all'||u==='chat'&&!m.c||u==='code'&&m.c||u==='vision'&&m.v||u==='multi'&&m.ml||u==='tiny'&&m.e<=2}
function pickSort(a,b){return (b.b?b.b.avg:-1)-(a.b?a.b.avg:-1)||b.dl-a.dl}
function drawBento(){var c=M.filter(function(m){return ucOk(m,st.uc)&&fitOf(m)!=='no'}).sort(pickSort).slice(0,6);var sz=['xl','md','md','sm','sm','sm'];d.getElementById('bento').innerHTML=c.length?c.map(function(m,i){return card(m,sz[i])}).join(''):'<p class="empty">'+esc(T.none)+'</p>'}
d.getElementById('uc').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;st.uc=b.dataset.u;[].forEach.call(this.children,function(x){x.setAttribute('aria-pressed',x===b)});ev('wizard_use_case',{u:st.uc});drawBento()});
/* ---------- rank ---------- */
function rankVal(m,r){return r==='score'?(m.b?m.b.avg:null):r==='pergb'?(m.b?m.b.avg/m.e:null):r==='dl'?m.dl:m.lk}
function drawRank(){var r=st.rank;var full=M.slice().sort(function(a,b){var x=rankVal(a,r),y=rankVal(b,r);if(x==null&&y==null)return b.dl-a.dl;if(x==null)return 1;if(y==null)return -1;return y-x});var top=rankVal(full[0],r)||1;var pod=full.slice(0,3),arr=full.slice(3,r==='score'||r==='pergb'?20:15);
 d.getElementById('podium').innerHTML=pod.map(function(m,i){var v=rankVal(m,r);var vt=v==null?'—':(r==='dl'||r==='lk')?cf.format(v):nf.format(v);return '<article class="pod p'+(i+1)+' card" data-s="'+esc(m.s)+'" style="--t:'+heatT(m)+'"><div class="pod-art"><span class="pod-param">'+nf.format(m.p)+'B</span></div><span class="pod-n">0'+(i+1)+'</span><div class="pod-b"><div class="who">'+(m.av?'<img src="'+esc(m.av)+'" alt="" width="28" height="28" loading="lazy" referrerpolicy="no-referrer">':'')+'<span>'+esc(m.a)+'</span></div><h3><a class="stretch" href="m/'+esc(m.s)+'/">'+esc(m.n)+'</a></h3><b class="pod-v">'+vt+'</b><small>'+nf.format(m.p)+'B · '+esc(m.q)+' · '+nf.format(m.e)+' GB</small></div></article>'}).join('');
 d.getElementById('ranklist').innerHTML=arr.map(function(m,i){var v=rankVal(m,r),f=fitOf(m);var vt=v==null?'—':(r==='dl'||r==='lk')?cf.format(v):nf.format(v);return '<li class="row" data-s="'+esc(m.s)+'"><span class="rk">'+(i+4)+'</span>'+(m.av?'<img src="'+esc(m.av)+'" alt="" width="32" height="32" loading="lazy" referrerpolicy="no-referrer">':'<span class="av0">'+esc(m.a[0])+'</span>')+'<span class="rn"><a class="stretch" href="m/'+esc(m.s)+'/">'+esc(m.n)+'</a><small>'+esc(m.a)+' · '+nf.format(m.p)+'B · '+esc(m.q)+' · '+nf.format(m.e)+' GB</small></span><span class="rbar"><i style="width:'+(v==null?0:Math.max(3,v/top*100)).toFixed(1)+'%"></i></span><b class="rv">'+vt+'</b><span class="fitb '+f+'">'+esc(T[f])+'</span></li>'}).join('')}
d.getElementById('rankby').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;st.rank=b.dataset.r;[].forEach.call(this.children,function(x){x.setAttribute('aria-pressed',x===b)});ev('rank_view',{by:st.rank});drawRank()});
/* ---------- catalogue grouped by fit ---------- */
var q=d.getElementById('q'),lic=d.getElementById('lic'),sort=d.getElementById('sort');
function drawGroups(){var s=(q.value||'').trim().toLowerCase(),k=sort.value;var arr=M.filter(function(m){return(!s||(m.n+' '+m.a+' '+(m.ar||'')+' '+m.lic).toLowerCase().indexOf(s)>-1)&&(lic.value==='all'||m.pm)});
 arr.sort(function(a,b){return k==='new'?(a.cr<b.cr?1:-1):k==='small'?a.e-b.e:k==='score'?pickSort(a,b):b.dl-a.dl});
 var g={fits:[],tight:[],no:[]};arr.forEach(function(m){g[fitOf(m)].push(m)});
 d.getElementById('count').textContent=(T.count||'{n}').replace('{n}',arr.length);
 d.getElementById('groups').innerHTML=['fits','tight','no'].map(function(f){if(!g[f].length)return'';return '<div class="group g-'+f+'"><h3 class="gh"><span class="fitb '+f+'">'+esc(T[f])+'</span><b>'+g[f].length+'</b></h3><div class="grid">'+g[f].map(function(m,i){return card(m,i<1&&g[f].length>3?'wide':'')}).join('')+'</div></div>'}).join('')||'<p class="empty">'+esc(T.none)+'</p>'}
q.addEventListener('input',drawGroups);lic.addEventListener('change',drawGroups);sort.addEventListener('change',drawGroups);
/* ---------- tally + all ---------- */
function all(){var b=budget();ram.value=st.ram;ramv.textContent=st.ram+' GB';drawPresets();setDetect();
 d.getElementById('budget').textContent=T.budget.replace('{n}',nf.format(b));d.getElementById('gaugearc').setAttribute('stroke-dasharray',Math.min(100,b/64*100).toFixed(1)+' 100');d.getElementById('gaugenum').textContent=nf.format(b);
 var c={fits:0,tight:0,no:0};M.forEach(function(m){c[fitOf(m)]++});d.getElementById('tally').innerHTML=['fits','tight','no'].map(function(f){return '<div class="t '+f+'"><b>'+c[f]+'</b><span>'+esc(T[f])+'</span></div>'}).join('');
 drawBento();drawRank();drawGroups()}
/* ---------- compare ---------- */
var cmp=[];try{cmp=JSON.parse(sessionStorage.getItem('lml-cmp')||'[]').filter(function(s){return BY[s]})}catch(e){}
var tray=d.getElementById('tray');
function saveCmp(){try{sessionStorage.setItem('lml-cmp',JSON.stringify(cmp))}catch(e){}tray.hidden=!cmp.length;d.getElementById('traylist').innerHTML=cmp.map(function(s){return '<span class="chip">'+esc(BY[s].n)+'</span>'}).join('');d.getElementById('trayopen').textContent=T.compareN.replace('{n}',cmp.length);d.getElementById('trayopen').disabled=cmp.length<2;[].forEach.call(d.querySelectorAll('.cmp-btn'),function(b){var on=cmp.indexOf(b.dataset.cmp)>-1;b.setAttribute('aria-pressed',on);if(!b.classList.contains('pill'))b.textContent=on?'✓':'＋'})}
d.addEventListener('click',function(e){var b=e.target.closest('.cmp-btn');if(!b)return;e.preventDefault();e.stopPropagation();var s=b.dataset.cmp,i=cmp.indexOf(s);if(i>-1)cmp.splice(i,1);else{if(cmp.length>=3){cmp.shift()}cmp.push(s)}saveCmp()},true);
d.getElementById('trayclear').addEventListener('click',function(){cmp=[];saveCmp()});
d.getElementById('trayopen').addEventListener('click',function(){openCmp(cmp.slice(),true)});
function cmpHTML(list){var ms=list.map(function(s){return BY[s]});var rows=[[T.params,function(m){return m.p},function(m){return nf.format(m.p)+'B'},0],[T.quant,null,function(m){return m.q}],[T.file,function(m){return -m.sz},function(m){return nf.format(m.sz)+' GB'}],[T.ram,function(m){return -m.e},function(m){return '≈ '+nf.format(m.e)+' GB'}],[T.colFit,null,function(m){var f=fitOf(m);return '<span class="fitb '+f+'">'+esc(T[f])+'</span>'}],[T.colScore,function(m){return m.b?m.b.avg:null},function(m){return benchTxt(m)}]];
 ['ifeval','bbh','math','gpqa','musr','mmlupro'].forEach(function(k,i){rows.push([['IFEval','BBH','MATH Lvl 5','GPQA','MuSR','MMLU-PRO'][i],function(m){return m.b?m.b[k]:null},function(m){return m.b&&m.b[k]!=null?nf.format(m.b[k]):'—'}])});
 rows.push([T.license,null,function(m){return esc(m.lic)}],[T.downloads,function(m){return m.dl},function(m){return cf.format(m.dl)}],[T.created,null,function(m){return m.cr}]);
 return '<div class="cmp"><p class="eyebrow">'+esc(T.compare)+'</p><h1 id="m-title">'+esc(T.cmpT)+'</h1><div class="cmp-t" style="--n:'+ms.length+'"><div class="ch"></div>'+ms.map(function(m){return '<div class="ch" style="--t:'+heatT(m)+'"><span class="mc-num sm">'+nf.format(m.p)+'<small>B</small></span><a href="m/'+esc(m.s)+'/">'+esc(m.n)+'</a><small>'+esc(m.a)+'</small></div>'}).join('')+
 rows.map(function(r){var best=null;if(r[1]){var vs=ms.map(r[1]).filter(function(v){return v!=null});if(vs.length>1)best=Math.max.apply(null,vs)}return '<div class="rl">'+esc(r[0])+'</div>'+ms.map(function(m){var v=r[1]?r[1](m):null;return '<div class="cv'+(best!=null&&v===best?' best':'')+'">'+r[2](m)+'</div>'}).join('')}).join('')+'</div><p class="note">'+esc(T.benchSrc.replace('{d}',T.lbDate))+'</p><p class="d-links"><a class="perma" href="#cmp='+list.join(',')+'">'+esc(location.origin+location.pathname)+'#cmp='+esc(list.join(','))+'</a></p></div>'}
/* ---------- modal ---------- */
var modal=d.getElementById('modal'),body=d.getElementById('m-body'),sheet=modal.querySelector('.sheet'),lastFocus=null,cur=null,cache={};
function show(html){body.innerHTML=html;modal.hidden=false;root.classList.add('lock');requestAnimationFrame(function(){modal.classList.add('on');sheet.focus()});saveCmp()}
function open(s,push){if(!BY[s])return;lastFocus=d.activeElement;cur='m='+s;if(push)history.pushState({},'','#m='+s);ev('model_preview_open',{id:s});
 if(cache[s]){show(cache[s]);return}body.innerHTML='';fetch('m/'+s+'/').then(function(r){return r.text()}).then(function(t){var doc=new DOMParser().parseFromString(t,'text/html');var det=doc.querySelector('.detail');cache[s]=(det?det.outerHTML:'')+'<p class="d-links"><a class="perma" href="m/'+s+'/">'+(location.host+location.pathname+'m/'+s+'/')+'</a></p>';if(cur==='m='+s)show(cache[s])})}
function openCmp(list,push){list=list.filter(function(s){return BY[s]}).slice(0,3);if(list.length<2)return;lastFocus=d.activeElement;cur='cmp='+list.join(',');if(push)history.pushState({},'','#'+cur);ev('compare_open',{n:list.length});show(cmpHTML(list))}
function close(fromPop){if(modal.hidden)return;modal.classList.remove('on');modal.hidden=true;root.classList.remove('lock');cur=null;if(!fromPop&&/^#(m|cmp)=/.test(location.hash))history.back();if(lastFocus&&lastFocus.focus)lastFocus.focus()}
d.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;var c=e.target.closest('#main .card,#main .row,#main .pod');if(!c||e.target.closest('.cmp-btn'))return;e.preventDefault();lastFocus=c.querySelector('a.stretch');open(c.dataset.s,true)});
modal.addEventListener('click',function(e){if(e.target.closest('[data-close]'))close();var a=e.target.closest('.cmp a[href^="m/"]');if(a){e.preventDefault();var s=a.getAttribute('href').slice(2,-1);history.replaceState({},'','#m='+s);open(s,false)}});
d.addEventListener('keydown',function(e){if(modal.hidden)return;if(e.key==='Escape'){close();return}if(e.key==='Tab'){var f=[].slice.call(sheet.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(function(x){return x.offsetParent!==null});if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&(d.activeElement===a||d.activeElement===sheet)){e.preventDefault();z.focus()}else if(!e.shiftKey&&d.activeElement===z){e.preventDefault();a.focus()}}});
function fromHash(){var h=location.hash.slice(1);var m=h.match(/^m=(.+)$/),c=h.match(/^cmp=(.+)$/);if(m){if(cur!==h)open(decodeURIComponent(m[1]),false)}else if(c){if(cur!==h)openCmp(decodeURIComponent(c[1]).split(','),false)}else close(true)}
addEventListener('popstate',fromHash);
/* ---------- WebGPU demo ---------- */
var dmSeg=d.getElementById('demomodel'),warn=d.getElementById('demowarn'),dl=d.getElementById('demoload'),din=d.getElementById('demoin'),drun=d.getElementById('demorun'),dout=d.getElementById('demoout'),dst=d.getElementById('demostatus'),gen=null,busy=false;
function selModel(){return dmSeg.querySelector('[aria-pressed=true]')}
function drawWarn(){var b=selModel();warn.textContent=T.demoWarn.replace('{n}',gpu?b.dataset.mb:b.dataset.mbw)+(gpu?'':' '+T.demoNoGPU);dst.textContent=gpu?T.webgpuY:T.webgpuN}
dmSeg.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||busy)return;[].forEach.call(this.children,function(x){x.setAttribute('aria-pressed',x===b)});gen=null;din.disabled=drun.disabled=true;drawWarn()});
dl.addEventListener('click',function(){if(busy)return;busy=true;dl.disabled=true;var b=selModel(),files={};ev('demo_load',{model:b.dataset.id,gpu:gpu});dst.textContent=T.demoLoading.replace('{n}',0);
 import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3').then(function(tf){return tf.pipeline('text-generation',b.dataset.id,{dtype:gpu?'q4f16':'q4',device:gpu?'webgpu':'wasm',progress_callback:function(p){if(p.status==='progress'&&p.total){files[p.file]=[p.loaded,p.total];var l=0,t=0;for(var k in files){l+=files[k][0];t+=files[k][1]}dst.textContent=T.demoLoading.replace('{n}',Math.round(l/t*100))}}}).then(function(g){gen={g:g,tf:tf}})}).then(function(){busy=false;dl.disabled=false;din.disabled=drun.disabled=false;dst.textContent=T.demoReady+' · '+(gpu?'WebGPU':'WASM');din.focus()}).catch(function(err){busy=false;dl.disabled=false;dst.textContent=T.demoErr;dout.textContent=String(err&&err.message||err).slice(0,200)})});
drun.addEventListener('click',function(){if(!gen||busy||!din.value.trim())return;busy=true;drun.disabled=true;dout.textContent='';var st0=performance.now(),n=0;
 var streamer=new gen.tf.TextStreamer(gen.g.tokenizer,{skip_prompt:true,skip_special_tokens:true,callback_function:function(x){n++;dout.textContent+=x}});
 gen.g([{role:'user',content:din.value.trim()}],{max_new_tokens:200,do_sample:false,streamer:streamer}).then(function(){var s=(performance.now()-st0)/1e3;dst.textContent=T.demoReady+' · ~'+nf.format(n/s)+' tok/s ('+(gpu?'WebGPU':'WASM')+', '+esc(T.demoModel)+')';busy=false;drun.disabled=false;ev('demo_generate',{})}).catch(function(err){busy=false;drun.disabled=false;dout.textContent=String(err&&err.message||err).slice(0,200)})});
drawWarn();all();saveCmp();fromHash();
if(navigator.gpu&&navigator.gpu.requestAdapter){navigator.gpu.requestAdapter().then(function(a){gpu=!!a;setDetect();drawWarn()}).catch(function(){})}
})();
