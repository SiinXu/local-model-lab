(function(){
var d=document,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(pointer:fine)').matches;
/* ---- thermal chip shader ---- */
var cv=d.getElementById('heat');
if(cv){var gl=null;try{gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'})}catch(e){}
 if(gl){d.documentElement.classList.add('webgl');
 var vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
 var fs=['precision mediump float;uniform vec2 R;uniform float T;uniform vec2 M;uniform float S;',
 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
 'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
 'float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}',
 'vec3 ramp(float x){x=clamp(x,0.,1.);vec3 c=mix(vec3(.012,.008,.008),vec3(.30,.03,.015),smoothstep(.05,.38,x));c=mix(c,vec3(1.,.22,.06),smoothstep(.34,.62,x));c=mix(c,vec3(1.,.58,.10),smoothstep(.58,.82,x));c=mix(c,vec3(1.,.92,.62),smoothstep(.82,1.,x));return c;}',
 'void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=uv-.5;p.x*=R.x/R.y;',
 'float tilt=.55;float z=1.+(p.y+.35)*tilt;float mob=step(R.x,R.y);vec2 q=vec2(p.x-.52*(1.-mob),p.y+.02-.32*mob+S*.25)/z;', /* perspective plane */
 'q=mat2(.94,-.34,.34,.94)*q;',
 'vec2 g=q*vec2(22.,22.);vec2 cell=floor(g),f=fract(g)-.5;',
 'float t=T*.18;float heat=pow(fb(cell*.09+vec2(t,-t*.6)),1.6)*1.25;',
 'heat+=.6*exp(-5.*length((cell-vec2(sin(T*.31)*6.,cos(T*.23)*4.))/10.));',
 'float row=mod(cell.y,3.);heat+=.35*smoothstep(.97,1.,sin(cell.x*.35-T*1.8+row*2.))*step(row,.5);',
 'vec2 mp=(M-.5);mp.x*=R.x/R.y;float md=length(p-mp);heat+=.45*exp(-md*md*14.);',
 'float die=smoothstep(.95,.55,max(abs(q.x)*1.0,abs(q.y)*1.25));heat*=die;',
 'float box=smoothstep(.5,.40,max(abs(f.x),abs(f.y)));',
 'float core=smoothstep(.36,.0,max(abs(f.x),abs(f.y)));',
 'vec3 col=ramp(heat)*(box*.85+core*.25);',
 'col+=ramp(heat*.9)*.28*(1.-box);', /* glow between cells */
 'col+=vec3(1.,.3,.08)*.22*exp(-length(p-vec2(.4,0.))*2.4);',
 'col*=smoothstep(1.3,.2,length((p-vec2(.25,0.))*vec2(.8,1.1)));col*=mix(1.,smoothstep(-.15,.45,p.x),.85*(1.-mob));',
 'col*=1.+.04*(h(gl_FragCoord.xy+T)-.5);',
 'gl_FragColor=vec4(col,1.);}'].join('\n');
 function sh(t,src){var o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return o}
 var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){d.documentElement.classList.remove('webgl')}else{
 gl.useProgram(pr);var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);var loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 var uR=gl.getUniformLocation(pr,'R'),uT=gl.getUniformLocation(pr,'T'),uM=gl.getUniformLocation(pr,'M'),uS=gl.getUniformLocation(pr,'S');
 var mx=.72,my=.45,tx=.72,ty=.45,vis=true,scr=0,t0=performance.now(),raf=0,q=1,last=0,slow=0,stopped=false;
 function size(){var sc=Math.min(window.devicePixelRatio||1,1.25)*(innerWidth<760?.6:.8)*q;cv.width=Math.round(cv.clientWidth*sc);cv.height=Math.round(cv.clientHeight*sc);gl.viewport(0,0,cv.width,cv.height)}
 size();addEventListener('resize',size);
 cv.parentNode.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=1-(e.clientY-r.top)/r.height});
 function frame(now){if(last){var dt=now-last;if(dt>45){slow++}else if(slow>0)slow-=.5;if(slow>12&&q>.45){q*=.6;slow=0;size()}else if(slow>12){stopped=true}}last=now;mx+=(tx-mx)*.06;my+=(ty-my)*.06;gl.uniform2f(uR,cv.width,cv.height);gl.uniform1f(uT,RM?12.:(now-t0)/1e3);gl.uniform2f(uM,mx,my);gl.uniform1f(uS,scr);gl.drawArrays(gl.TRIANGLES,0,3);if(!RM&&vis&&!stopped)raf=requestAnimationFrame(frame)}
 if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting&&!d.hidden;cancelAnimationFrame(raf);if(vis||RM)raf=requestAnimationFrame(frame)}).observe(cv);
 d.addEventListener('visibilitychange',function(){vis=!d.hidden;cancelAnimationFrame(raf);if(vis)raf=requestAnimationFrame(frame)});
 raf=requestAnimationFrame(frame);
 if(!RM)addEventListener('scroll',function(){scr=Math.min(1,scrollY/innerHeight)},{passive:true});
 }}}
/* ---- scroll-driven hero ---- */
var hero=d.getElementById('hero');
if(hero&&!RM){var tick=false;addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){var p=Math.min(1,scrollY/(hero.offsetHeight||1));hero.style.setProperty('--p',p.toFixed(3));tick=false})},{passive:true})}
/* ---- counters ---- */
var nf=new Intl.NumberFormat(document.documentElement.lang);
[].forEach.call(d.querySelectorAll('[data-count]'),function(el){if(RM)return;var to=+el.dataset.count;el.textContent='0';var io=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;io.disconnect();var s=performance.now();(function f(n){var k=Math.min(1,(n-s)/1400);k=1-Math.pow(1-k,4);el.textContent=nf.format(Math.round(to*k));if(k<1)requestAnimationFrame(f)})(s)});io.observe(el)});
/* ---- tilt + spotlight (delegated, desktop only) ---- */
if(fine&&!RM){var cur=null;
 d.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest('.card,.stat,.panel,.demo');if(cur&&cur!==c){cur.style.transform='';cur=null}if(!c)return;var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.setProperty('--mx',(x*100).toFixed(1)+'%');c.style.setProperty('--my',(y*100).toFixed(1)+'%');if(c.classList.contains('card')){cur=c;c.style.transform='perspective(900px) rotateX('+((.5-y)*7).toFixed(2)+'deg) rotateY('+((x-.5)*9).toFixed(2)+'deg) translateY(-6px)'}},{passive:true});
 d.addEventListener('pointerleave',function(){if(cur){cur.style.transform='';cur=null}},true);
 [].forEach.call(d.querySelectorAll('.magnet'),function(b){b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.18).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.3).toFixed(1)+'px)'});b.addEventListener('pointerleave',function(){b.style.transform=''})});
 var glow=d.createElement('div');glow.className='cursor-glow';d.body.appendChild(glow);d.addEventListener('pointermove',function(e){glow.style.transform='translate('+(e.clientX-200)+'px,'+(e.clientY-200)+'px)'},{passive:true});
}
})();
