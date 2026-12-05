import{r as e}from"./rolldown-runtime.BCiCTKAo.js";import{t}from"./gsap.CvDoa17S.js";import{t as n}from"./SplitText.D2RYeBm1.js";var r=e({default:()=>i,follow:()=>1,gloss:()=>1,size:()=>1,speed:()=>1}),i={size:1,speed:1,follow:1,gloss:1};t.registerPlugin(n);var a=`
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`,o=`
precision highp float;
uniform vec2 u_res, u_mouse;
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
  vec2 centre = vec2(asp * 0.5, 0.5);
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
}`,s=(e,t)=>{let n=getComputedStyle(document.documentElement).getPropertyValue(e).trim()||t,r=parseInt(n.replace(`#`,``),16);return[(r>>16&255)/255,(r>>8&255)/255,(r&255)/255]};function c(e,{scoped:r=!1}={}){let c=structuredClone(i),l=c,u=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,d=document.createElement(`canvas`);d.className=`contact__gl`,d.setAttribute(`aria-hidden`,`true`),e.prepend(d);let f=d.getContext(`webgl`,{alpha:!1,antialias:!1});if(!f)return d.remove(),null;let p=(e,t)=>{let n=f.createShader(e);return f.shaderSource(n,t),f.compileShader(n),f.getShaderParameter(n,f.COMPILE_STATUS)||console.error(f.getShaderInfoLog(n)),n},m=f.createProgram();f.attachShader(m,p(f.VERTEX_SHADER,a)),f.attachShader(m,p(f.FRAGMENT_SHADER,o)),f.linkProgram(m),f.useProgram(m),f.bindBuffer(f.ARRAY_BUFFER,f.createBuffer()),f.bufferData(f.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),f.STATIC_DRAW);let h=f.getAttribLocation(m,`a_pos`);f.enableVertexAttribArray(h),f.vertexAttribPointer(h,2,f.FLOAT,!1,0,0);let g=e=>f.getUniformLocation(m,e);f.uniform3fv(g(`u_bg`),s(`--bg`,`#e1e8e8`)),f.uniform3fv(g(`u_ink`),s(`--black`,`#141918`)),f.uniform3fv(g(`u_green`),s(`--green`,`#0fb12a`)),e.classList.add(`has-drops`);let _=1,v=()=>{_=Math.min(2,window.devicePixelRatio||1),d.width=Math.max(1,Math.round(d.clientWidth*_)),d.height=Math.max(1,Math.round(d.clientHeight*_))};v(),window.addEventListener(`resize`,v);let y={x:innerWidth/2,y:innerHeight/2,tx:innerWidth/2,ty:innerHeight/2};window.addEventListener(`pointermove`,e=>{let t=r?d.getBoundingClientRect():null;y.tx=e.clientX-(t?.left??0),y.ty=e.clientY-(t?.top??0)},{passive:!0});let b={grow:+!!u,burst:0},x=0,S=performance.now(),C=!r,w=0,T=e=>{if(w=0,!C)return;let t=Math.min(.1,Math.max(0,(e-S)/1e3));S=e;let n=1-Math.exp(-t/.25);y.x+=(y.tx-y.x)*n,y.y+=(y.ty-y.y)*n,u||(x+=t*l.speed),f.viewport(0,0,d.width,d.height),f.uniform2f(g(`u_res`),d.width,d.height),f.uniform2f(g(`u_mouse`),y.x*_,d.height-y.y*_),f.uniform1f(g(`u_time`),x),f.uniform1f(g(`u_grow`),b.grow),f.uniform1f(g(`u_burst`),b.burst),f.uniform1f(g(`u_size`),l.size*(d.clientWidth<1024?.8:1)),f.uniform1f(g(`u_gloss`),l.gloss),f.uniform1f(g(`u_follow`),u?0:l.follow),f.drawArrays(f.TRIANGLE_STRIP,0,4),w=requestAnimationFrame(T)};if(w=requestAnimationFrame(T),e.addEventListener(`click`,e=>{e.target.closest(`a, button`)||u||(t.killTweensOf(b,`burst`),t.timeline().to(b,{burst:1,duration:.35,ease:`power3.out`}).to(b,{burst:0,duration:2.2,ease:`elastic.out(1, 0.4)`}))}),!u){let i=e.querySelectorAll(`[data-drops-pill]`),a=e.querySelectorAll(`[data-drops-fade]`);t.set([i,a],{opacity:0});let o=()=>{let r=[...e.querySelectorAll(`[data-drops-split]`)].flatMap(e=>n.create(e,{type:`lines`,mask:`lines`}).lines);t.timeline({delay:.1}).to(b,{grow:1,duration:1.8,ease:`elastic.out(1, 0.55)`},0).from(r,{yPercent:110,duration:1.1,ease:`expo.out`,stagger:.1},.25).fromTo(i,{y:20,opacity:0},{y:0,opacity:1,duration:.8,ease:`back.out(1.7)`,stagger:.06},.7).to(a,{opacity:1,duration:.8},1)};if(!r)document.fonts.ready.then(o);else{let t=!1;new IntersectionObserver(([e],n)=>{e.isIntersecting&&!t&&(t=!0,n.disconnect(),document.fonts.ready.then(o))},{threshold:.4}).observe(e)}}return r&&new IntersectionObserver(([e])=>{C=e.isIntersecting,C&&!w&&(S=performance.now(),w=requestAnimationFrame(T))}).observe(e),{settings:c,refresh:v}}export{r as n,c as t};