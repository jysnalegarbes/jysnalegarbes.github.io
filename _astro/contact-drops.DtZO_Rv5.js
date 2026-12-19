import{t as e}from"./gsap.CvDoa17S.js";import{t}from"./SplitText.D2RYeBm1.js";import{t as n}from"./contact-drops.3vfH8-sH.js";e.registerPlugin(t);var r=`
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`,i=`
precision highp float;
uniform vec2 u_res, u_mouse, u_center;
uniform float u_time, u_grow, u_burst, u_size, u_gloss, u_follow;
uniform vec3 u_bg, u_ink, u_green;

// Field and its gradient from 6 drops (5 drifting + the cursor's)
void drop(vec2 p, vec2 c, float r, inout float f, inout vec2 g) {
  vec2 d = p - c;
  float q = dot(d, d) + 1e-4;
  f += r * r / q;
  g += -2.0 * r * r * d / (q * q);
}

void main() {
  float asp = u_res.x / u_res.y;
  vec2 p = gl_FragCoord.xy / u_res.y;
  vec2 centre = vec2(asp * u_center.x, u_center.y);
  vec2 m = u_mouse / u_res.y;
  float t = u_time * 0.35;
  float R = 0.085 * u_size * u_grow;
  float spread = 0.26 + u_burst * 0.5;

  float f = 0.0;
  vec2 g = vec2(0.0);
  for (int i = 0; i < 5; i++) {
    float k = float(i);
    vec2 orbit = vec2(cos(t * (0.7 + k * 0.13) + k * 1.9) * asp * 0.55, sin(t * (0.9 + k * 0.11) + k * 2.7)) * spread;
    drop(p, centre + orbit, R * (0.8 + 0.25 * sin(k * 3.1)), f, g);
  }
  drop(p, mix(centre, m, u_follow), R * 1.25, f, g);

  float inside = smoothstep(0.96, 1.04, f);
  // Light it like wet ink: normal from the field's slope
  vec3 n = normalize(vec3(-g * 0.02, 1.0));
  vec3 l = normalize(vec3(-0.5, 0.6, 0.8));
  float spec = pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 28.0) * u_gloss;
  vec3 ink = u_ink + spec * 0.9;
  // A thin green rim (wide, it turns pink under the inverted text)
  ink = mix(ink, u_green, (1.0 - smoothstep(1.0, 1.1, f)) * 0.75 * u_gloss);
  gl_FragColor = vec4(mix(u_bg, ink, inside), 1.0);
}`,a=(e,t)=>{let n=getComputedStyle(document.documentElement).getPropertyValue(e).trim()||t,r=parseInt(n.replace(`#`,``),16);return[(r>>16&255)/255,(r>>8&255)/255,(r&255)/255]};function o(o,{scoped:s=!1,manual:c=!1,center:l=[.5,.5]}={}){let u=structuredClone(n),d=u,f=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,p=document.createElement(`canvas`);p.className=`contact__gl`,p.setAttribute(`aria-hidden`,`true`),o.prepend(p);let m=p.getContext(`webgl`,{alpha:!1,antialias:!1});if(!m)return p.remove(),null;let h=(e,t)=>{let n=m.createShader(e);return m.shaderSource(n,t),m.compileShader(n),m.getShaderParameter(n,m.COMPILE_STATUS)||console.error(m.getShaderInfoLog(n)),n},g=m.createProgram();m.attachShader(g,h(m.VERTEX_SHADER,r)),m.attachShader(g,h(m.FRAGMENT_SHADER,i)),m.linkProgram(g),m.useProgram(g),m.bindBuffer(m.ARRAY_BUFFER,m.createBuffer()),m.bufferData(m.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),m.STATIC_DRAW);let _=m.getAttribLocation(g,`a_pos`);m.enableVertexAttribArray(_),m.vertexAttribPointer(_,2,m.FLOAT,!1,0,0);let v=e=>m.getUniformLocation(g,e);m.uniform3fv(v(`u_bg`),a(`--bg`,`#e1e8e8`)),m.uniform3fv(v(`u_ink`),a(`--black`,`#141918`)),m.uniform3fv(v(`u_green`),a(`--green`,`#0fb12a`)),m.uniform2f(v(`u_center`),l[0],l[1]),o.classList.add(`has-drops`);let y=1,b=()=>{y=Math.min(2,window.devicePixelRatio||1),p.width=Math.max(1,Math.round(p.clientWidth*y)),p.height=Math.max(1,Math.round(p.clientHeight*y))};b(),window.addEventListener(`resize`,b);let x={x:innerWidth/2,y:innerHeight/2,tx:innerWidth/2,ty:innerHeight/2};window.addEventListener(`pointermove`,e=>{let t=s?p.getBoundingClientRect():null;x.tx=e.clientX-(t?.left??0),x.ty=e.clientY-(t?.top??0)},{passive:!0});let S={grow:+!!f,burst:0},C=0,w=performance.now(),T=!s&&!c,E=0,D=e=>{if(E=0,!T)return;let t=Math.min(.1,Math.max(0,(e-w)/1e3));w=e;let n=1-Math.exp(-t/.25);x.x+=(x.tx-x.x)*n,x.y+=(x.ty-x.y)*n,f||(C+=t*d.speed),m.viewport(0,0,p.width,p.height),m.uniform2f(v(`u_res`),p.width,p.height),m.uniform2f(v(`u_mouse`),x.x*y,p.height-x.y*y),m.uniform1f(v(`u_time`),C),m.uniform1f(v(`u_grow`),S.grow),m.uniform1f(v(`u_burst`),S.burst),m.uniform1f(v(`u_size`),d.size*(p.clientWidth<1024?.8:1)),m.uniform1f(v(`u_gloss`),d.gloss),m.uniform1f(v(`u_follow`),f?0:d.follow),m.drawArrays(m.TRIANGLE_STRIP,0,4),E=requestAnimationFrame(D)};if(E=requestAnimationFrame(D),o.addEventListener(`click`,t=>{t.target.closest(`a, button`)||f||(e.killTweensOf(S,`burst`),e.timeline().to(S,{burst:1,duration:.35,ease:`power3.out`}).to(S,{burst:0,duration:2.2,ease:`elastic.out(1, 0.4)`}))}),!f&&!c){let n=o.querySelectorAll(`[data-drops-pill]`),r=o.querySelectorAll(`[data-drops-fade]`);e.set([n,r],{opacity:0});let i=()=>{let i=[...o.querySelectorAll(`[data-drops-split]`)].flatMap(e=>t.create(e,{type:`lines`,mask:`lines`}).lines);e.timeline({delay:.1}).to(S,{grow:1,duration:1.8,ease:`elastic.out(1, 0.55)`},0).from(i,{yPercent:110,duration:1.1,ease:`expo.out`,stagger:.1},.25).fromTo(n,{y:20,opacity:0},{y:0,opacity:1,duration:.8,ease:`back.out(1.7)`,stagger:.06},.7).to(r,{opacity:1,duration:.8},1)};if(!s)document.fonts.ready.then(i);else{let e=!1;new IntersectionObserver(([t],n)=>{t.isIntersecting&&!e&&(e=!0,n.disconnect(),document.fonts.ready.then(i))},{threshold:.4}).observe(o)}}return s&&new IntersectionObserver(([e])=>{T=e.isIntersecting,T&&!E&&(w=performance.now(),E=requestAnimationFrame(D))}).observe(o),{settings:u,refresh:b,show:()=>{b(),T=!0,E||=(w=performance.now(),requestAnimationFrame(D)),!f&&(e.killTweensOf(S,`grow`),e.fromTo(S,{grow:0},{grow:1,duration:1.6,ease:`elastic.out(1, 0.55)`,delay:.1}))},hide:()=>{T=!1}}}export{o as t};