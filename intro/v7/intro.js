(function(){
var VS='#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
var FS=`#version 300 es
precision highp float;
out vec4 o;
uniform vec2 R;uniform vec4 AR;uniform float px,S0,dc,T,k,pan,ready,glow,off,blur,rt;
uniform sampler2D A,B,C,V;
const vec2 W=vec2(511.7,776.4);const float K=.167,Q=.55,E=.013;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return v;}
float box(vec2 p,vec2 a,vec2 b,float f){vec2 l=smoothstep(a-f,a+f,p)*(1.-smoothstep(b-f,b+f,p));return l.x*l.y;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)-.5*R;p/=px;
 vec2 q=p-vec2(0.,off*S0);
 float d=dc-E;
 vec2 PT=W+q/S0*d, PS=W+q/S0*(3.+d)/4.;
 // skyline, farther away, so it moves slower than the tavern
 vec3 sky=textureLod(A,(PS-AR.xy)/AR.zw,0.).rgb;sky=mix(sky,sky*sky*(3.-2.*sky)*1.25,.55);
 // water, island and the tavern's roofline
 vec2 w=PT;float dep=max(PT.y-838.,0.);
 float wv=smoothstep(0.,60.,dep);
 w.x+=wv*(n(vec2(PT.x*.03,PT.y*.16-T*1.1))-.5)*(3.+dep*.022);
 w.y+=wv*(n(vec2(PT.x*.02+9.,PT.y*.11+T*.8))-.5)*(3.+dep*.02);
 float mag=smoothstep(.5,.2,d)*wv;
 w+=mag*vec2((n(vec2(PT.x*.22,PT.y*1.5-T*2.6))-.5)*13.,(n(vec2(PT.x*.16+4.,PT.y*.9+T*1.7))-.5)*7.);
 vec3 fg=texture(A,clamp((w-AR.xy)/AR.zw,.002,.998)).rgb;
 fg*=mix(1.,mix(1.,.45,smoothstep(.55,.24,d)),wv);
 float body=box(PT,vec2(426.,max(634.,rt)),vec2(598.,830.),.8);
 float roof=box(PT,vec2(421.,rt),vec2(603.,rt>630.?651.:662.),.8);
 float mt=max(max(body,roof),smoothstep(798.,832.,PT.y));
 vec3 c=mix(sky,fg,mt);
 // the near view of the tavern, nested in the same spot
 vec2 b=(PT-(W-vec2(512.,700.)*K))/K;
 float near=smoothstep(.50,.29,d);
 float up=box(b,vec2(3.,2.),vec2(1021.,985.),3.);
 float lo=near*smoothstep(975.,1000.,b.y)*(1.-smoothstep(1180.,1500.,b.y)*(1.-near))*smoothstep(0.,150.,b.x)*(1.-smoothstep(874.,1024.,b.x))*(1.-smoothstep(1420.,1530.,b.y));
 vec2 bw=b;float bd=smoothstep(1190.,1230.,b.y);
 bw.x+=bd*(n(vec2(b.x*.02,b.y*.09-T*1.3))-.5)*14.;
 vec3 bc=texture(B,clamp(bw/vec2(1024,1536.),.001,.999)).rgb;
 float red=smoothstep(330.,60.,distance(b,vec2(895.,245.)))*smoothstep(.0,.25,bc.r-bc.b*1.5);
 float lamp=smoothstep(.02,.06,bc.r);
 bc*=mix(1.,mix(.22,1.12,glow),red);
 bc*=mix(.62,1.,near)*mix(1.,lamp,.0);
 // through the glass
 vec2 cp=vec2(771.,368.)+(q/S0*dc)/(K*Q)+pan*vec2(-94.,-18.);
 float win=box(b,vec2(139.,561.),vec2(883.5,840.),1.5);
 vec3 cc=texture(C,clamp(cp/vec2(1536,1024),.001,.999),blur*.8).rgb;
 cc*=box(cp,vec2(6.),vec2(1530.,1018.),24.);
 vec2 tv=(cp-vec2(530.5,237.5))/vec2(480.,261.);
 vec3 vc=texture(V,clamp(tv,.001,.999),blur).rgb;if(blur>.05){float r=exp2(blur)/900.;vc=.0*vc;for(int i=0;i<12;i++){float a=float(i)*2.4,m=sqrt(float(i)/12.)*r;vc+=textureLod(V,clamp(tv+vec2(cos(a)*m,sin(a)*m*1.8),.001,.999),max(blur-1.,0.)).rgb;}vc/=12.;}
 float ti=box(cp,vec2(530.5,237.5),vec2(1010.5,498.5),.6);
 vec2 gd=max(abs(cp-vec2(770.5,368.))-vec2(240.,130.5),0.);
 cc+=cc*.55*exp(-length(gd)*.022)*(1.-ti);
 cc=mix(cc,vc*1.08+.006,ti);
 vec2 e1=min(b-vec2(139.,561.),vec2(883.5,840.)-b);
 float rim=smoothstep(0.,26.,min(e1.x,e1.y));
 cc*=mix(.35,1.,rim);
 vec3 refl=textureLod(A,vec2(1.-b.x/1024.,.32+b.y/2600.),2.).rgb;
 cc=mix(cc*1.12+refl*.13,cc,smoothstep(.2,.05,d));
 bc=mix(bc,cc,win);
 c=mix(c,bc,max(up,lo));
 // fog: one bank lying on the water, two the camera flies through
 vec3 fc=vec3(.30,.345,.42);
 float glowW=exp(-length((PT-W)*vec2(1.,1.4))*.011);
 vec3 fw=fc+vec3(.42,.22,.05)*glowW;
 float f0=fb(vec2(PT.x*.0065-T*.055,PT.y*.021+T*.012));
 float band=exp(-pow((PT.y-835.)/62.,2.));
 float f=band*smoothstep(.28,.75,f0)*.85*mix(1.,.0,smoothstep(.30,.12,d));
 float s1=1./max(.62-(1.-d),.02),s2=1./max(.84-(1.-d),.02);
 vec2 g=q/S0;
 float v1=smoothstep(.02,.22,.62-(1.-d)),v2=smoothstep(.02,.18,.84-(1.-d));
 float n1=fb(vec2(g.x*.0040/s1-T*.075+3.,g.y*.0105/s1-.4)),n2=fb(vec2(g.x*.0058/s2+T*.06,g.y*.017/s2+5.));
 float low=smoothstep(-240.,120.,g.y);
 float open=1.-smoothstep(.0,1.,k);
 f=1.-(1.-f)*(1.-v1*smoothstep(.34,.72,n1)*(.72*low+.10))*(1.-v2*smoothstep(.36,.74,n2)*(.78*low+.05));
 // opening: all fog, burning off from the top down
 float edge=k*2.1-.55-(g.y+420.)/1500.;
 float on=smoothstep(-.35,.45,edge+(fb(vec2(g.x*.004-T*.06,g.y*.009))-.5)*.9);
 vec3 of=mix(vec3(.030,.040,.058),vec3(.20,.235,.29),smoothstep(.25,.8,fb(vec2(g.x*.0042-T*.10,g.y*.0125+T*.02)))*smoothstep(-620.,260.,g.y));
 c=mix(c,fw*(.75+.5*f0),clamp(f,0.,1.));
 c=mix(of,c,on*ready);
 float vg=length(p/(R/px))*1.05;c*=1.-smoothstep(.45,1.05,vg)*.5*smoothstep(.03,.07,dc);
 c+=(h(gl_FragCoord.xy+fract(T)*91.)-.5)*.022;
 o=vec4(c,1.);
}`;
// distance to the TV over time (seconds), eased in log space
var KEY=[[0,1.013],[2.4,.90],[4.9,.262],[6.2,.150],[7.3,.074],[8.5,0]];
var END=8.5;
function spline(t,end){var n=KEY.length,x=[],y=[],m=[],s=[],i;for(i=0;i<n;i++){x[i]=KEY[i][0];y[i]=Math.log(KEY[i][1]||end);}
 for(i=0;i<n-1;i++)s[i]=(y[i+1]-y[i])/(x[i+1]-x[i]);m[0]=s[0]*.4;m[n-1]=s[n-2]*.45;
 for(i=1;i<n-1;i++)m[i]=2*s[i-1]*s[i]/(s[i-1]+s[i]);
 t=Math.max(0,Math.min(END,t));i=0;while(i<n-2&&t>x[i+1])i++;
 var hh=x[i+1]-x[i],u=(t-x[i])/hh,a=u*u,b=a*u;
 return Math.exp((2*b-3*a+1)*y[i]+(b-2*a+u)*hh*m[i]+(3*a-2*b)*y[i+1]+(b-a)*hh*m[i+1]);}
function ss(a,b,v){v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v);}

var HOLD=1.35;
function view(t){if(t>=2.4)return t;var u=t/2.4,u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*HOLD+(u3-2*u2+u)*.25+(3*u2-2*u3)*2.4+(u3-u2)*2.4;}
window.MCGIntro=function(opt){
 var host=opt.host||document.documentElement,done=false,raf=0;
 // counts go to the site's own Google Analytics; each name is sent once per showing
 var sent={};
 function count(n){if(!opt.track||sent[n]||!window.gtag)return;sent[n]=1;try{window.gtag('event',n,{page:location.pathname,transport_type:'beacon'});}catch(e){}}
 function onLeave(){if(!done)count(gated?'intro_leave':'intro_leave_playing');}
 if(opt.track)window.addEventListener('pagehide',onLeave);
 var el=document.createElement('div');el.id='mcg-intro';el.setAttribute('role','presentation');
 el.innerHTML='<style>@font-face{font-family:MCGCinzel;src:url(data:font/woff2;base64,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)}#mcg-intro{position:'+(opt.host?'absolute':'fixed')+';inset:0;z-index:2147483647;background:#070a10;overflow:hidden;touch-action:none;transition:opacity .6s ease}#mcg-intro canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#mcg-intro p{position:absolute;left:0;right:0;top:9.5%;margin:0;text-align:center;font:600 clamp(17px,5.4vw,30px)/1.3 MCGCinzel,Cinzel,Georgia,serif;letter-spacing:.2em;text-indent:.2em;color:#d9bc75;opacity:0;text-shadow:0 1px 18px rgba(0,0,0,.7)}#mcg-intro button{position:absolute;right:14px;bottom:calc(18px + env(safe-area-inset-bottom));min-width:64px;min-height:44px;background:none;border:0;color:#ede7dc;opacity:.75;font:500 13px/1 Montserrat,Helvetica,Arial,sans-serif;letter-spacing:.08em;cursor:pointer}#mcg-intro button.snd{right:auto;left:14px;display:flex;align-items:center;gap:8px;padding:0 8px;opacity:.85}#mcg-intro button.snd svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#mcg-intro button.gate{right:auto;left:50%;top:50%;bottom:auto;transform:translate(-50%,-50%);min-width:210px;min-height:64px;padding:0 36px 0 calc(36px + .22em);background:#c6a961;color:#141110;border:0;border-radius:2px;font:600 22px/1 MCGCinzel,Cinzel,Georgia,serif;letter-spacing:.22em;opacity:0;transition:opacity .45s ease,background .2s;box-shadow:0 0 0 6px rgba(7,10,16,.35),0 0 60px rgba(217,188,117,.28)}#mcg-intro button.gate:hover{background:#d9bc75}#mcg-intro button:focus-visible{outline:2px solid #d9bc75}</style><canvas aria-hidden="true"></canvas><p>FIND YOUR FORTUNE.</p><button type="button">Skip</button>';
 function finish(fast){if(done)return;done=true;endSound(fast);el.style.pointerEvents='none';if(fast)el.style.transitionDuration='.3s';el.style.opacity=0;if(opt.onDone)opt.onDone();
  var cover=document.getElementById('mcg-cover');if(cover)cover.remove();
  setTimeout(function(){cancelAnimationFrame(raf);var x=gl&&gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();el.remove();},fast?320:640);}
 host.appendChild(el);
 // sound: starts by itself where the browser allows it, otherwise on the first click or key press of any kind
 var gated=false,gate=null,au=null,on=false,muted=false,clock=0,T0=0,sb=null;
 function label(){if(!sb)return;sb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>'+((gated?!muted:on)?'<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>')+'</svg>'+((gated?!muted:on)?'Mute':'Unmute');}
 function playAt(s){if(!au)return;try{au.currentTime=s;}catch(e){}au.muted=false;au.volume=1;var p=au.play();
  if(p&&p.then)p.then(function(){on=true;label();if(opt.onAudio)opt.onAudio('playing');if(done)endSound(true);},function(e){on=false;label();if(opt.onAudio)opt.onAudio('blocked: '+e.name);});else{on=true;label();}}
 function enter(){if(!gated||done)return;count(muted?'intro_enter_muted':'intro_enter');gated=false;st=T0=performance.now();if(gate){gate.style.opacity=0;gate.style.pointerEvents='none';setTimeout(function(){gate.remove();},450);}label();if(!muted)playAt(0);}
 function tapSound(){if(done||!au)return;if(gated){muted=!muted;label();return;}if(on){count('intro_mute');au.pause();on=false;muted=true;label();return;}
  muted=false;
  if(st)T0=performance.now();
  playAt(0);}
 function endSound(fast){if(!au||!on)return;if(!fast)return;var v=1,f=setInterval(function(){v-=.1;if(v<=0){clearInterval(f);au.pause();}else au.volume=v;},30);}
 if(opt.audio){au=new Audio();au.preload='auto';au.src=opt.audio;au.onerror=function(){if(sb)sb.style.display='none';if(opt.onAudio)opt.onAudio('error');};
  // called from a click: claim permission now, since playback starts only after the pictures load
  if(opt.unlock){au.muted=true;var u=au.play();if(u&&u.then)u.then(function(){if(!st)au.pause();},function(){});}
  sb=document.createElement('button');sb.type='button';sb.className='snd';label();el.appendChild(sb);
  sb.addEventListener('click',function(e){e.stopPropagation();tapSound();});
  el.addEventListener('click',function(e){if(gated){if(e.target!==sb&&!sb.contains(e.target))enter();return;}if(e.target.tagName!=='BUTTON'&&!on&&!muted)tapSound();});
  document.addEventListener('keydown',onKey);}
 function onKey(e){if(done){document.removeEventListener('keydown',onKey);return;}if(gated){if(e.key==='Escape'){count('intro_skip');finish(true);}else if((e.key==='Enter'||e.key===' ')&&e.target.tagName!=='BUTTON'){e.preventDefault();enter();}return;}if(!on&&!muted&&e.target.tagName!=='BUTTON'&&!/^(Escape|Tab|Shift|Control|Alt|Meta)$/.test(e.key)&&!e.metaKey&&!e.ctrlKey)tapSound();}
 ['wheel','touchmove'].forEach(function(n){el.addEventListener(n,function(e){e.preventDefault();},{passive:false});});
 var cv=el.querySelector('canvas'),tx=el.querySelector('p'),gl=cv.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:!!opt.capture});
 el.querySelector('button').onclick=function(){if(!done)count(gated?'intro_skip':st?'intro_skip_playing':'intro_skip');finish(true);};
 if(!gl){finish(true);return{finish:finish};}
 cv.addEventListener('webglcontextlost',function(){finish(true);});
 function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x;}
 var pr=gl.createProgram();
 try{gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error('link');}catch(e){window.console&&console.warn(e);finish(true);return{finish:finish};}
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 var al=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
 var U={};['R','AR','px','S0','dc','T','k','pan','ready','glow','off','blur','rt','A','B','C','V'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n);});
 var vw=el.clientWidth||1,vh=el.clientHeight||1,wide=vw/vh>=.95,left=4;['A','B','C','V'].forEach(function(n,i){
  gl.activeTexture(gl.TEXTURE0+i);var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([6,8,12]));gl.uniform1i(U[n],i);
  var im=new Image();im.crossOrigin='anonymous';im.onload=function(){if(done)return;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);left--;};
  im.onerror=function(){finish(true);};im.src=i===0&&wide?opt.wide:opt.images[i];});
 var q=opt.quality||Math.min(window.devicePixelRatio||1,2,Math.sqrt(2.3e6/(el.clientWidth*el.clientHeight||1)));
 function size(){vw=el.clientWidth||1;vh=el.clientHeight||1;cv.width=Math.round(vw*q);cv.height=Math.round(vh*q);gl.viewport(0,0,cv.width,cv.height);}
 size();window.addEventListener('resize',size);
 function draw(t,T,rd){
  var S0=wide?Math.max(vw/1683.5,vh/947):Math.max(vw/1024,vh/1536);
  var end=(wide?43:20.7)*S0/vw;if(wide)end=Math.min(end,24*S0/vh);
  var dc=spline(t,end);
  gl.uniform1f(U.rt,wide?640.8:626);if(wide)gl.uniform4f(U.AR,-332.4,183.4,1683.5,947);else gl.uniform4f(U.AR,0,0,1024,1536);gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.px,cv.width/vw);gl.uniform1f(U.S0,S0);gl.uniform1f(U.dc,dc);gl.uniform1f(U.T,T);
  gl.uniform1f(U.k,Math.min(1,t/3.3));gl.uniform1f(U.pan,wide?0:ss(7.1,8.4,t));gl.uniform1f(U.ready,rd);gl.uniform1f(U.blur,5.5*ss(8.05,8.6,t));gl.uniform1f(U.off,(wide?119.4:8.4)*(1-ss(1.5,5,t)));
  var fl=t<4.05?0:t<4.12?1:t<4.22?.15:t<4.3?.9:t<4.42?.3:1;gl.uniform1f(U.glow,fl);
  gl.drawArrays(gl.TRIANGLES,0,3);
  tx.style.opacity=ss(1.7,2.5,t)*(1-ss(3.3,4,t));
 }
 if(opt.capture)return{draw:draw,left:function(){return left;},size:size,el:el,finish:finish};
 var t0=performance.now(),st=0,last=t0,slow=0,fr=0;
 (function loop(now){if(!el.isConnected)return;raf=requestAnimationFrame(loop);now=now||performance.now();
  var dt=now-last;last=now;
  if(!st){if(!left&&opt.gate){if(!gated&&!gate){gated=true;label();count('intro_shown');gate=document.createElement('button');gate.type='button';gate.className='gate';gate.textContent='ENTER';gate.onclick=function(e){e.stopPropagation();enter();};el.appendChild(gate);gate.offsetWidth;gate.style.opacity=1;try{gate.focus({preventScroll:true});}catch(e){}}}else if(!left){st=T0=now;if(!opt.tapOnly)playAt(0);}else if(now-t0>(opt.maxWait||4000)){finish(true);return;}}
  if(T0>st&&st)st=T0;var t=clock=st?Math.max(0,now-st)/1000:0;
  // slower phones: drop resolution rather than frames
  if(st&&t<8){fr++;if(dt>27)slow++;if(fr===24){if(slow>12&&q>.8){q=Math.max(.75,q*.7);size();}fr=slow=0;}}
  draw(opt.gate?view(t):t,(now-t0)/1000,1);
  if(t>=END-.25){if(!done)count('intro_finish');finish();}
 })();
 return{finish:finish};
};
})();
