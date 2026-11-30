(function(){
var d=document,root=d.documentElement,L=window.LML||{};
var tb=d.querySelector('.theme');if(tb)tb.addEventListener('click',function(){var cur=root.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');var n=cur==='dark'?'light':'dark';root.dataset.theme=n;try{localStorage.setItem('lml-theme',n)}catch(e){}});
d.addEventListener('click',function(e){var b=e.target.closest('.copy');if(!b)return;e.preventDefault();e.stopPropagation();var txt=b.getAttribute('data-copy');var done=function(){var o=b.textContent;b.textContent=(L.copied||'✓');setTimeout(function(){b.textContent=o},1400)};if(navigator.clipboard)navigator.clipboard.writeText(txt).then(done,done);else done();try{window.ievt&&ievt('copy_command',{cmd:txt.split(' ')[0]})}catch(_){}});
var rtf=null;try{rtf=new Intl.RelativeTimeFormat(L.code||root.lang,{numeric:'auto'})}catch(e){}
function rel(){[].forEach.call(d.querySelectorAll('time.rel'),function(el){if(!rtf)return;var s=(Date.now()-new Date(el.getAttribute('datetime')))/1e3;var v,u;if(s<3600){v=-Math.max(0,Math.round(s/60));u='minute'}else if(s<86400){v=-Math.round(s/3600);u='hour'}else{v=-Math.round(s/86400);u='day'}el.textContent=rtf.format(v,u)})}
rel();setInterval(rel,30000);
var list=d.getElementById('list');if(!list)return;
var cards=[].slice.call(list.querySelectorAll('.card')),q=d.getElementById('q'),lic=d.getElementById('lic'),sort=d.getElementById('sort'),dev='all',count=d.getElementById('count'),empty=d.getElementById('empty');
var ORDER={phone:0,l8:1,l16:2,big:3},LIM={all:9,phone:0,l8:1,l16:2};
function apply(){var s=(q.value||'').trim().toLowerCase(),n=0;var arr=cards.slice();var k=sort.value;arr.sort(function(a,b){if(k==='dl')return b.dataset.dl-a.dataset.dl;if(k==='small')return a.dataset.size-b.dataset.size;return a.dataset.created<b.dataset.created?1:-1});
arr.forEach(function(c){var ok=(!s||c.dataset.q.indexOf(s)>-1)&&(lic.value==='all'||c.dataset.perm==='1')&&ORDER[c.dataset.fit]<=LIM[dev];c.hidden=!ok;if(ok)n++;list.appendChild(c)});
count.textContent=(L.count||'{n}').replace('{n}',n);empty.hidden=n>0}
q.addEventListener('input',apply);lic.addEventListener('change',apply);sort.addEventListener('change',apply);
d.getElementById('dev').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;dev=b.dataset.v;[].forEach.call(this.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',x===b)});apply()});
apply();
var modal=d.getElementById('modal'),body=d.getElementById('m-body'),sheet=modal.querySelector('.sheet'),lastFocus=null,openSlug=null,cache={};
function slugOf(a){return a.getAttribute('href').replace(/^m\//,'').replace(/\/$/,'')}
function open(slug,push){var a=list.querySelector('a.stretch[href="m/'+slug+'/"]');if(!a)return;lastFocus=a;openSlug=slug;
 var show=function(html){body.innerHTML=html;modal.hidden=false;root.classList.add('lock');requestAnimationFrame(function(){modal.classList.add('on');sheet.focus()})};
 if(cache[slug])show(cache[slug]);else{body.innerHTML='';fetch('m/'+slug+'/').then(function(r){return r.text()}).then(function(t){var doc=new DOMParser().parseFromString(t,'text/html');var det=doc.querySelector('.detail');var h=det?det.outerHTML:'';h=h.replace(/(<a class="full"[^>]*>)/,'$1');cache[slug]=h+'<p class="d-links"><a class="perma" href="m/'+slug+'/">'+(location.origin+location.pathname+'m/'+slug+'/').replace(/^https?:\/\//,'')+'</a></p>';show(cache[slug])})}
 if(push)history.pushState({m:slug},'','#m='+slug);
 try{window.ievt&&ievt('model_preview_open',{id:a.closest('.card').dataset.id})}catch(e){}}
function close(fromPop){if(modal.hidden)return;modal.classList.remove('on');modal.hidden=true;root.classList.remove('lock');openSlug=null;if(!fromPop&&/^#m=/.test(location.hash))history.back();if(lastFocus)lastFocus.focus()}
list.addEventListener('click',function(e){var c=e.target.closest('.card');if(!c||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();open(slugOf(c.querySelector('a.stretch')),true)});
modal.addEventListener('click',function(e){if(e.target.closest('[data-close]'))close()});
d.addEventListener('keydown',function(e){if(modal.hidden)return;if(e.key==='Escape'){close();return}if(e.key==='Tab'){var f=[].slice.call(sheet.querySelectorAll('a[href],button,[tabindex]:not([tabindex="-1"])')).filter(function(x){return x.offsetParent!==null});if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&(d.activeElement===a||d.activeElement===sheet)){e.preventDefault();z.focus()}else if(!e.shiftKey&&d.activeElement===z){e.preventDefault();a.focus()}}});
function fromHash(){var m=location.hash.match(/^#m=(.+)$/);if(m){if(openSlug!==m[1])open(decodeURIComponent(m[1]),false)}else close(true)}
addEventListener('popstate',fromHash);fromHash();
})();
