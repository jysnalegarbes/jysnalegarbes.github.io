import{i as e,n as t,r as n}from"./ink-halftone.DDtCBRyx.js";var r=64,i=32,a=.8,o=.8,s=`
  precision highp float;
  attribute vec2 aPosition; // figure uv, top-left origin
  uniform vec2 uMouse;
  uniform float uRadius;
  uniform float uAmp;
  uniform float uRipple;
  uniform float uTime;
  uniform vec4 uFig;     // figure rect in viewport px (x, y, w, h)
  uniform vec4 uCanvas;  // canvas rect in viewport px
  uniform vec2 uViewport;
  varying vec2 vUv;
  varying float vWave;

  void main () {
    vUv = aPosition;
    vec2 c = aPosition - uMouse;
    c.x *= uFig.z / uFig.w;
    float mask = smoothstep(uRadius, uRadius * 5.0, length(c));
    float z = (mask - 1.0) * 0.5 * uAmp * 15.0;

    // Intro wave travelling down the plane (the pen's uTranslating)
    z += sin((aPosition.y - 0.5) * 6.0 + uTime * 10.0) * uRipple * 3.5;
    vWave = z;

    // Perspective from a camera centred on the viewport, 50 units away
    vec2 p = uFig.xy + aPosition * uFig.zw;
    vec2 centre = uViewport * 0.5;
    p = centre + (p - centre) * (50.0 / (50.0 - z));

    vec2 ndc = (p - uCanvas.xy) / uCanvas.zw * 2.0 - 1.0;
    gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
  }
`,c=`
  precision highp float;
  uniform sampler2D uTex;
  uniform vec4 uSrc; // where the image sits in figure uv (x, y, w, h)
  uniform float uSplit;
  uniform vec2 uFigSize; // CSS px
  uniform float uInk;
  varying vec2 vUv;
  varying float vWave;
  ${n}

  void main () {
    vec2 t = (vUv - uSrc.xy) / uSrc.zw;
    float w = vWave;
    vec3 base = texture2D(uTex, t).rgb;
    vec3 split = vec3(
      texture2D(uTex, t + w * 0.04).r,
      texture2D(uTex, t + w * 0.01).g,
      texture2D(uTex, t - w * 0.03).b
    );
    vec3 color = mix(base, split, uSplit);
    float ink = inkFront(uInk, vUv.y);
    vec2 g = inkGrid(vUv, uFigSize, uInk);
    vec3 c = texture2D(uTex, (inkCentre(g, uFigSize, uInk) - uSrc.xy) / uSrc.zw).rgb;
    gl_FragColor = vec4(mix(color, inkDots(g, uInk, c), smoothstep(0., 1., ink)), 1.0);
  }
`,l=e=>e>=1?1:1-2**(-10*e),u=e=>Math.sin(Math.min(e,1)*Math.PI/2);function d(n,d,{interactive:f=!0}={}){let p=n.querySelector(`.home__hero`),m=n.querySelector(`[data-portrait-frame]`);if(!p||!m)return null;let h=document.createElement(`canvas`);h.className=`portrait-fx`,h.setAttribute(`aria-hidden`,`true`),Object.assign(h.style,{position:`absolute`,top:`-${r}px`,left:`-${r}px`,width:`calc(100% + 128px)`,height:`calc(100% + 128px)`,pointerEvents:`none`});let g=h.getContext(`webgl`,{premultipliedAlpha:!0,antialias:!0,alpha:!0});if(!g)return null;let _=(e,t)=>{let n=g.createShader(e);if(g.shaderSource(n,t),g.compileShader(n),!g.getShaderParameter(n,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(n)??`compile failed`);return n},v=g.createProgram();try{if(g.attachShader(v,_(g.VERTEX_SHADER,s)),g.attachShader(v,_(g.FRAGMENT_SHADER,c)),g.bindAttribLocation(v,0,`aPosition`),g.linkProgram(v),!g.getProgramParameter(v,g.LINK_STATUS))throw Error(g.getProgramInfoLog(v)??`link failed`)}catch(e){return console.warn(`[portrait-fx]`,e),null}let y=e=>g.getUniformLocation(v,e),b=[];for(let e=0;e<=i;e++)for(let t=0;t<=i;t++)b.push(t/i,e/i);let x=[];for(let e=0;e<i;e++)for(let t=0;t<i;t++){let n=e*33+t;x.push(n,n+1,n+i+1,n+1,n+i+2,n+i+1)}g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer()),g.bufferData(g.ARRAY_BUFFER,new Float32Array(b),g.STATIC_DRAW),g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer()),g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(x),g.STATIC_DRAW),g.vertexAttribPointer(0,2,g.FLOAT,!1,0,0),g.enableVertexAttribArray(0);let S=g.createTexture();g.bindTexture(g.TEXTURE_2D,S),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE),g.useProgram(v),g.uniform1i(y(`uTex`),0),e(g,v);let C=``,w={x:0,y:0,w:1,h:1},T={x:0,y:0,over:!1,down:!1},E={x:.5,y:.5},D=0,O=d.dentRadius,k=0,A=-1,j=-1,M=e=>{let t=m.hidden?p:m;if(!t.complete||!t.naturalWidth)return C!==``;let n=t.getBoundingClientRect(),r=`${t.currentSrc}|${Math.round(n.left-e.left)}|${Math.round(n.width)}`;return r!==C&&(g.bindTexture(g.TEXTURE_2D,S),g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,t),w.x=(n.left-e.left)/e.width,w.y=(n.top-e.top)/e.height,w.w=n.width/e.width,w.h=n.height/e.height,C=r),!0},N=(e,t,n)=>{let r=t=>1-(1-t)**(e*60),i=!1;if(T.over){let e=(T.x-n.left)/n.width,t=(T.y-n.top)/n.height;E.x+=(e-E.x)*r(.1),E.y+=(t-E.y)*r(.1),i||=Math.abs(e-E.x)+Math.abs(t-E.y)>1e-4}let a=+!!T.over;D+=(a-D)*r(.08);let o=T.over&&T.down,s=o?1:d.dentRadius;return O+=(s-O)*r(o?.01:.08),i||=Math.abs(a-D)>.001||Math.abs(s-O)>.001,A>=0&&(A+=t,A>=1.6?A=-1:i=!0),j>=0&&(j+=t,j>=1.4500000000000002?j=-1:i=!0),i},P=()=>A<0?0:A<a?l(A/a):1-u((A-a)/o),F=e=>{let n=Math.min(window.devicePixelRatio||1,2),i=e.width+128,a=e.height+128,o=Math.round(i*n),s=Math.round(a*n);(h.width!==o||h.height!==s)&&(h.width=o,h.height=s),g.viewport(0,0,o,s),g.clearColor(0,0,0,0),g.clear(g.COLOR_BUFFER_BIT),g.uniform4f(y(`uSrc`),w.x,w.y,w.w,w.h),g.uniform1f(y(`uSplit`),d.rgbSplit),g.uniform2f(y(`uFigSize`),e.width,e.height),g.uniform1f(y(`uInk`),j<0?0:t(j)),g.uniform2f(y(`uMouse`),E.x,E.y),g.uniform1f(y(`uRadius`),O),g.uniform1f(y(`uAmp`),D*d.dentDepth),g.uniform1f(y(`uRipple`),P()),g.uniform1f(y(`uTime`),k),g.uniform4f(y(`uFig`),e.left,e.top,e.width,e.height),g.uniform4f(y(`uCanvas`),e.left-r,e.top-r,i,a),g.uniform2f(y(`uViewport`),window.innerWidth,window.innerHeight),g.drawElements(g.TRIANGLES,x.length,g.UNSIGNED_SHORT,0)},I=0,L=0,R=!1,z=e=>{I=0;let t=Math.min(Math.max(0,(e-L)/1e3),.25),r=Math.min(t,1/30);L=e,k+=t;let i=n.getBoundingClientRect();if(!M(i)){I=requestAnimationFrame(z);return}let a=N(r,t,i);F(i),R||(R=!0,n.classList.add(`has-fx`)),a&&(I=requestAnimationFrame(z))},B=()=>{I||=(L=performance.now(),requestAnimationFrame(z))},V=e=>{T.x=e.clientX,T.y=e.clientY,T.over&&B()},H=()=>(T.over=!0,B()),U=()=>(T.over=!1,T.down=!1,B()),W=()=>(T.down=!0,B()),G=()=>(T.down=!1,B());f&&(window.addEventListener(`pointermove`,V,{passive:!0}),window.addEventListener(`pointerup`,G),n.addEventListener(`pointerenter`,H),n.addEventListener(`pointerleave`,U),n.addEventListener(`pointerdown`,W)),window.addEventListener(`resize`,B),window.addEventListener(`scroll`,B,{passive:!0}),m.addEventListener(`load`,B),p.addEventListener(`load`,B);let K=new MutationObserver(B);return K.observe(m,{attributes:!0,attributeFilter:[`hidden`,`src`]}),n.append(h),B(),{ripple(){A=0,B()},ink(){j=0,B()},refresh(){O=d.dentRadius,B()},destroy(){cancelAnimationFrame(I),K.disconnect(),window.removeEventListener(`pointermove`,V),window.removeEventListener(`pointerup`,G),window.removeEventListener(`resize`,B),window.removeEventListener(`scroll`,B),n.removeEventListener(`pointerenter`,H),n.removeEventListener(`pointerleave`,U),n.removeEventListener(`pointerdown`,W),m.removeEventListener(`load`,B),p.removeEventListener(`load`,B),n.classList.remove(`has-fx`),h.remove()}}}export{d as t};