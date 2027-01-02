const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["_astro/portrait-tweaks.DonG42-X.js","_astro/tweakpane.B9yL4GGH.js","_astro/about-tweaks.BVovlHcT.js"])))=>i.map(i=>d[i]);
import{t as e}from"./gsap.CvDoa17S.js";import{i as t,n,r}from"./ink-halftone.DDtCBRyx.js";import{i}from"./liquid-morph.CYjK22Fx.js";import{t as a}from"./about-wipe.7SsKyXbq.js";import{r as o,t as s}from"./ink-goo.C1aE186_.js";import{t as c}from"./preload-helper.DHhhL8Zf.js";import{t as l}from"./work-tooltip.BwrqKyES.js";import{t as u}from"./SplitText.D2RYeBm1.js";import{t as d}from"./CustomEase.CH7NLeEq.js";var f={ripple:{speedForFull:1.15,height:5.3,frequency:16.1,waveSpeed:19,rgbSplit:.36},settle:.3,halftone:{cellStart:4,cellEnd:7,resolveFrom:.6,dotsAtEnd:.65},wipe:{width:2.79,scaleX:28.310000000000002,scaleY:17.96,start:.69,end:1},reel:{hold:300,fadeOut:.3,startAt:1.8,tilesFrom:.42,tilesTo:.62,cols:9,scatter:2.2,depth:1,stagger:.65}},p=32,m=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),h=`
  attribute vec2 aUv; // plane uv, top-left origin
  uniform vec4 rect;  // portrait box: x, y, w, h in CSS px from the top left
  uniform vec2 view;  // stage, CSS px
  uniform float amp;
  uniform float phase;
  uniform float height;
  uniform float freq;
  varying vec2 vUv;
  varying float vWave;
  void main() {
    vUv = aUv;
    float z = sin((aUv.y - 0.5) * freq + phase) * amp * height;
    vWave = z;
    vec2 p = rect.xy + aUv * rect.zw;
    vec2 centre = view * 0.5;
    p = centre + (p - centre) * (50.0 / (50.0 - z));
    vec2 ndc = p / view * 2.0 - 1.0;
    gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
  }
`,g=`
  precision highp float;
  uniform sampler2D tex;
  uniform vec4 rect;
  uniform float aspect;  // image width / height
  uniform float split;   // RGB split along the wave
  uniform float u;       // progress through the growth, 0 → 1
  uniform vec4 ht;       // cell start, cell end, resolve from, dots at end
  varying vec2 vUv;
  varying float vWave;
  ${r}

  // object-fit: cover, centred
  vec3 cover(vec2 uv) {
    float box = rect.z / rect.w;
    vec2 s = box > aspect ? vec2(1.0, aspect / box) : vec2(box / aspect, 1.0);
    return texture2D(tex, 0.5 + (clamp(uv, 0.0, 1.0) - 0.5) * s).rgb;
  }

  void main() {
    float w = vWave;
    vec3 base = cover(vUv);
    vec3 shifted = vec3(cover(vUv + w * 0.04).r, cover(vUv + w * 0.01).g, cover(vUv - w * 0.03).b);
    vec3 col = mix(base, shifted, split);

    // Halftone over the portrait box. The sample is unconditional: no
    // texture read under per-pixel branching.
    float cell = mix(ht.x, ht.y, u);
    vec2 g = inkGridPx(vUv, rect.zw, cell);
    vec3 dots = inkDotsPx(g, cell, cover(inkCentrePx(g, rect.zw, cell)));
    // Resolves top-down into the photo from "resolve from"
    float k = inkFront(mix(1.0, ht.w, smoothstep(ht.z, 1.0, u)), vUv.y);
    gl_FragColor = vec4(mix(col, dots, smoothstep(0.0, 1.0, k)), 1.0);
  }
`;function _(e){let t=[];for(let n=0;n<e;n++)for(let r=0;r<e;r++){let[i,a,o,s]=[r/e,(r+1)/e,n/e,(n+1)/e];t.push(i,o,a,o,i,s,i,s,a,o,a,s)}return new Float32Array(t)}function v(e,n){let r=e.querySelector(`img`);if(!r)return null;let a=document.createElement(`canvas`);a.setAttribute(`aria-hidden`,`true`),Object.assign(a.style,{position:`absolute`,inset:`0`,width:`100%`,height:`100%`,pointerEvents:`none`,visibility:`hidden`});let o=a.getContext(`webgl`,{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!o)return null;let s;try{s=i(o,h,g,[`tex`,`rect`,`view`,`aspect`,`amp`,`phase`,`height`,`freq`,`split`,`u`,`ht`])}catch(e){return console.warn(`[portrait-expand]`,e),null}e.after(a);let l=structuredClone(f),u=_(p);o.bindBuffer(o.ARRAY_BUFFER,o.createBuffer()),o.bufferData(o.ARRAY_BUFFER,u,o.STATIC_DRAW),t(o,s.program),o.enableVertexAttribArray(s.aUv),o.vertexAttribPointer(s.aUv,2,o.FLOAT,!1,0,0),o.clearColor(0,0,0,0);let d=!1,v=1;r.decode().then(()=>{v=r.naturalWidth/r.naturalHeight;let e=o.getParameter(o.MAX_TEXTURE_SIZE),t=document.createElement(`canvas`);t.width=Math.min(2048,e),t.height=Math.min(4096,e),t.getContext(`2d`).drawImage(r,0,0,t.width,t.height),o.bindTexture(o.TEXTURE_2D,o.createTexture()),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,t),o.generateMipmap(o.TEXTURE_2D),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR_MIPMAP_LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),d=!0,n()}).catch(e=>console.warn(`[portrait-expand]`,e));let y=1,b=0,x=-1,S=0,C={w:0,h:0,cx:0,cy:0},w=0,T=0,E=0,D=e=>1-e*e*(3-2*e),O=()=>b>.01&&D(x)>.002;function k(e){let t=Math.max(0,Math.min(.1,(e-S)/1e3));e-S>50&&(b*=Math.exp(-t/Math.max(.01,l.settle))),b<.01&&(b=0),A(),E=O()?requestAnimationFrame(k):0}function A(){let e=performance.now();w+=Math.max(0,Math.min(.1,(e-T)/1e3))*l.ripple.waveSpeed,T=e;let t=Math.max(0,x),n=C,i=D(t),c=d&&n.w>.5;if(a.style.visibility=c?`visible`:`hidden`,r.style.opacity=c?`0`:``,!c)return;let{u:f}=s,p=l.ripple,h=l.halftone;o.clear(o.COLOR_BUFFER_BIT),o.uniform1i(f.tex,0),o.uniform4f(f.rect,n.cx-n.w/2,n.cy-n.h/2,n.w,n.h),o.uniform2f(f.view,a.width/y,a.height/y),o.uniform1f(f.aspect,v),o.uniform1f(f.amp,i*m(b/p.speedForFull)),o.uniform1f(f.phase,w),o.uniform1f(f.height,p.height),o.uniform1f(f.freq,p.frequency),o.uniform1f(f.split,p.rgbSplit),o.uniform1f(f.u,t),o.uniform4f(f.ht,h.cellStart,h.cellEnd,h.resolveFrom,h.dotsAtEnd),o.drawArrays(o.TRIANGLES,0,u.length/2)}let j={resize(e,t){y=Math.min(window.devicePixelRatio||1,2),a.width=Math.round(e*y),a.height=Math.round(t*y),o.viewport(0,0,a.width,a.height)},render(e,t){let n=performance.now();if(x>=0){let t=Math.max(.001,(n-S)/1e3),r=Math.min(5,Math.abs(e-x)/t);b+=(r-b)*.25}x=e,S=n,C=t,A(),O()&&!E&&(E=requestAnimationFrame(k))},settings:l,refresh:()=>n()};return new URLSearchParams(location.search).has(`tweak`)&&c(async()=>{let{mountPortraitTweaks:e}=await import(`./portrait-tweaks.DonG42-X.js`);return{mountPortraitTweaks:e}},__vite__mapDeps([0,1])).then(({mountPortraitTweaks:e})=>e(j,f,null)),j}var y=`(Play Reel)`,b=`
.reel-pill::before{content:'';width:0;height:0;border-style:solid;border-width:6px 0 6px 10px;border-color:transparent transparent transparent currentColor}
.reel-pill{position:absolute;left:50%;bottom:calc(32px + env(safe-area-inset-bottom));z-index:5;display:flex;align-items:center;gap:8px;
  padding:12px 20px;border:0;border-radius:999px;background:#141918;color:#f2f4f2;font:700 15px/1 Archivo,sans-serif;
  letter-spacing:.04em;text-transform:uppercase;cursor:pointer;opacity:0;visibility:hidden;transform:translate(-50%,12px);
  transition:opacity .3s ease,transform .3s ease,visibility 0s linear .3s}
.reel-pill.is-on{opacity:1;visibility:visible;transform:translate(-50%,0);transition:opacity .3s ease,transform .3s ease}
.reel-pill:focus-visible,.reel-player__close:focus-visible{outline:2px solid #0fb12a;outline-offset:3px}
.reel-player{position:fixed;inset:0;z-index:100;display:grid;place-items:center;background:rgb(10 12 12/.94);opacity:0;transition:opacity .3s ease}
.reel-player.is-open{opacity:1}
.reel-player video{width:min(92vw,calc(86svh*16/9));aspect-ratio:16/9;background:#000;display:block}
.reel-player__close{position:absolute;top:20px;right:20px;padding:10px 18px;border:0;border-radius:999px;background:#f2f4f2;color:#141918;
  font:700 15px/1 Archivo,sans-serif;letter-spacing:.04em;text-transform:uppercase;cursor:pointer}
`;function x({stage:t,src:n,poster:r,active:i,loop:a}){if(!document.getElementById(`reel-player-css`)){let e=document.createElement(`style`);e.id=`reel-player-css`,e.textContent=b,document.head.append(e)}let o=window.matchMedia(`(hover: hover) and (pointer: fine)`),s=document.createElement(`div`);s.className=`work-tip`,s.setAttribute(`aria-hidden`,`true`),s.style.setProperty(`--tip-size`,String(l.size)),s.innerHTML=`<span class="work-tip__text">${y.split(``).map(e=>`<span class="work-tip__char">${e===` `?`&nbsp;`:e}</span>`).join(``)}</span><span class="work-tip__arrow">→</span>`;let c=[...s.querySelectorAll(`.work-tip__char, .work-tip__arrow`)];document.body.append(s),e.set(s,{autoAlpha:0});let u=!1,d=()=>{u||(u=!0,e.killTweensOf([s,...c]),e.set(s,{autoAlpha:1}),e.fromTo(c,{yPercent:110},{yPercent:0,duration:.5,ease:`expo.out`,stagger:.018}))},f=()=>{u&&(u=!1,e.killTweensOf([s,...c]),e.to(c,{yPercent:-110,duration:.25,ease:`power2.in`,stagger:.01}),e.to(s,{autoAlpha:0,duration:.1,delay:.25}))},p=document.createElement(`button`);p.type=`button`,p.className=`reel-pill`,p.textContent=`Play reel`,p.addEventListener(`click`,e=>{e.stopPropagation(),w()}),t.append(p);let m=!1,h={x:0,y:0,tx:0,ty:0},g=0,_=0,v=e=>{let t=Math.min(.1,Math.max(0,(e-_)/1e3));_=e;let n=l.follow>0?1-Math.exp(-t/l.follow):1;h.x+=(h.tx+l.offsetX-h.x)*n,h.y+=(h.ty+l.offsetY-h.y)*n,s.style.translate=`${h.x.toFixed(1)}px ${h.y.toFixed(1)}px`,g=m?requestAnimationFrame(v):0};t.addEventListener(`pointermove`,e=>{e.pointerType===`mouse`&&(h.tx=e.clientX,h.ty=e.clientY,m||(m=!0,h.x=h.tx+l.offsetX,h.y=h.ty+l.offsetY,_=performance.now(),g||=requestAnimationFrame(v)),x())}),t.addEventListener(`pointerleave`,()=>{m=!1,x()}),t.addEventListener(`click`,e=>{o.matches&&i()&&!e.target.closest(`a, button`)&&w()});function x(){let e=i()&&!S;e&&m&&o.matches?d():f(),p.classList.toggle(`is-on`,e&&!o.matches)}let S=null,C=null;function w(){if(S)return;C=document.activeElement,a?.pause(),S=document.createElement(`div`),S.className=`reel-player`,S.setAttribute(`role`,`dialog`),S.setAttribute(`aria-modal`,`true`),S.setAttribute(`aria-label`,`Showreel`);let e=document.createElement(`video`);e.src=n,r&&(e.poster=r),e.controls=!1,e.setAttribute(`controlsList`,`nodownload noplaybackrate noremoteplayback`),e.disablePictureInPicture=!0,e.addEventListener(`contextmenu`,e=>e.preventDefault()),e.addEventListener(`pause`,()=>{S&&!e.ended&&e.play().catch(()=>{})}),e.playsInline=!0,e.autoplay=!0;let t=document.createElement(`button`);t.type=`button`,t.className=`reel-player__close`,t.textContent=`Close`,t.addEventListener(`click`,E),S.addEventListener(`click`,e=>e.target===S&&E()),e.addEventListener(`ended`,E),S.append(e,t),document.body.append(S),document.documentElement.style.overflow=`hidden`,window.dispatchEvent(new Event(`reelplayer:open`)),requestAnimationFrame(()=>S?.classList.add(`is-open`)),e.play().catch(()=>{}),t.focus(),document.addEventListener(`keydown`,T),x()}function T(e){e.key===`Escape`&&E(),e.key===`Tab`&&S&&(e.preventDefault(),S.querySelector(`button`)?.focus())}function E(){if(!S)return;let e=S;S=null,document.removeEventListener(`keydown`,T),e.querySelector(`video`)?.pause(),e.classList.remove(`is-open`),window.setTimeout(()=>e.remove(),300),document.documentElement.style.overflow=``,window.dispatchEvent(new Event(`reelplayer:close`)),i()&&a?.play().catch(()=>{}),C?.focus?.(),x()}return{update:x,open:w}}var S=.15,C=.42,w=.66,T={left:.205,right:.36},E={left:.68,right:.6},D=87/110,O=1090/613,k=1090,A=.09,j=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),M=(e,t,n)=>e+(t-e)*n,N=(e,t,n)=>j((e-t)/(n-t)),P=e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2;function ee(e){let t=e.querySelector(`[data-about-stage]`),n=e.querySelector(`[data-about-media]`),r=e.querySelector(`[data-about-half="left"]`),i=e.querySelector(`[data-about-half="right"]`),o=e.querySelector(`[data-about-wipe]`),s=e.querySelector(`[data-about-black]`),c=e.querySelector(`[data-about-reel]`);if(!t||!n||!r||!i||!s)return;let l=o?a(o):null,u=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,d=window.matchMedia(`(min-width: 1024px)`),p=u?null:v(n,()=>Z>=0&&X(Z));e.classList.add(`is-scrub`);let m=()=>p?.settings.reel??f.reel,h=!!c&&!u,g=-1;function _(){let t=h?Math.max(0,m().hold):0;t!==g&&(g=t,e.style.height=t?`calc(450lvh + ${t}px)`:``)}_();let y=`off`,b=0,ee=!1,F=!0,I=h?document.createElement(`canvas`):null,L=I?.getContext(`2d`)??null;I&&(I.className=`about-intro__tiles`,I.setAttribute(`aria-hidden`,`true`),c.before(I));let R=1,te={w:0,h:0,cx:0,cy:0},z=0,B=0,V=[],ne=``;function re(e,t,n){let r=`${e}x${t}:${n}`;if(r===ne)return;ne=r;let i=7,a=()=>((i=i*16807%2147483647)-1)/2147483646;V=[];for(let r=0;r<t;r++)for(let t=0;t<e;t++)V.push({i:t,j:r,d:a()*n,z:a(),dx:a()*2-1,dy:a()*2-1});V.sort((e,t)=>t.z-e.z)}function ie(){if(!I||!L||!c)return;L.setTransform(R,0,0,R,0,0),L.clearRect(0,0,H,U);let e=c.videoWidth,t=c.videoHeight;if(!e||c.readyState<2)return;let n=m(),r=te,i=Math.max(2,Math.round(n.cols)),a=Math.max(1,Math.round(i*r.h/r.w)),o=j(n.stagger,0,.95);re(i,a,o);let s=r.w/i,l=r.h/a,u=r.cx-r.w/2,d=r.cy-r.h/2,f=Math.max(r.w/e,r.h/t),p=(r.w-e*f)/2,h=(r.h-t*f)/2;for(let e of V){let t=j((z-e.d)/(1-o));if(t<=0)continue;let r=1-(1-t)**3,i=n.depth*e.z*(1-r),a=1-i*.55,m=u+(e.i+.5)*s+e.dx*n.scatter*s*(1-r),g=d+(e.j+.5)*l+e.dy*n.scatter*l*(1-r),_=Math.round(i*14);L.filter=_>0?`blur(${_}px)`:`none`,L.globalAlpha=Math.min(1,t*3),L.drawImage(c,(e.i*s-p)/f,(e.j*l-h)/f,s/f,l/f,m-s*a/2,g-l*a/2,s*a+.5,l*a+.5)}L.filter=`none`,L.globalAlpha=1}function ae(){ie(),B=y===`tiles`?requestAnimationFrame(ae):0}function oe(e){if(!c||!I||e===y)return;let t=y;if(y=e,se?.update(),window.clearTimeout(b),e!==`off`){F&&=(c.currentTime=m().startAt,!1),c.style.transition=`none`,c.style.visibility=`visible`,c.style.opacity=e===`video`?`1`:`0`,I.style.visibility=e===`tiles`?`visible`:`hidden`,c.play().catch(()=>{}),e===`tiles`&&!B&&(B=requestAnimationFrame(ae));return}I.style.visibility=`hidden`;let n=()=>{c.pause(),c.style.visibility=`hidden`,F=!0};if(t===`video`){let e=m().fadeOut;c.style.transition=`opacity ${e}s ease`,c.style.opacity=`0`,b=window.setTimeout(n,e*1e3+50)}else c.style.opacity=`0`,n()}let se=h?x({stage:t,src:`/reels/about-sound.mp4`,poster:`/reels/about-poster.jpg`,active:()=>y===`video`,loop:c}):null,H=0,U=0,W=0,G=0,K=0,q=[];function J(){r.style.transform=``,i.style.transform=``;let e=t.getBoundingClientRect();H=e.width,U=e.height,W=parseFloat(getComputedStyle(r).fontSize);let n=r.getBoundingClientRect(),a=i.getBoundingClientRect();G=n.right-e.left,K=a.left-e.left;let o=a.top+a.height/2-e.top,s=D*W,c;if(d.matches)c=H/1920*k;else{let e=parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--gutter`))||24;c=H-2*e}q=[{w:0,h:0,cx:H/2,cy:o},{w:s*O,h:s,cx:H/2,cy:o},{w:c,h:c/O,cx:H/2,cy:U/2},{w:H,h:U,cx:H/2,cy:U/2}],l?.resize(H,U),p?.resize(H,U),I&&(R=Math.min(window.devicePixelRatio||1,1.5),I.width=Math.round(H*R),I.height=Math.round(U*R))}function Y(e){let t,n,r;e<=S?[t,n,r]=[q[0],q[1],N(e,0,S)]:e<=C?[t,n,r]=[q[1],q[2],N(e,S,C)]:[t,n,r]=[q[2],q[3],N(e,C,w)];let i=P(r);return{w:M(t.w,n.w,i),h:M(t.h,n.h,i),cx:M(t.cx,n.cx,i),cy:M(t.cy,n.cy,i)}}function ce(e,t){let n=e<=S?T:{left:M(T.left,E.left,P(N(e,S,C))),right:M(T.right,E.right,P(N(e,S,C)))},r=t.cx-t.w/2-n.left*W-G,i=t.cx+t.w/2+n.right*W-K;if(e>=S)return{dl:r,dr:i};let a=P(N(e,0,S)),o=Y(S),s=o.cx-o.w/2-T.left*W-G,c=o.cx+o.w/2+T.right*W-K;return{dl:s*a,dr:c*a}}function X(e){let t=Y(e);n.style.width=`${t.w}px`,n.style.height=`${t.h}px`,n.style.transform=`translate3d(${t.cx-t.w/2}px, ${t.cy-t.h/2}px, 0)`,n.style.visibility=t.w<.5?`hidden`:`visible`,p?.render(N(e,0,w),t);let{dl:a,dr:u}=ce(e,t);r.style.transform=`translate3d(${a}px, 0, 0)`,i.style.transform=`translate3d(${u}px, 0, 0)`;let g=p?.settings.wipe??f.wipe;l?.shape(g);let _=g.start,v=N(e,_,Math.max(_+.01,g.end)),y=v>0&&v<1;if(o&&(o.style.visibility=l&&y?`visible`:`hidden`),l&&y&&l.draw(v),v>=1?(s.style.visibility=`visible`,s.style.clipPath=`none`):!l&&v>0?(s.style.visibility=`visible`,s.style.clipPath=`inset(${(1-P(v))*100}% 0 0 0)`):s.style.visibility=`hidden`,h){!ee&&e>S&&(ee=!0,c.preload=`auto`,c.load());let n=m();z=N(e,n.tilesFrom,Math.max(n.tilesFrom+.01,n.tilesTo));let r=d.matches?t.w:Math.min(t.w,t.h*16/9),i=d.matches?t:{w:r,h:r*9/16,cx:t.cx,cy:t.cy};te=i;let a=z<=0||v>=.97?`off`:z<1?`tiles`:`video`;oe(a),a===`tiles`&&ie(),a!==`off`&&(c.style.width=`${i.w}px`,c.style.height=`${i.h}px`,c.style.transform=`translate3d(${i.cx-i.w/2}px, ${i.cy-i.h/2}px, 0)`)}document.body.classList.toggle(`is-header-dark`,v>=.92)}function le(){_();let t=e.getBoundingClientRect(),n=t.height-U-g,r=-t.top,i=w*n;g>0&&r>=i&&i+g,r>=i+g?r-=g:r>i&&(r=i);let a=n>0?j(r/n):0;return u?[0,S,C,w,1].reduce((e,t)=>Math.abs(t-a)<Math.abs(e-a)?t:e,0):a}let Z=-1,Q=0,$=0,ue=0;function de(e){let t=Math.max(0,Math.min(.1,(e-ue)/1e3));ue=e,Z+=(Q-Z)*(1-Math.exp(-t/A)),Math.abs(Q-Z)<5e-4&&(Z=Q),X(Z),$=Z===Q?0:requestAnimationFrame(de)}function fe(){Q=le(),u||Z<0?(Z=Q,X(Z)):!$&&Q!==Z&&(ue=performance.now(),$=requestAnimationFrame(de))}function pe(){J(),Q=le(),Z=Q,X(Z)}J(),fe(),document.fonts?.ready.then(pe),window.addEventListener(`scroll`,fe,{passive:!0}),window.addEventListener(`resize`,pe),d.addEventListener(`change`,pe)}var F=32,I=32,L=.8,R=.8,te=.12,z=`
  precision highp float;
  attribute vec2 aPosition; // photo uv, top-left origin
  uniform vec2 uSize;       // photo, CSS px
  uniform float uRipple;
  uniform float uTime;
  varying vec2 vUv;
  varying float vWave;

  void main () {
    vUv = aPosition;
    float z = sin((aPosition.y - 0.5) * 6.0 + uTime * 10.0) * uRipple * 3.5;
    vWave = z;
    // Perspective from a camera centred on the photo, 50 units away
    vec2 c = uSize * 0.5;
    vec2 p = c + (aPosition * uSize - c) * (50.0 / (50.0 - z));
    vec2 ndc = (p + ${F}.0) / (uSize + 64.0) * 2.0 - 1.0;
    gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
  }
`,B=`
  precision highp float;
  uniform sampler2D uTex;
  uniform vec2 uCover; // object-fit: cover, as a uv scale
  uniform float uSplit;
  uniform vec2 uSize;
  uniform float uInk;
  varying vec2 vUv;
  varying float vWave;
  ${r}

  void main () {
    vec2 t = 0.5 + (vUv - 0.5) * uCover;
    float w = vWave;
    vec3 base = texture2D(uTex, t).rgb;
    vec3 split = vec3(
      texture2D(uTex, t + w * 0.04).r,
      texture2D(uTex, t + w * 0.01).g,
      texture2D(uTex, t - w * 0.03).b
    );
    vec3 color = mix(base, split, uSplit);
    float ink = inkFront(uInk, vUv.y);
    vec2 g = inkGrid(vUv, uSize, uInk);
    vec3 c = texture2D(uTex, 0.5 + (inkCentre(g, uSize, uInk) - 0.5) * uCover).rgb;
    gl_FragColor = vec4(mix(color, inkDots(g, uInk, c), smoothstep(0., 1., ink)), 1.0);
  }
`,V=e=>e>=1?1:1-2**(-10*e),ne=e=>Math.sin(Math.min(e,1)*Math.PI/2);function re(e){let r=e.querySelector(`img`);if(!r)return null;let i=document.createElement(`canvas`);i.setAttribute(`aria-hidden`,`true`),Object.assign(i.style,{position:`absolute`,top:`-${F}px`,left:`-${F}px`,width:`calc(100% + 64px)`,height:`calc(100% + 64px)`,pointerEvents:`none`,visibility:`hidden`});let a=i.getContext(`webgl`,{premultipliedAlpha:!0,antialias:!0,alpha:!0});if(!a)return null;let o=(e,t)=>{let n=a.createShader(e);if(a.shaderSource(n,t),a.compileShader(n),!a.getShaderParameter(n,a.COMPILE_STATUS))throw Error(a.getShaderInfoLog(n)??`compile failed`);return n},s=a.createProgram();try{if(a.attachShader(s,o(a.VERTEX_SHADER,z)),a.attachShader(s,o(a.FRAGMENT_SHADER,B)),a.bindAttribLocation(s,0,`aPosition`),a.linkProgram(s),!a.getProgramParameter(s,a.LINK_STATUS))throw Error(a.getProgramInfoLog(s)??`link failed`)}catch(e){return console.warn(`[photo-ripple]`,e),null}let c=e=>a.getUniformLocation(s,e),l=[];for(let e=0;e<=I;e++)for(let t=0;t<=I;t++)l.push(t/I,e/I);let u=[];for(let e=0;e<I;e++)for(let t=0;t<I;t++){let n=e*33+t;u.push(n,n+1,n+I+1,n+1,n+I+2,n+I+1)}a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ARRAY_BUFFER,new Float32Array(l),a.STATIC_DRAW),a.bindBuffer(a.ELEMENT_ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ELEMENT_ARRAY_BUFFER,new Uint16Array(u),a.STATIC_DRAW),a.vertexAttribPointer(0,2,a.FLOAT,!1,0,0),a.enableVertexAttribArray(0);let d=a.createTexture();a.bindTexture(a.TEXTURE_2D,d),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE),a.useProgram(s),a.uniform1i(c(`uTex`),0),a.uniform1f(c(`uSplit`),te),t(a,s);let f=``,p=0,m=0,h=0,g=-1,_=()=>g<L?V(g/L):g<1.6?1-ne((g-L)/R):0,v=e=>{i.style.visibility=e?`visible`:`hidden`,r.style.visibility=e?`hidden`:``},y=t=>{let o=Math.min(Math.max(0,(t-m)/1e3),.25);if(m=t,h+=o,g+=o,g>=1.6){g=-1,p=0,v(!1);return}let[s,l]=[e.offsetWidth,e.offsetHeight],d=Math.min(window.devicePixelRatio||1,2),f=Math.round((s+64)*d),b=Math.round((l+64)*d);(i.width!==f||i.height!==b)&&([i.width,i.height]=[f,b]),a.viewport(0,0,f,b),a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT),a.uniform2f(c(`uSize`),s,l);let[x,S]=[r.naturalWidth/r.naturalHeight,s/l];a.uniform2f(c(`uCover`),x>S?S/x:1,x>S?1:x/S),a.uniform1f(c(`uRipple`),_()),a.uniform1f(c(`uInk`),n(g)),a.uniform1f(c(`uTime`),h),a.drawElements(a.TRIANGLES,u.length,a.UNSIGNED_SHORT,0),v(!0),p=requestAnimationFrame(y)};return e.append(i),{ripple(){r.complete&&r.naturalWidth&&(r.currentSrc!==f&&(a.bindTexture(a.TEXTURE_2D,d),a.texImage2D(a.TEXTURE_2D,0,a.RGBA,a.RGBA,a.UNSIGNED_BYTE,r),f=r.currentSrc),g=0,p||=(m=performance.now(),requestAnimationFrame(y)))}}}e.registerPlugin(u,d);var ie=d.create(`osmo-ease`,`0.625, 0.05, 0, 1`),ae=.6,oe=1.5,se=.75,H=200/70,U=.5,W=.4,G=1.6,K=5,q=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),J=(e,t,n)=>q((e-t)/(n-t)),Y=e=>1-(1-e)**2;function ce(t,n=structuredClone(o)){let r=t.querySelector(`[data-about-stage-story]`),i=[...t.querySelectorAll(`[data-about-section]`)];if(!r||!i.length)return null;let a=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,l=getComputedStyle(document.documentElement).getPropertyValue(`--white`).trim()||`#fff`;t.classList.add(`is-story`);let d=window.innerHeight,f=0,p=!1,m=e=>{let t=s(`about-goo`);return{ink:t,filter:t.filter,ending:e}},h=e=>{let t=e.fx===`goo-1`?n.gooFade:n.gooTitles,r=e.goo?.ending?n.gooEnding:null;return{duration:r?r.duration:t.duration,peak:t.blur*(r?r.blur:1),contrast:t.contrast,threshold:t.threshold,slide:`slide`in t?t.slide:0}};function g(e,t){let{peak:r,contrast:i,threshold:a}=h(e);e.goo.ink.set(t,e.em,{blur:r,contrast:i,threshold:a},n.inkEdge)}let _=t=>t.fx===`words-rise`?{opacity:0,y:se*t.em}:t.fx===`cascade-chars`?{opacity:0,y:-2*t.em,rotation:-15}:t.fx===`magnetic`?{opacity:0,x:()=>e.utils.random(-5,K)*t.em,y:()=>e.utils.random(-5,K)*t.em,rotation:()=>e.utils.random(-90,90)}:{yPercent:110},v=e=>e.fx===`words-rise`?{opacity:1,y:0}:e.fx===`cascade-chars`||e.fx===`magnetic`?{opacity:1,x:0,y:0,rotation:0}:{yPercent:0},y=0,b=i.map(t=>{let n=parseFloat(t.dataset.len??`1`),r=t.hasAttribute(`data-flow`),i=r||t.hasAttribute(`data-no-exit`),o={el:t,start:y,len:n,last:i,flow:r,hl:(e=>{let t=e?.split(` `).map(Number);return t?.length===2?t:null})(t.querySelector(`[data-hl]`)?.dataset.hl),key:t.dataset.hold===`approach`||t.dataset.hold===`beyond`?t.dataset.hold:null,hold:0,hlAt:0,content:[...t.querySelectorAll(`[data-content]`)],blocks:[],highlight:null,photos:[],shownPhoto:-1};return r||(y+=n+(i?0:parseFloat(t.dataset.rest??String(ae)))),o.photos=[...t.querySelectorAll(`[data-photo-trigger]`)].map(e=>({el:e,rot:parseFloat(e.dataset.rot??`0`),trigger:e.dataset.photoTrigger.toLowerCase(),word:-1,fx:a?null:re(e)})),t.querySelectorAll(`[data-fx]`).forEach(t=>{let n=t.dataset.fx,r={el:t,fx:n,cue:parseFloat(t.dataset.cue??`0`),view:parseFloat(t.dataset.cue??`0`),at:parseFloat(t.dataset.fxAt??`0`),span:parseFloat(t.dataset.span??`0.5`),em:parseFloat(getComputedStyle(t).fontSize),pieces:[],goo:n===`goo-1`||n===`goo-2`?m(t.dataset.goo===`ending`):null,holdAt:null,scrub:{p:0,to:0},scrubTl:null,pin:null,shown:!1,tl:null};o.blocks.push(r);let i=t.hasAttribute(`data-highlight`),a=n===`mask-words`,s=n===`scrub-lines`,c=n===`scrub-mask`,l=n===`cascade-chars`||n===`magnetic`,d=a||n===`words-rise`;(s||c||d||l||i)&&u.create(t,{type:s?`lines`:a||c?`lines,words`:l?`words,chars`:`words`,mask:a||c?`lines`:void 0,linesClass:`split-line`,wordsClass:`split-word`,charsClass:`split-char`,autoSplit:!0,onSplit(n){if(r.em=parseFloat(getComputedStyle(t).fontSize),s)r.pieces=n.lines,C(r);else if(c){let t=r.scrubTl?.progress()??0;r.scrubTl?.kill(),r.pieces=n.lines,r.scrubTl=e.timeline({paused:!0}).from(r.pieces,{yPercent:120,stagger:.1,duration:.5,ease:`power1.out`}).progress(t)}else(d||l)&&(r.pieces=l?n.chars:n.words,e.set(r.pieces,r.shown?v(r):_(r)));i&&S(o,r,n.words)}})}),o});function x(e,t,n){let r=e.highlight.tl.duration(),i=e.photos.filter(e=>e.word>=0).map(e=>Math.min(1,(e.word*.1+.27)/r)).sort((e,t)=>e-t),a=n-i.length*300;if(!i.length||a<=0)return t;let o=t*n,s=0;for(let e of i){let t=e*a+s;if(o<t)break;if(o<t+300)return e;s+=300}return Math.min(1,(o-s)/a)}function S(t,n,r){t.highlight?.tl.kill(),t.highlight={block:n,words:r,tl:e.timeline({paused:!0}).to(r,{color:l,stagger:.1})};let i=e=>(e.textContent??``).toLowerCase().replace(/[^a-z]/g,``);t.photos.forEach(e=>e.word=r.findIndex(t=>i(t)===e.trigger)),p&&N()}function C(e){let t=e.pieces.length;e.pieces.forEach((n,r)=>{let i=t>1?r*.5/(t-1):0,o=Y(J(e.scrub.p,i,i+U)),s=a?0:(1-o)*H*e.em*(r%2?1:-1);n.style.opacity=String(o),n.style.transform=`translate3d(${s.toFixed(1)}px, 0, 0)`})}function w(e){e.tl?.kill(),e.tl=null,e.el.style.filter=``}function T(e,t,n){let{peak:r,duration:i,slide:a}=h(t),o={v:0},s=()=>g(t,o.v),c=()=>t.el.style.filter=t.goo.filter,l=()=>t.el.style.filter=``;if(n===`goo-1`)e.fromTo(o,{v:r*t.em},{v:0,duration:i,ease:`power1.out`,onStart:c,onUpdate:s,onComplete:l},0);else{let n=i/2;e.fromTo(o,{v:0},{v:r*t.em,duration:n,ease:`none`,onStart:c,onUpdate:s},0),e.to(o,{v:0,duration:n,ease:`none`,onUpdate:s,onComplete:l},n),e.fromTo(t.el,{"--fx-x":`${-a*t.em}px`},{"--fx-x":`0px`,duration:i,ease:`power2.inOut`},0)}e.fromTo(t.el,{opacity:0},{opacity:1,duration:i,ease:`none`},0)}function E(e,t,n){let{peak:r,duration:i,slide:a}=h(t),o={v:0};t.el.style.filter=t.goo.filter,e.fromTo(o,{v:0},{v:r*t.em,duration:i,ease:`power1.in`,onUpdate:()=>g(t,o.v)},0),n===`goo-2`&&e.to(t.el,{"--fx-x":`${a*t.em}px`,duration:i,ease:`power2.inOut`},0),e.to(t.el,{opacity:0,duration:i,ease:`none`,onComplete:()=>t.el.style.filter=``},0)}function D(t){w(t),t.shown=!0,e.set(t.el,{"--fx-x":`0px`,"--fx-s":1});let n=e.timeline({delay:t.at});if(t.tl=n,a)t.pieces.length&&t.fx!==`scrub-lines`&&e.set(t.pieces,v(t)),n.fromTo(t.el,{opacity:0},{opacity:1,duration:W,ease:`none`});else switch(t.fx){case`goo-1`:case`goo-2`:T(n,t,t.fx);break;case`stack`:case`scrub-lines`:case`scrub-mask`:case`plain`:e.set(t.el,{opacity:1});break;default:{e.set(t.el,{opacity:1});let r=t.fx===`words-rise`?{duration:.5,ease:`power2.out`,stagger:.06}:t.fx===`cascade-chars`?{duration:.5,ease:`back.out(1.4)`,stagger:{amount:G,from:`start`}}:t.fx===`magnetic`?{duration:1,ease:`power3.out`,stagger:.02}:{duration:.6,ease:ie,stagger:.06};n.fromTo(t.pieces,_(t),{...v(t),...r})}}}function O(t){w(t),t.shown=!1;let n=e.timeline();t.tl=n,a?n.to(t.el,{opacity:0,duration:W,ease:`none`}):t.pin&&(t.fx===`goo-1`||t.fx===`goo-2`)?E(n,t,t.fx):n.fromTo(t.el,{filter:`blur(0px)`},{opacity:0,filter:`blur(20px)`,"--fx-s":.9,duration:oe,ease:`power2.in`})}function k(t){e.killTweensOf(t.el),a?e.fromTo(t.el,{opacity:0},{opacity:1,duration:W,ease:`none`}):(e.fromTo(t.el,{opacity:1,yPercent:40,rotation:t.rot,clipPath:`inset(100% 0% 0% 0%)`},{yPercent:0,clipPath:`inset(0% 0% 0% 0%)`,duration:1.1,ease:`expo.inOut`,onComplete:()=>t.el.style.clipPath=`none`}),t.fx?.ripple())}function A(t){e.killTweensOf(t.el),a?e.to(t.el,{opacity:0,duration:W,ease:`none`}):e.fromTo(t.el,{clipPath:t.el.style.clipPath===`none`?`inset(0% 0% 0% 0%)`:t.el.style.clipPath},{yPercent:40,clipPath:`inset(100% 0% 0% 0%)`,duration:.8,ease:`expo.inOut`})}function j(e,t){for(let n=e.shownPhoto+1;n<=t;n++)k(e.photos[n]);for(let n=e.shownPhoto;n>t;n--)A(e.photos[n]);e.shownPhoto=t}function M(){d=r.offsetHeight||window.innerHeight,f=t.getBoundingClientRect().top+window.scrollY;let e=e=>e.el.querySelector(`.about-sec__frame`)??e.el;b.forEach(e=>e.key&&e.el.style.setProperty(`--hold`,String(n[e.key].hold))),b.forEach(e=>e.key===`beyond`&&e.el.style.setProperty(`--hold-extra`,`${e.photos.length*300}px`)),b.forEach(t=>{if(!t.flow)return;let r=t.el.getBoundingClientRect().top+window.scrollY,i=e(t);t.start=(r-f-d)/d,t.len=t.el.offsetHeight/d+1,t.hold=t.el.hasAttribute(`data-hold`)?Math.max(0,t.el.offsetHeight-i.offsetHeight)/d:0;let a=i.getBoundingClientRect().top,o=e=>(e.getBoundingClientRect().top-a)/d;t.blocks.forEach(e=>e.cue=o(e.el)+e.view),t.hl&&t.highlight&&(t.hlAt=o(t.highlight.block.el));let s=t.blocks.filter(e=>e.fx===`scrub-mask`),{revealFrom:c,revealTo:l}=n.approach;s.forEach((e,n)=>{let r=(l-c)/s.length;e.holdAt=t.key===`approach`&&t.hold>0?[c+n*r,c+(n+1)*r]:null})});let i=t=>{if(!t?.content.length)return null;let n=e(t).getBoundingClientRect().top,r=t.el.getBoundingClientRect().top+window.scrollY,i=Math.max(...t.content.map(e=>e.getBoundingClientRect().bottom-n));return(r+t.hold*d+i-f)/d};b.forEach((e,t)=>{let n=i(b[t-1]),r=i(e);e.blocks.forEach(e=>{e.pin=e.el.hasAttribute(`data-pin`)&&n!==null&&r!==null?{from:n,to:r}:null})})}function N(){let t=(window.scrollY-f)/d;b.forEach(r=>{let i=t-r.start,o=i>=0&&(r.last||i<r.len);r.el.classList.toggle(`is-active`,o),r.blocks.forEach(n=>{let s=n.pin?t>=n.pin.from&&t<n.pin.to:o&&(n.fx===`scrub-mask`||i>=n.cue);if(s!==n.shown&&(s?D:O)(n),n.fx===`stack`&&!a){let e=(1-Y(J(i,n.cue,n.cue+n.span)))*d;n.el.style.transform=`translate3d(0, ${e.toFixed(1)}px, 0)`}if(n.fx===`scrub-mask`&&n.scrubTl){let[e,t]=n.holdAt?[1+n.holdAt[0]*r.hold,1+n.holdAt[1]*r.hold]:[n.cue,n.cue+n.el.offsetHeight/d];n.scrubTl.progress(a?1:J(i,e,t))}if(n.fx===`scrub-lines`){let t=J(i,n.cue,n.cue+n.span);t!==n.scrub.to&&(n.scrub.to=t,e.to(n.scrub,{p:t,duration:+!a,ease:`power3`,overwrite:!0,onUpdate:()=>C(n)}))}});let s=r.highlight;if(!s)return;let[c,l]=r.hold>0&&r.key===`beyond`?[1+n.beyond.highlightFrom*r.hold,1+n.beyond.highlightTo*r.hold]:r.hl?[r.hlAt+r.hl[0],r.hlAt+r.hl[1]]:[s.block.cue+.1,r.len-.4],u=J(i,c,l);if(s.tl.progress(r.key===`beyond`&&r.photos.length?x(r,u,(l-c)*d):u),!r.photos.length)return;let f=s.tl.time(),p=-1;o&&s.block.shown&&r.photos.forEach((e,t)=>e.word>=0&&f>=e.word*.1+.25&&(p=t)),j(r,p)})}t.style.setProperty(`--story-len`,String(y)),p=!0,M(),N(),window.addEventListener(`scroll`,N,{passive:!0}),window.addEventListener(`resize`,()=>{M(),N()}),document.fonts?.ready.then(()=>{M(),N()}),window.addEventListener(`load`,()=>{M(),N()});let P={starts:()=>b.map(e=>f+e.start*d),motion:n,refresh(){M(),N()},replayGoo(){b.forEach(e=>e.blocks.forEach(e=>{e.goo&&e.shown&&D(e)}))}};return new URLSearchParams(location.search).has(`tweak`)&&c(async()=>{let{mountAboutTweaks:e}=await import(`./about-tweaks.BVovlHcT.js`);return{mountAboutTweaks:e}},__vite__mapDeps([2,1])).then(({mountAboutTweaks:e})=>e(P,o,null)),P}var X=[15/255,177/255,42/255],le=1/2.184,Z=1,Q=.5,$=1.1,ue=32,de=`
  attribute vec2 aUv;    // plane uv, three.js convention (0,0 bottom left)
  uniform vec2 uView;    // canvas, CSS px
  uniform vec2 uPos;     // plane centre, CSS px from the top left
  uniform vec2 uSize;    // plane size, CSS px
  uniform vec2 uOffset;  // drag offset, CSS px (y up)
  varying vec2 vUv;
  void main() {
    vUv = aUv;
    // The demo's deformationCurve: bow the plane against the drag
    vec2 p = (aUv - 0.5) * uSize;
    p.x += sin(aUv.y * 3.14159265) * uOffset.x;
    p.y += sin(aUv.x * 3.14159265) * uOffset.y;
    vec2 px = vec2(uPos.x + p.x, uPos.y - p.y);
    vec2 ndc = px / uView * 2.0 - 1.0;
    gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
  }
`,fe=`
  precision highp float;
  uniform sampler2D uTexture;
  uniform vec2 uTextureSize;
  uniform vec2 uElementSize;
  uniform vec3 uFillColor;
  uniform float uProgress;
  uniform float uTime;
  uniform float uAlpha;
  uniform vec2 uShift;   // red channel shift, in uv (the demo's uOffset)
  uniform float uInk;    // halftone: 1 all dots, 0 the photo
  varying vec2 vUv;
  ${r}

  float hashwithoutsine12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * .1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  // Classic Perlin 2D noise, Stefan Gustavson
  vec2 fade(vec2 t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }
  vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  float cnoise(vec2 P) {
    vec4 Pi = floor(P.xyxy) + vec4(0.0, 0.0, 1.0, 1.0);
    vec4 Pf = fract(P.xyxy) - vec4(0.0, 0.0, 1.0, 1.0);
    Pi = mod(Pi, 289.0);
    vec4 ix = Pi.xzxz;
    vec4 iy = Pi.yyww;
    vec4 fx = Pf.xzxz;
    vec4 fy = Pf.yyww;
    vec4 i = permute(permute(ix) + iy);
    vec4 gx = 2.0 * fract(i * 0.0243902439) - 1.0;
    vec4 gy = abs(gx) - 0.5;
    vec4 tx = floor(gx + 0.5);
    gx = gx - tx;
    vec2 g00 = vec2(gx.x, gy.x);
    vec2 g10 = vec2(gx.y, gy.y);
    vec2 g01 = vec2(gx.z, gy.z);
    vec2 g11 = vec2(gx.w, gy.w);
    vec4 norm = 1.79284291400159 - 0.85373472095314 *
      vec4(dot(g00, g00), dot(g01, g01), dot(g10, g10), dot(g11, g11));
    g00 *= norm.x;
    g01 *= norm.y;
    g10 *= norm.z;
    g11 *= norm.w;
    float n00 = dot(g00, vec2(fx.x, fy.x));
    float n10 = dot(g10, vec2(fx.y, fy.y));
    float n01 = dot(g01, vec2(fx.z, fy.z));
    float n11 = dot(g11, vec2(fx.w, fy.w));
    vec2 fade_xy = fade(Pf.xy);
    vec2 n_x = mix(vec2(n00, n01), vec2(n10, n11), fade_xy.x);
    float n_xy = mix(n_x.x, n_x.y, fade_xy.y);
    return 2.3 * n_xy;
  }

  float cubicInOut(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 0.5 * pow(2.0 * t - 2.0, 3.0) + 1.0;
  }
  float parabola(float x, float k) { return pow(4. * x * (1. - x), k); }

  // Plane uv → texture uv: cover, then the reveal's stretch
  vec2 texUv(vec2 p, float dt) {
    vec2 uv = p - vec2(0.5);
    float aspect1 = uTextureSize.x / uTextureSize.y;
    float aspect2 = uElementSize.x / uElementSize.y;
    if (aspect1 > aspect2) { uv *= vec2(aspect2 / aspect1, 1.); }
    else { uv *= vec2(1., aspect1 / aspect2); }
    uv += vec2(0.5);
    uv.y = 1. - (1. - uv.y) * (1. - dt * 0.3);
    return uv;
  }

  void main() {
    // Variation 2 (uType 1)
    float hash = hashwithoutsine12(vUv * 1000. + floor(uTime * 3.) * 0.1);
    vec3 fillColor = uFillColor + (vec3(hash) - vec3(0.5)) * 0.2;
    float n = (cnoise(vUv * vec2(35., 1.)) + 1.) * 0.5;
    float dt = parabola(cubicInOut(uProgress), 1.);
    vec2 distUV = texUv(vUv, dt);

    // Motion Hover: the red channel trails by the drag offset
    vec3 image = vec3(texture2D(uTexture, distUV + uShift).r, texture2D(uTexture, distUV).gb);

    // Ink halftone (ink-halftone.ts); the cell size follows uInk itself
    float ink = inkFront(uInk, 1. - vUv.y);
    vec2 g = inkGrid(vUv, uElementSize, uInk);
    vec3 c = texture2D(uTexture, texUv(inkCentre(g, uElementSize, uInk), dt)).rgb;
    image = mix(image, inkDots(g, uInk, c), smoothstep(0., 1., ink));

    // Done: the band's width is 0 here and smoothstep(1, 1, x) is undefined
    if (uProgress >= 1.) {
      gl_FragColor = vec4(image * uAlpha, uAlpha);
      return;
    }

    float w = dt;
    float maskvalue = smoothstep(1. - w, 1., vUv.y + mix(-w / 2., 1. - w / 2., cubicInOut(uProgress)));
    float mask = maskvalue + maskvalue * n;
    float final = smoothstep(1., 1. + 0.01, mask);
    float final1 = smoothstep(1., 1. + 0.01, mask + 0.5);
    if (final1 == 0.) discard;

    vec3 color = mix(fillColor, image, final);
    gl_FragColor = vec4(color * uAlpha, uAlpha);
  }
`;function pe(e){let t=[];for(let n=0;n<e;n++)for(let r=0;r<e;r++){let[i,a,o,s]=[r/e,(r+1)/e,n/e,(n+1)/e];t.push(i,o,a,o,i,s,i,s,a,o,a,s)}return new Float32Array(t)}function me(r,a){if(!a.length||!window.matchMedia(`(hover: hover) and (pointer: fine)`).matches||window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let o=document.createElement(`canvas`);o.className=`service-hover`,o.setAttribute(`aria-hidden`,`true`);let s=o.getContext(`webgl`,{alpha:!0,premultipliedAlpha:!0,antialias:!0});if(!s)return;let c;try{c=i(s,de,fe,[`uView`,`uPos`,`uSize`,`uOffset`,`uTexture`,`uTextureSize`,`uElementSize`,`uFillColor`,`uProgress`,`uTime`,`uAlpha`,`uShift`,`uInk`])}catch(e){console.warn(`[service-hover]`,e);return}r.prepend(o);let l=pe(ue);s.bindBuffer(s.ARRAY_BUFFER,s.createBuffer()),s.bufferData(s.ARRAY_BUFFER,l,s.STATIC_DRAW),s.useProgram(c.program),s.enableVertexAttribArray(c.aUv),s.vertexAttribPointer(c.aUv,2,s.FLOAT,!1,0,0),s.enable(s.BLEND),s.blendFunc(s.ONE,s.ONE_MINUS_SRC_ALPHA),s.clearColor(0,0,0,0),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!0),s.uniform3fv(c.u.uFillColor,X),t(s,c.program),s.uniform1i(c.u.uTexture,0);let u=a.map(({src:e})=>{let t={tex:null,w:1,h:1},n=new Image;return n.decoding=`async`,n.src=e,n.decode().then(()=>{t.tex=s.createTexture(),s.bindTexture(s.TEXTURE_2D,t.tex),s.texImage2D(s.TEXTURE_2D,0,s.RGBA,s.RGBA,s.UNSIGNED_BYTE,n),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE),[t.w,t.h]=[n.naturalWidth,n.naturalHeight]}).catch(e=>console.warn(`[service-hover]`,e)),t}),d=0,f=0,p=1,m={x:0,y:0},h={x:0,y:0},g={from:0,to:0,at:0},_=-1/0,v=e=>{let t=Math.min(1,(e-g.at)/1e3/Q);return g.from+(g.to-g.from)*(1-(1-t)**4)},y=e=>{let t=performance.now();Object.assign(g,{from:v(t),to:e,at:t})},b=e=>e-g.at<Q*1e3,x=-1,S=0,C=0,w=0;function T(){let e=o.getBoundingClientRect();[d,f]=[e.width,e.height],p=Math.min(window.devicePixelRatio||1,2),o.width=Math.round(d*p),o.height=Math.round(f*p),s.viewport(0,0,o.width,o.height)}function E(e){C+=w?Math.min(.1,(e-w)/1e3):0,w=e,s.clear(s.COLOR_BUFFER_BIT);let t=u[x],r=v(e),i=(e-_)/1e3,a=Math.min(1,Math.max(0,i/$)),o=n(i);if(t?.tex&&r>.001){let e=f*le,n=e*(t.w/t.h),i=(h.x-m.x)*-.25,u=-(h.y-m.y)*-.25,p=c.u;s.bindTexture(s.TEXTURE_2D,t.tex),s.uniform2f(p.uView,d,f),s.uniform2f(p.uPos,h.x,h.y),s.uniform2f(p.uSize,n,e),s.uniform2f(p.uOffset,i,u),s.uniform2f(p.uShift,i/e,u/e),s.uniform2f(p.uTextureSize,t.w,t.h),s.uniform2f(p.uElementSize,n,e),s.uniform1f(p.uProgress,a),s.uniform1f(p.uInk,o),s.uniform1f(p.uTime,C),s.uniform1f(p.uAlpha,r),s.drawArrays(s.TRIANGLES,0,l.length/2)}S=r>.001||b(e)?requestAnimationFrame(E):0}let D=()=>{S||=(w=0,requestAnimationFrame(E))};function O(t,n=!1){let r=o.getBoundingClientRect();m.x=t.clientX-r.left,m.y=t.clientY-r.top,n?e.set(h,{x:m.x,y:m.y}):e.to(h,{x:m.x,y:m.y,duration:Z,ease:`power4.out`,overwrite:!0})}a.forEach(({el:e},t)=>{e.addEventListener(`pointerenter`,e=>{let n=v(performance.now())<.01;O(e,n),(t!==x||n)&&(x=t,_=performance.now()),y(1),D()})}),r.addEventListener(`pointermove`,e=>{x>=0&&g.to>0&&O(e)});let k=()=>{y(0),D()};a[0].el.parentElement.addEventListener(`pointerleave`,k),new MutationObserver(()=>{!r.classList.contains(`is-active`)&&g.to>0&&k()}).observe(r,{attributes:!0,attributeFilter:[`class`]}),T(),window.addEventListener(`resize`,T)}export{ce as n,ee as r,me as t};