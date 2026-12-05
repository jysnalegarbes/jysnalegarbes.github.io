import{a as e,c as t,d as n,i as r,n as i,o as a,r as o,s,t as c}from"./common.CSM8PE1y.js";var l=`
attribute vec2 a_uv;
uniform vec4 u_rect;
uniform vec2 u_res;
uniform vec2 u_vel;
varying vec2 v_uv;
void main() {
  vec2 px = u_rect.xy + a_uv * u_rect.zw;
  vec2 ndc = px / u_res * 2.0 - 1.0;
  ndc.y = -ndc.y;
  float r = dot(ndc, ndc);
  // The middle leads, the edges trail: a bulge along the motion
  ndc += u_vel * (1.0 - 0.45 * r);
  // ...and the plane curves away a little while it moves
  ndc *= 1.0 - length(u_vel) * r * 0.12;
  v_uv = a_uv;
  gl_Position = vec4(ndc, 0.0, 1.0);
}`,u=`
precision mediump float;
uniform sampler2D u_tex;
uniform vec4 u_cover;
uniform vec2 u_ab;
uniform float u_hover;
varying vec2 v_uv;
void main() {
  vec2 uv = v_uv * u_cover.xy + u_cover.zw;
  float r = texture2D(u_tex, uv + u_ab).r;
  float g = texture2D(u_tex, uv).g;
  float b = texture2D(u_tex, uv - u_ab).b;
  vec3 c = vec3(r, g, b);
  c = mix(c, c * 0.82, u_hover);
  gl_FragColor = vec4(c, 1.0);
}`,d=16;function f(f,p,m){let h=m.canvas;f.classList.add(`ipx-canvas`);let g=document.createElement(`canvas`);g.className=`ipx-canvas__gl`,f.append(g);let _=g.getContext(`webgl`,{antialias:!0,alpha:!1});if(!_||!p.length)return null;let v=(e,t)=>{let n=_.createShader(e);return _.shaderSource(n,t),_.compileShader(n),_.getShaderParameter(n,_.COMPILE_STATUS)||console.error(_.getShaderInfoLog(n)),n},y=_.createProgram();_.attachShader(y,v(_.VERTEX_SHADER,l)),_.attachShader(y,v(_.FRAGMENT_SHADER,u)),_.linkProgram(y),_.useProgram(y);let b=e=>_.getUniformLocation(y,e),x={rect:b(`u_rect`),res:b(`u_res`),vel:b(`u_vel`),cover:b(`u_cover`),ab:b(`u_ab`),hover:b(`u_hover`)},S=[];for(let e=0;e<=d;e++)for(let t=0;t<=d;t++)S.push(t/d,e/d);let C=[];for(let e=0;e<d;e++)for(let t=0;t<d;t++){let n=e*17+t;C.push(n,n+1,n+d+1,n+1,n+d+2,n+d+1)}_.bindBuffer(_.ARRAY_BUFFER,_.createBuffer()),_.bufferData(_.ARRAY_BUFFER,new Float32Array(S),_.STATIC_DRAW),_.bindBuffer(_.ELEMENT_ARRAY_BUFFER,_.createBuffer()),_.bufferData(_.ELEMENT_ARRAY_BUFFER,new Uint16Array(C),_.STATIC_DRAW);let w=_.getAttribLocation(y,`a_uv`);_.enableVertexAttribArray(w),_.vertexAttribPointer(w,2,_.FLOAT,!1,0,0);let T=getComputedStyle(document.documentElement).getPropertyValue(`--bg`).trim()||`#e1e8e8`,E=getComputedStyle(document.documentElement).getPropertyValue(`--brown`).trim()||`#716558`,D=(e,t)=>{_.bindTexture(_.TEXTURE_2D,t.tex),_.texImage2D(_.TEXTURE_2D,0,_.RGBA,_.RGBA,_.UNSIGNED_BYTE,e),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_WRAP_S,_.CLAMP_TO_EDGE),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_WRAP_T,_.CLAMP_TO_EDGE),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_MIN_FILTER,_.LINEAR),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_MAG_FILTER,_.LINEAR)},O=p.map(e=>{let t={tex:_.createTexture(),aspect:.88},n=document.createElement(`canvas`);n.width=352,n.height=400;let r=n.getContext(`2d`);if(r.fillStyle=E,r.fillRect(0,0,n.width,n.height),r.fillStyle=T,r.font=`700 22px "Archivo Variable", Archivo, sans-serif`,r.fillText(e.title.toUpperCase(),20,n.height-24),D(n,t),e.src){let n=new Image;n.decoding=`async`,n.onload=()=>{t.aspect=n.naturalWidth/n.naturalHeight,c.set(e.src,t.aspect),D(n,t)},n.src=e.src}return t}),k=r(f),A={x:0,y:0,tx:0,ty:0},j={x:0,y:0},M={x:0,y:0},N=!1,P=0,F=0,I=0,L=0,R=0,z=1,B={x:-1e4,y:-1e4},V=new Map;function H(){z=Math.min(2,window.devicePixelRatio||1),P=f.clientWidth,F=f.clientHeight,g.width=Math.round(P*z),g.height=Math.round(F*z),L=Math.min(F*h.size,P*.55),I=L*.88,R=F*h.gap}let U=()=>I+R,W=()=>L+R,G=(e,t)=>s(e*5+t*2,p.length);function K(e,t){let n=Math.floor((e-A.x)/U()),r=s(n,2)?W()/2:0,i=Math.floor((t-A.y-r)/W()),a=n*U()+A.x,o=i*W()+r+A.y;return e-a>I||t-o>L?null:{col:n,row:i,rect:new DOMRect(a,o,I,L)}}function q(t){_.viewport(0,0,g.width,g.height);let r=parseInt(T.slice(1),16);_.clearColor((r>>16&255)/255,(r>>8&255)/255,(r&255)/255,1),_.clear(_.COLOR_BUFFER_BIT),_.uniform2f(x.res,P,F);let i=+!n(),a=o(M.x/P,-3,3)*h.bend*.05*i,c=o(M.y/F,-3,3)*h.bend*.05*i;_.uniform2f(x.vel,a,-c);let l=o(M.x/P,-3,3)*h.aberration*.006*i,u=o(M.y/F,-3,3)*h.aberration*.006*i;_.uniform2f(x.ab,l,u);let d=N||B.x<-1e3?null:K(B.x,B.y),f=d?`${d.col}:${d.row}`:``;k.show(d?p[G(d.col,d.row)].title:null);let m=Math.max(I,L),v=Math.floor((-m-A.x)/U()),y=Math.ceil((P+m-A.x)/U());for(let n=v;n<=y;n++){let r=s(n,2)?W()/2:0,i=Math.floor((-m-A.y-r)/W()),a=Math.ceil((F+m-A.y-r)/W());for(let o=i;o<=a;o++){let i=`${n}:${o}`,a=+(i===f),s=(V.get(i)??0)+(a-(V.get(i)??0))*e(.18,t);s<.001&&a===0?V.delete(i):V.set(i,s);let c=O[G(n,o)],l=s*.03,u=n*U()+A.x-I*l,d=o*W()+r+A.y-L*l;_.uniform4f(x.rect,u,d,I*(1+2*l),L*(1+2*l));let p=I/L,m=c.aspect>p?p/c.aspect:1,h=c.aspect>p?1:c.aspect/p;_.uniform4f(x.cover,m,h,(1-m)/2,(1-h)/2),_.uniform1f(x.hover,0),_.bindTexture(_.TEXTURE_2D,c.tex),_.drawElements(_.TRIANGLES,C.length,_.UNSIGNED_SHORT,0)}}}i(f,{wheel:(e,t)=>{A.tx-=e,A.ty-=t},down:()=>{N=!0,j.x=j.y=0},move:(e,t)=>{A.tx+=e,A.ty+=t},up:(e,n,r,i)=>{if(N=!1,r)j.x=e,j.y=n;else{let e=K(i.clientX,i.clientY);e&&t(p[G(e.col,e.row)],e.rect)}},hover:(e,t)=>{B.x=e,B.y=t,k.move(e,t)}}),f.addEventListener(`pointerleave`,()=>{B.x=B.y=-1e4}),window.addEventListener(`keydown`,e=>{let t={ArrowDown:[0,-1],ArrowUp:[0,1],ArrowRight:[-1,0],ArrowLeft:[1,0]};e.key in t&&(e.preventDefault(),A.tx+=t[e.key][0]*U(),A.ty+=t[e.key][1]*W())});let J=n();return a(t=>{A.tx+=j.x*t,A.ty+=j.y*t;let n=h.friction**(t*60);j.x*=n,j.y*=n;let r=J?1:e(h.smoothing,t),i=A.x+(A.tx-A.x)*r,a=A.y+(A.ty-A.y)*r;t>0&&(M.x+=((i-A.x)/t-M.x)*e(.08,t),M.y+=((a-A.y)/t-M.y)*e(.08,t)),A.x=i,A.y=a,q(t)}),H(),A.x=A.tx=P/2-I/2,A.y=A.ty=F/2-L/2,window.addEventListener(`resize`,H),{refresh:H}}export{f as mountCanvas};