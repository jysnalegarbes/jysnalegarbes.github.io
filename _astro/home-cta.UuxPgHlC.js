import{t as e}from"./gsap.CvDoa17S.js";import{n as t,t as n}from"./ink-goo.C1aE186_.js";import{t as r}from"./cta-buttons.Chdw3R74.js";var i=4,a=`
  precision highp float;
  attribute vec2 aPosition;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform vec2 texelSize;

  void main () {
    vUv = aPosition * 0.5 + 0.5;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`,o=`
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  uniform sampler2D uTexture;

  void main () {
    gl_FragColor = max(texture2D(uTexture, vUv), 0.0);
  }
`,s=`
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  uniform sampler2D uTexture;
  uniform float value;

  void main () {
    gl_FragColor = value * texture2D(uTexture, vUv);
  }
`,c=`
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uTarget;
  uniform float aspectRatio;
  uniform vec3 color;
  uniform vec2 point;
  uniform float radius;

  void main () {
    vec2 p = vUv - point.xy;
    p.x *= aspectRatio;
    vec3 splat = exp(-dot(p, p) / radius) * color;
    vec3 base = texture2D(uTarget, vUv).xyz;
    gl_FragColor = vec4(base + splat, 1.0);
  }
`,l=`
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 texelSize;
  uniform vec2 dyeTexelSize;
  uniform float dt;
  uniform float dissipation;

  vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
    vec2 st = uv / tsize - 0.5;
    vec2 iuv = floor(st);
    vec2 fuv = fract(st);
    vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
    vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
    vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
    vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
    return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
  }

  void main () {
  #ifdef MANUAL_FILTERING
    vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
    vec4 result = bilerp(uSource, coord, dyeTexelSize);
  #else
    vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
    vec4 result = texture2D(uSource, coord);
  #endif
    float decay = 1.0 + dissipation * dt;
    gl_FragColor = result / decay;
  }
`,u=`
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uVelocity;

  void main () {
    float L = texture2D(uVelocity, vL).x;
    float R = texture2D(uVelocity, vR).x;
    float T = texture2D(uVelocity, vT).y;
    float B = texture2D(uVelocity, vB).y;
    vec2 C = texture2D(uVelocity, vUv).xy;
    if (vL.x < 0.0) { L = -C.x; }
    if (vR.x > 1.0) { R = -C.x; }
    if (vT.y > 1.0) { T = -C.y; }
    if (vB.y < 0.0) { B = -C.y; }
    float div = 0.5 * (R - L + T - B);
    gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
  }
`,d=`
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uVelocity;

  void main () {
    float L = texture2D(uVelocity, vL).y;
    float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x;
    float B = texture2D(uVelocity, vB).x;
    float vorticity = R - L - T + B;
    gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
  }
`,f=`
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform float curl;
  uniform float dt;

  void main () {
    float L = texture2D(uCurl, vL).x;
    float R = texture2D(uCurl, vR).x;
    float T = texture2D(uCurl, vT).x;
    float B = texture2D(uCurl, vB).x;
    float C = texture2D(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= curl * C;
    force.y *= -1.0;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity += force * dt;
    velocity = min(max(velocity, -1000.0), 1000.0);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`,p=`
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;

  void main () {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    float divergence = texture2D(uDivergence, vUv).x;
    float pressure = (L + R + B + T - divergence) * 0.25;
    gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
  }
`,m=`
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;

  void main () {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity.xy -= vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`,h=`
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uTexture;
  uniform vec2 texelSize;
  uniform vec3 uColor;
  uniform float uMode;
  uniform float uEdge;
  uniform float uSoftness;
  uniform float uShading;

  void main () {
    float d = texture2D(uTexture, vUv).r;
    float mask = uMode > 0.5
      ? smoothstep(uEdge - uSoftness, uEdge + uSoftness, d)
      : clamp(d, 0.0, 1.0);

    // Shading reads density clamped to 1, so dense interiors stay flat (the
    // true tint) and only the thinning rim picks up a soft bevel.
    float shade = 1.0;
    if (uShading > 0.5) {
      float dx = min(texture2D(uTexture, vR).r, 1.0) - min(texture2D(uTexture, vL).r, 1.0);
      float dy = min(texture2D(uTexture, vT).r, 1.0) - min(texture2D(uTexture, vB).r, 1.0);
      vec3 n = normalize(vec3(dx, dy, length(texelSize)));
      shade = clamp(n.z + 0.7, 0.7, 1.0);
    }

    gl_FragColor = vec4(uColor * mask * shade, 1.0);
  }
`,g=`
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uTexture;
  uniform sampler2D uText;
  uniform vec2 texelSize;
  uniform vec3 uColor;
  uniform vec3 uPaper;
  uniform float uMode;
  uniform float uEdge;
  uniform float uSoftness;
  uniform float uShading;

  void main () {
    float d = texture2D(uTexture, vUv).r;
    float mask = uMode > 0.5
      ? smoothstep(uEdge - uSoftness, uEdge + uSoftness, d)
      : clamp(d, 0.0, 1.0);
    float dx = min(texture2D(uTexture, vR).r, 1.0) - min(texture2D(uTexture, vL).r, 1.0);
    float dy = min(texture2D(uTexture, vT).r, 1.0) - min(texture2D(uTexture, vB).r, 1.0);
    vec3 n = normalize(vec3(dx, dy, length(texelSize)));
    float shade = mix(1.0, clamp(n.z + 0.7, 0.7, 1.0), uShading);
    // The type canvas is uploaded top row first: flip to the dye's uv
    float text = texture2D(uText, vec2(vUv.x, 1.0 - vUv.y)).a;
    gl_FragColor = vec4(mix(uPaper, uColor * shade, mask * text), 1.0);
  }
`;function _(e){let t=parseInt(e.replace(`#`,``),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]}function v({canvas:e,tintCanvas:t,tint:n,config:r,reveal:v}){let y={alpha:!1,depth:!1,stencil:!1,antialias:!1,preserveDrawingBuffer:!1},b=e.getContext(`webgl2`,y),x=b??e.getContext(`webgl`,y),S=t?.getContext(`2d`,{alpha:!1})??null;if(!x||!S&&!v)return null;let C=!!b,w,T;if(C)x.getExtension(`EXT_color_buffer_float`),w=x.HALF_FLOAT,T=!0;else{let e=x.getExtension(`OES_texture_half_float`);if(!e)return null;w=e.HALF_FLOAT_OES,T=!!x.getExtension(`OES_texture_half_float_linear`)}let E=(e,t)=>{let n=x.createTexture();x.bindTexture(x.TEXTURE_2D,n),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MIN_FILTER,x.NEAREST),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MAG_FILTER,x.NEAREST),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_S,x.CLAMP_TO_EDGE),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_T,x.CLAMP_TO_EDGE),x.texImage2D(x.TEXTURE_2D,0,e,4,4,0,t,w,null);let r=x.createFramebuffer();x.bindFramebuffer(x.FRAMEBUFFER,r),x.framebufferTexture2D(x.FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.TEXTURE_2D,n,0);let i=x.checkFramebufferStatus(x.FRAMEBUFFER)===x.FRAMEBUFFER_COMPLETE;return x.deleteFramebuffer(r),x.deleteTexture(n),i},D=e=>{if(!C)return E(x.RGBA,x.RGBA)?{internalFormat:x.RGBA,format:x.RGBA}:null;let t=x;return[{internalFormat:t.R16F,format:t.RED},{internalFormat:t.RG16F,format:t.RG},{internalFormat:t.RGBA16F,format:t.RGBA}].slice(e===1?0:e===2?1:2).find(e=>E(e.internalFormat,e.format))??null},O=D(1),k=D(2);if(!O||!k)return null;let A=(e,t,n=[])=>{let r=x.createShader(e);if(x.shaderSource(r,n.map(e=>`#define ${e}\n`).join(``)+t),x.compileShader(r),!x.getShaderParameter(r,x.COMPILE_STATUS))throw Error(x.getShaderInfoLog(r)??`Shader compile failed`);return r},j=A(x.VERTEX_SHADER,a),M=(e,t=[])=>{let n=x.createProgram();if(x.attachShader(n,j),x.attachShader(n,A(x.FRAGMENT_SHADER,e,t)),x.bindAttribLocation(n,0,`aPosition`),x.linkProgram(n),!x.getProgramParameter(n,x.LINK_STATUS))throw Error(x.getProgramInfoLog(n)??`Program link failed`);let r={},i=x.getProgramParameter(n,x.ACTIVE_UNIFORMS);for(let e=0;e<i;e++){let t=x.getActiveUniform(n,e).name;r[t]=x.getUniformLocation(n,t)}return{p:n,u:r,bind:()=>x.useProgram(n)}},N;try{N={clear:M(s),clamp:M(o),splat:M(c),advection:M(l,T?[]:[`MANUAL_FILTERING`]),divergence:M(u),curl:M(d),vorticity:M(f),pressure:M(p),gradientSubtract:M(m),display:M(h),reveal:v?M(g):null}}catch(e){return console.warn(`[fluid-trail]`,e),null}x.bindBuffer(x.ARRAY_BUFFER,x.createBuffer()),x.bufferData(x.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),x.STATIC_DRAW),x.bindBuffer(x.ELEMENT_ARRAY_BUFFER,x.createBuffer()),x.bufferData(x.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3]),x.STATIC_DRAW),x.vertexAttribPointer(0,2,x.FLOAT,!1,0,0),x.enableVertexAttribArray(0);let P=e=>{e?(x.viewport(0,0,e.width,e.height),x.bindFramebuffer(x.FRAMEBUFFER,e.fbo)):(x.viewport(0,0,x.drawingBufferWidth,x.drawingBufferHeight),x.bindFramebuffer(x.FRAMEBUFFER,null)),x.drawElements(x.TRIANGLES,6,x.UNSIGNED_SHORT,0)},F=[],I=[],L=(e,t,{internalFormat:n,format:r},i)=>{x.activeTexture(x.TEXTURE0);let a=x.createTexture();x.bindTexture(x.TEXTURE_2D,a),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MIN_FILTER,i),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MAG_FILTER,i),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_S,x.CLAMP_TO_EDGE),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_T,x.CLAMP_TO_EDGE),x.texImage2D(x.TEXTURE_2D,0,n,e,t,0,r,w,null);let o=x.createFramebuffer();return x.bindFramebuffer(x.FRAMEBUFFER,o),x.framebufferTexture2D(x.FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.TEXTURE_2D,a,0),x.viewport(0,0,e,t),x.clearColor(0,0,0,1),x.clear(x.COLOR_BUFFER_BIT),F.push(a),I.push(o),{texture:a,fbo:o,width:e,height:t,texelSizeX:1/e,texelSizeY:1/t,attach(e){return x.activeTexture(x.TEXTURE0+e),x.bindTexture(x.TEXTURE_2D,a),e}}},R=(e,t,n,r)=>{let i=L(e,t,n,r),a=L(e,t,n,r);return{width:e,height:t,texelSizeX:i.texelSizeX,texelSizeY:i.texelSizeY,get read(){return i},get write(){return a},swap(){[i,a]=[a,i]}}},z=e=>{let t=x.drawingBufferWidth,n=x.drawingBufferHeight,r=t>n?t/n:n/t,i=Math.round(e),a=Math.round(e*r);return t>n?{width:a,height:i}:{width:i,height:a}},B,V,H,U,W,ee=()=>{F.splice(0).forEach(e=>x.deleteTexture(e)),I.splice(0).forEach(e=>x.deleteFramebuffer(e));let e=T?x.LINEAR:x.NEAREST,t=Math.min(x.drawingBufferWidth,x.drawingBufferHeight),n=z(r.simResolution),i=z(Math.min(r.dyeResolution,t));x.disable(x.BLEND),B=R(i.width,i.height,O,e),V=R(n.width,n.height,k,e),H=L(n.width,n.height,O,x.NEAREST),U=L(n.width,n.height,O,x.NEAREST),W=R(n.width,n.height,O,x.NEAREST)},G=()=>{let n=Math.min(window.devicePixelRatio||1,1.5),r=Math.max(1,Math.round(e.clientWidth*n)),i=Math.max(1,Math.round(e.clientHeight*n));e.width===r&&e.height===i&&B||(e.width=r,e.height=i,t&&(t.width=r,t.height=i),ee())},K=()=>e.width/e.height,q=(e,t,n,i,a=r.intensity,o=r.splatRadius/100)=>{let{splat:s}=N;s.bind(),x.uniform1i(s.u.uTarget,V.read.attach(0)),x.uniform1f(s.u.aspectRatio,K()),x.uniform2f(s.u.point,e,t),x.uniform3f(s.u.color,n,i,0),x.uniform1f(s.u.radius,K()>1?o*K():o),P(V.write),V.swap(),x.uniform1i(s.u.uTarget,B.read.attach(0));let c=a;x.uniform3f(s.u.color,c,c,c),P(B.write),B.swap()},te=e=>{let t=N;x.disable(x.BLEND),t.curl.bind(),x.uniform2f(t.curl.u.texelSize,V.texelSizeX,V.texelSizeY),x.uniform1i(t.curl.u.uVelocity,V.read.attach(0)),P(U),t.vorticity.bind(),x.uniform2f(t.vorticity.u.texelSize,V.texelSizeX,V.texelSizeY),x.uniform1i(t.vorticity.u.uVelocity,V.read.attach(0)),x.uniform1i(t.vorticity.u.uCurl,U.attach(1)),x.uniform1f(t.vorticity.u.curl,r.curl),x.uniform1f(t.vorticity.u.dt,e),P(V.write),V.swap(),t.divergence.bind(),x.uniform2f(t.divergence.u.texelSize,V.texelSizeX,V.texelSizeY),x.uniform1i(t.divergence.u.uVelocity,V.read.attach(0)),P(H),t.clear.bind(),x.uniform1i(t.clear.u.uTexture,W.read.attach(0)),x.uniform1f(t.clear.u.value,r.pressure),P(W.write),W.swap(),t.pressure.bind(),x.uniform2f(t.pressure.u.texelSize,V.texelSizeX,V.texelSizeY),x.uniform1i(t.pressure.u.uDivergence,H.attach(0));for(let e=0;e<r.pressureIterations;e++)x.uniform1i(t.pressure.u.uPressure,W.read.attach(1)),P(W.write),W.swap();t.gradientSubtract.bind(),x.uniform2f(t.gradientSubtract.u.texelSize,V.texelSizeX,V.texelSizeY),x.uniform1i(t.gradientSubtract.u.uPressure,W.read.attach(0)),x.uniform1i(t.gradientSubtract.u.uVelocity,V.read.attach(1)),P(V.write),V.swap(),t.advection.bind(),x.uniform2f(t.advection.u.texelSize,V.texelSizeX,V.texelSizeY),T||x.uniform2f(t.advection.u.dyeTexelSize,V.texelSizeX,V.texelSizeY);let n=V.read.attach(0);x.uniform1i(t.advection.u.uVelocity,n),x.uniform1i(t.advection.u.uSource,n),x.uniform1f(t.advection.u.dt,e),x.uniform1f(t.advection.u.dissipation,r.velocityDissipation),P(V.write),V.swap(),T||x.uniform2f(t.advection.u.dyeTexelSize,B.texelSizeX,B.texelSizeY),x.uniform1i(t.advection.u.uVelocity,V.read.attach(0)),x.uniform1i(t.advection.u.uSource,B.read.attach(1)),x.uniform1f(t.advection.u.dissipation,r.densityDissipation),P(B.write),B.swap()},J=_(n),ne=(e,t)=>{let{display:n}=N;n.bind(),x.uniform2f(n.u.texelSize,B.texelSizeX,B.texelSizeY),x.uniform1i(n.u.uTexture,B.read.attach(0)),x.uniform3f(n.u.uColor,...e),x.uniform1f(n.u.uMode,r.mode),x.uniform1f(n.u.uEdge,r.inkEdge),x.uniform1f(n.u.uSoftness,r.inkSoftness),x.uniform1f(n.u.uShading,+!!t),P(null)},Y=null,re=v?_(v.paper):[0,0,0],ie=e=>{x.activeTexture(x.TEXTURE0+2),Y||(Y=x.createTexture(),x.bindTexture(x.TEXTURE_2D,Y),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MIN_FILTER,x.LINEAR),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MAG_FILTER,x.LINEAR),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_S,x.CLAMP_TO_EDGE),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_T,x.CLAMP_TO_EDGE)),x.bindTexture(x.TEXTURE_2D,Y),x.texImage2D(x.TEXTURE_2D,0,x.RGBA,x.RGBA,x.UNSIGNED_BYTE,e)};v&&ie(v.source);let ae=()=>{let e=N.reveal;e.bind(),x.uniform2f(e.u.texelSize,B.texelSizeX,B.texelSizeY),x.uniform1i(e.u.uTexture,B.read.attach(0)),x.activeTexture(x.TEXTURE0+2),x.bindTexture(x.TEXTURE_2D,Y),x.uniform1i(e.u.uText,2),x.uniform3f(e.u.uColor,...J),x.uniform3f(e.u.uPaper,...re),x.uniform1f(e.u.uMode,r.mode),x.uniform1f(e.u.uEdge,r.inkEdge),x.uniform1f(e.u.uSoftness,r.inkSoftness),x.uniform1f(e.u.uShading,+!!r.shading),P(null)},oe=()=>{v?ae():(ne(J,r.shading),S.drawImage(e,0,0),ne([1,1,1],!1))},X={x:0,y:0,dx:0,dy:0,inside:!1,moved:!1},se=!0,ce=(t,n)=>{if(!se){X.inside=!1;return}let r=e.getBoundingClientRect(),i=(t-r.left)/Math.max(1,r.width),a=1-(n-r.top)/Math.max(1,r.height);if(i<-.1||i>1.1||a<-.1||a>1.1)X.inside=!1;else{if(X.inside){let e=K(),t=i-X.x,n=a-X.y;e<1&&(t*=e),e>1&&(n/=e),X.dx+=t,X.dy+=n,X.moved=!0}X.x=i,X.y=a,X.inside=!0,Q=0,$()}},le=e=>{e.pointerType!==`touch`&&ce(e.clientX,e.clientY)},ue=e=>{let t=e.touches[0];t&&ce(t.clientX,t.clientY)},de=e=>{X.inside=!1,ue(e)},fe=e=>{e.relatedTarget||(X.inside=!1)},Z=0,pe=0,Q=1/0,me=e=>{Z=0,G();let t=Math.min((e-pe)/1e3,1/60);pe=e,Q+=t,X.moved&&=(q(X.x,X.y,X.dx*r.splatForce,X.dy*r.splatForce),X.dx=X.dy=0,!1),te(t),oe(),Q<i&&(Z=requestAnimationFrame(me))};function $(){Z||document.hidden||(pe=performance.now(),Z=requestAnimationFrame(me))}let he=()=>{document.hidden&&Z?(cancelAnimationFrame(Z),Z=0):$()},ge=()=>$();return G(),window.addEventListener(`pointermove`,le,{passive:!0}),window.addEventListener(`touchstart`,de,{passive:!0}),window.addEventListener(`touchmove`,ue,{passive:!0}),document.addEventListener(`pointerout`,fe),document.addEventListener(`visibilitychange`,he),window.addEventListener(`resize`,ge),{update(e,t){let n=e.simResolution!==void 0&&e.simResolution!==r.simResolution||e.dyeResolution!==void 0&&e.dyeResolution!==r.dyeResolution;Object.assign(r,e),t&&(J=_(t)),n&&ee(),Q=0,$()},splash(e=5){for(let t=0;t<e;t++){let e=Math.random()*Math.PI*2;q(Math.random(),Math.random(),Math.cos(e)*1e3,Math.sin(e)*1e3)}Q=0,$()},splatAt(e,t,n={}){q(e,t,n.dx??0,n.dy??0,n.amount??r.intensity,n.radius??r.splatRadius/100),Q=0,$()},clampInk(){let{clamp:e}=N;e.bind(),x.uniform1i(e.u.uTexture,B.read.attach(0)),P(B.write),B.swap(),Q=0,$()},flood(e=4){q(.5,.5,0,0,e,1e4),Q=0,$()},setInput(e){se=e},setReveal(e,t){v&&(ie(e),t&&(re=_(t)),G(),oe())},renderNow(){G(),oe()},destroy(){Z&&cancelAnimationFrame(Z),window.removeEventListener(`pointermove`,le),window.removeEventListener(`touchstart`,de),window.removeEventListener(`touchmove`,ue),document.removeEventListener(`pointerout`,fe),document.removeEventListener(`visibilitychange`,he),window.removeEventListener(`resize`,ge),F.forEach(e=>x.deleteTexture(e)),I.forEach(e=>x.deleteFramebuffer(e))}}}var y={tint:`#141918`,config:{mode:1,curl:4,densityDissipation:2.05,velocityDissipation:1.05,pressure:1,pressureIterations:22,splatRadius:.24,splatForce:500,shading:!1,simResolution:96,dyeResolution:1024,intensity:.85,inkEdge:.35,inkSoftness:.01}},b={hold:.5,duration:1.1,stagger:.03,cardSize:.22,spread:1,rotate:12,parallax:22,backdrop:.97,wave:{pen:1,split:1,radius:.1},desktop:{c1:{x:-.8230000000000001,y:-.9480000000000001},c2:{x:-.247,y:-1.03},c3:{x:.33899999999999997,y:-.881},c4:{x:-1.035,y:.732},c5:{x:.575,y:.67},c6:{x:-.551,y:.978},c7:{x:.088,y:.963},c8:{x:.009,y:1.074}},mobile:{width:.42,c1:{x:-1.03,y:-.91},c2:{x:1,y:-.85},c3:{x:-1,y:-.56},c4:{x:1,y:-.58},c5:{x:-1,y:.56},c6:{x:1,y:.6},c7:{x:-1,y:.8799999999999999},c8:{x:.38999999999999996,y:.99}},tablet:{width:.24999999999999997,c1:{x:-1,y:-.9},c2:{x:0,y:-.92},c3:{x:.8300000000000001,y:-.9},c4:{x:-.45000000000000007,y:.89},c5:{x:.22000000000000006,y:.9500000000000001},c6:{x:-1.01,y:.8899999999999999},c7:{x:.9500000000000002,y:.95},c8:{x:0,y:.98}}},x=`
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    vUv.y = 1.0 - vUv.y; // y = 0 at the top, like the picture
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`,S=`
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uMob;
  uniform sampler2D uDesk;
  uniform float uDeskMix;
  uniform float uMobAspect;
  uniform float uDeskAspect;
  uniform vec2 uSize;
  uniform vec2 uMouse;
  uniform float uPen;
  uniform float uRadius;
  uniform float uSplit;
  uniform float uZoom;

  // object-fit: cover; object-position: top (the cards' CSS), scaled about the middle
  vec2 cover(vec2 uv, float ia) {
    float ca = uSize.x / uSize.y;
    uv = 0.5 + (uv - 0.5) / uZoom;
    vec2 s = ca > ia ? vec2(1.0, ia / ca) : vec2(ca / ia, 1.0);
    vec2 o = ca > ia ? vec2(0.0, 0.0) : vec2((1.0 - s.x) * 0.5, 0.0);
    return clamp(o + uv * s, 0.0, 1.0);
  }

  vec3 pic(vec2 uv) {
    vec3 m = texture2D(uMob, cover(uv, uMobAspect)).rgb;
    vec3 d = texture2D(uDesk, cover(uv, uDeskAspect)).rgb;
    return mix(m, d, uDeskMix);
  }

  void main() {
    vec2 c = vUv - uMouse;
    c.x *= uSize.x / uSize.y;
    float r = length(c);
    float mask = smoothstep(uRadius, uRadius * 5.0, r);
    float d = (mask + 1.0) * 0.5 - 1.0; // -0.5 at the cursor, 0 far away
    float w = d * uPen;
    // the dent pushes the picture away from the cursor
    vec2 off = r > 0.0001 ? (c / r) * vec2(uSize.y / uSize.x, 1.0) * (-w) * r * 0.9 : vec2(0.0);
    vec2 uv = vUv + off;
    vec2 sp = vec2(w * 0.035 * uSplit, w * 0.02 * uSplit);
    vec3 col = vec3(pic(uv + sp).r, pic(uv).g, pic(uv - sp).b);
    col *= 1.0 + w * 0.12; // the dent sits a touch in shadow
    gl_FragColor = vec4(col, 1.0);
  }
`;function C(e,t,n){let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(r)??`shader`);return r}function w(e,t,n,r){if(!window.matchMedia(`(hover: hover) and (pointer: fine)`).matches||window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let i;function a(){let e=document.createElement(`canvas`);e.className=`burst__gl`,e.setAttribute(`aria-hidden`,`true`);let t=e.getContext(`webgl`,{alpha:!1,antialias:!1});if(!t)return null;let n;try{if(n=t.createProgram(),t.attachShader(n,C(t,t.VERTEX_SHADER,x)),t.attachShader(n,C(t,t.FRAGMENT_SHADER,S)),t.linkProgram(n),!t.getProgramParameter(n,t.LINK_STATUS))throw Error(t.getProgramInfoLog(n)??`link`)}catch(e){return console.warn(`[burst-wave]`,e),null}t.useProgram(n);let r={};[`uMob`,`uDesk`,`uDeskMix`,`uMobAspect`,`uDeskAspect`,`uSize`,`uMouse`,`uPen`,`uRadius`,`uSplit`,`uZoom`].forEach(e=>r[e]=t.getUniformLocation(n,e));let i=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,i),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW);let a=t.getAttribLocation(n,`aPos`);t.enableVertexAttribArray(a),t.vertexAttribPointer(a,2,t.FLOAT,!1,0,0);let o=t.createTexture(),s=t.createTexture();for(let[e,n]of[[0,o],[1,s]])t.activeTexture(t.TEXTURE0+e),t.bindTexture(t.TEXTURE_2D,n),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE);return t.uniform1i(r.uMob,0),t.uniform1i(r.uDesk,1),{canvas:e,gl:t,U:r,texA:o,texB:s}}let o=null,s=null,c=0,l=0,u={pen:0,zoom:1,radius:.1,mx:.5,my:.5,tx:.5,ty:.5,pressed:!1,seeded:!1},d={mob:1,desk:1},f=(e,t)=>1-(1-e)**(t*60);function p(e){let t=i,r=Math.min((e-l)/1e3,.05);l=e;let a=o.querySelector(`.burst__img`),h=a.offsetWidth,g=a.offsetHeight,_=Math.min(window.devicePixelRatio||1,2),v=Math.max(1,Math.round(h*_)),y=Math.max(1,Math.round(g*_));(t.canvas.width!==v||t.canvas.height!==y)&&(t.canvas.width=v,t.canvas.height=y,t.gl.viewport(0,0,v,y));let b=s===o;u.pen+=((b?n.pen:0)-u.pen)*f(.16,r),u.zoom+=((b?1.06:1)-u.zoom)*f(.1,r),u.radius+=((b&&u.pressed?.5:n.radius)-u.radius)*f(b&&u.pressed?.5:.12,r);let x=f(.2,r);u.mx+=(u.tx-u.mx)*x,u.my+=(u.ty-u.my)*x;let S=a.querySelector(`.burst__desk`),C=S?parseFloat(getComputedStyle(S).opacity):1,{gl:w,U:T}=t;w.uniform2f(T.uSize,h,g),w.uniform2f(T.uMouse,u.mx,u.my),w.uniform1f(T.uPen,u.pen),w.uniform1f(T.uRadius,u.radius),w.uniform1f(T.uSplit,n.split),w.uniform1f(T.uZoom,u.zoom),w.uniform1f(T.uDeskMix,Number.isFinite(C)?C:1),w.uniform1f(T.uMobAspect,d.mob),w.uniform1f(T.uDeskAspect,d.desk),w.drawArrays(w.TRIANGLE_STRIP,0,4),!b&&Math.abs(u.pen)<.01&&Math.abs(u.zoom-1)<.004?m():c=requestAnimationFrame(p)}function m(){cancelAnimationFrame(c),c=0,i?.canvas.remove(),o=null}function h(e,t,n){let r=i.gl;r.activeTexture(r.TEXTURE0+n),r.bindTexture(r.TEXTURE_2D,t),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,e)}function g(e){if(r()||(i===void 0&&(i=a()),!i))return;let t=e.querySelector(`.burst__mob`),n=e.querySelector(`.burst__desk`);t&&n&&t.naturalWidth&&n.naturalWidth&&(s=e,o!==e&&(o&&m(),o=e,h(t,i.texA,0),h(n,i.texB,1),d={mob:t.naturalWidth/t.naturalHeight,desk:n.naturalWidth/n.naturalHeight},u.pen=0,u.zoom=1,u.seeded=!1,e.querySelector(`.burst__img`).append(i.canvas)),c||=(l=performance.now(),requestAnimationFrame(p)))}function _(e,t,n){let r=e.querySelector(`.burst__img`),i=r.getBoundingClientRect(),a=new DOMMatrix(getComputedStyle(r).transform),o=Math.atan2(a.b,a.a),s=t-(i.left+i.width/2),c=n-(i.top+i.height/2),l=s*Math.cos(-o)-c*Math.sin(-o),u=s*Math.sin(-o)+c*Math.cos(-o),d=r.offsetWidth||1,f=r.offsetHeight||1;return[Math.min(Math.max(l/d+.5,0),1),Math.min(Math.max(u/f+.5,0),1)]}e.forEach(e=>{let t=t=>{s===e&&([u.tx,u.ty]=_(e,t.clientX,t.clientY),u.seeded||=(u.mx=u.tx,u.my=u.ty,!0))};e.addEventListener(`pointerenter`,n=>{(n.pointerType===`mouse`||n.pointerType===`pen`)&&(g(e),t(n))}),e.addEventListener(`pointermove`,t),e.addEventListener(`pointerleave`,()=>{s===e&&(s=null),u.pressed=!1}),e.addEventListener(`pointerdown`,()=>s===e&&(u.pressed=!0)),window.addEventListener(`pointerup`,()=>u.pressed=!1)}),new MutationObserver(()=>{!t.classList.contains(`is-open`)&&o&&(s=null,m())}).observe(t,{attributes:!0,attributeFilter:[`class`]})}var T={...t.gooTitles,blur:Math.max(.16,t.gooTitles.blur*1.5)},E=16/10,D=(e,t,n)=>e[t][`c${n+1}`],O=(e,t,n)=>Math.min(Math.max(e,t),Math.max(t,n)),k=(e,t)=>t>e?e<600?`mobile`:`tablet`:`desktop`;function A(t,i){let a=structuredClone(b),o=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,s=[...i.querySelectorAll(`[data-burst-card]`)],c=[...i.querySelectorAll(`[data-burst-line]`)],l=[...i.querySelectorAll(`[data-burst-fade]`)],u=r(i),d=i.querySelector(`.burst__label`),f=i.querySelector(`[data-burst-star]`),p=[...i.querySelectorAll(`[data-burst-goo]`)].map(e=>({el:e,ink:n(`cta`)})),m=i.querySelector(`[data-burst-backdrop]`),h=t.querySelector(`[data-burst-hint]`),g=s.map((e,t)=>{let n=e=>{let n=Math.sin((t+1)*12.9898+e*78.233)*43758.5453;return n-Math.floor(n)};return{rot:n(1)*2-1,dx:n(2)*2-1,dy:n(3)*2-1,depth:.4+n(4)*.9}}),_=null,v=!1,y={mode:`desktop`,vw:1,vh:1,w:1,h:1,ax:1,ay:1};t.setAttribute(`role`,`button`),t.setAttribute(`tabindex`,`0`),t.setAttribute(`aria-label`,`Open: start a project with me`),t.setAttribute(`aria-haspopup`,`dialog`),i.inert=!0;function x(){let n=window.innerWidth,r=window.innerHeight,h=t.getBoundingClientRect(),v=h.left+h.width/2,b=h.top+h.height/2,x=k(n,r),S=s.map((e,t)=>D(a,x,t)).filter(Boolean).map(e=>[e.x,e.y]),C=x===`desktop`?Math.min(r*a.cardSize*E,n*.24):n*a[x].width,w=x===`mobile`&&!I?i.querySelector(`.burst__cta`)?.getBoundingClientRect():null,A=Math.sin(a.rotate*Math.PI/180),j=e=>e/E+e*A,M=w?w.top-14-44:0,N=w?r-16-(w.bottom+14):0;w&&(C=Math.min(C,Math.max(60,Math.min(M,N))/1.75*(C/j(C))));let P=C/E,F=(n-C)/2-Math.max(16,n*.02),L=(r-P)/2-Math.max(16,r*.03);y={mode:x,vw:n,vh:r,w:C,h:P,ax:F,ay:L},_?.kill(),_=e.timeline({paused:!0,onReverseComplete:()=>{i.classList.remove(`is-open`),e.set(t,{clearProps:`opacity`}),t.style.scale=``}});let R=o?.01:a.duration,z={s:1};_.to(m,{opacity:a.backdrop,duration:R*.5,ease:`power2.out`},0),_.fromTo(z,{s:1},{s:1.12,duration:R*.35,ease:`power2.out`,onUpdate:()=>t.style.scale=z.s.toFixed(4)},0),_.to(t,{opacity:0,duration:R*.3,ease:`power2.in`},.05*R),s.forEach((e,t)=>{if(e.hidden=t>=S.length,e.hidden)return;let[i,o]=S[t],s=g[t],c=n/2+i*F*a.spread,l=r/2+o*L*a.spread;if(w){let e=j(C)/2;l=o<0?O(l,44+e,w.top-14-e):O(l,w.bottom+14+e,r-16-e)}Object.assign(e.style,{width:`${C}px`,height:`${P}px`,left:`${c-C/2}px`,top:`${l-P/2}px`}),e.style.setProperty(`--depth`,s.depth.toFixed(3));let u=.04*R+t*a.stagger;_.fromTo(e.firstElementChild,{x:v-c,y:b-l,width:h.width,height:h.height,rotation:0,opacity:0},{x:0,y:0,width:C,height:P,rotation:s.rot*a.rotate,opacity:1,duration:R,ease:`expo.out`,immediateRender:!1},u);let d=e.querySelector(`.burst__desk`);d&&_.fromTo(d,{opacity:0},{opacity:1,duration:R*.4,ease:`power1.inOut`,immediateRender:!1},u+R*.1)});let B={k:1},V=()=>p.forEach(({el:e,ink:t})=>{let n=parseFloat(getComputedStyle(e).fontSize);t.set(B.k*T.blur*n,n,T),e.style.filter=B.k>.001&&B.k<.999?t.filter:``});_.fromTo(B,{k:1},{k:0,duration:R*.9,ease:`power2.out`,onUpdate:V,onComplete:V,immediateRender:!1},R*.3),d&&_.fromTo(d,{opacity:0,y:10},{opacity:1,y:0,duration:R*.5,ease:`power2.out`,immediateRender:!1},R*.25),f&&_.fromTo(f,{scale:0,rotation:-120},{scale:1,rotation:0,duration:R*.9,ease:`elastic.out(1, 0.5)`,immediateRender:!1},R*.4),_.fromTo(c,{yPercent:110},{yPercent:0,duration:R*.8,ease:`expo.out`,stagger:.09,immediateRender:!1},R*.28),_.fromTo(u,{opacity:0,y:18,scale:.92},{opacity:1,y:0,scale:1,duration:R*.7,ease:`back.out(1.8)`,stagger:.08,immediateRender:!1},R*.55),_.fromTo(l,{opacity:0},{opacity:1,duration:R*.5,ease:`power2.out`,immediateRender:!1},R*.6)}function S(){v||document.documentElement.classList.contains(`is-loading`)||(v=!0,P(!1),x(),i.classList.add(`is-open`),i.inert=!1,_.timeScale(1).play(0),i.querySelector(`[data-cta-primary]`)?.focus({preventScroll:!0}))}function C(){v&&(v=!1,i.inert=!0,_?.timeScale(1.7).reverse(),t.focus({preventScroll:!0}))}let A=null,j={k:0},M=()=>{t.style.scale=(1-j.k*.07).toFixed(4),h?.style.setProperty(`--fill`,j.k.toFixed(3))};function N(){v||(A?.kill(),e.killTweensOf(j),A=e.to(j,{k:1,duration:a.hold,ease:`power1.in`,onUpdate:M,onComplete:S}))}function P(t){A&&(A.kill(),A=null,t&&S(),v?(j.k=0,h?.style.setProperty(`--fill`,`0`)):e.to(j,{k:0,duration:.6,ease:`elastic.out(1, 0.45)`,onUpdate:M}))}t.addEventListener(`pointerdown`,e=>{e.button===0&&N()}),t.addEventListener(`pointerup`,()=>P(!1)),t.addEventListener(`pointerleave`,()=>P(!1)),t.addEventListener(`pointercancel`,()=>P(!1)),t.addEventListener(`contextmenu`,e=>e.preventDefault()),t.addEventListener(`keydown`,e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),S())}),i.querySelectorAll(`[data-burst-close]`).forEach(e=>e.addEventListener(`click`,C)),document.addEventListener(`keydown`,e=>{e.key===`Escape`&&v&&C()});let F=window.matchMedia(`(hover: hover) and (pointer: fine)`).matches;if(h&&F&&t.addEventListener(`pointermove`,e=>{let n=t.getBoundingClientRect();h.style.translate=`${e.clientX-n.left}px ${e.clientY-n.top}px`}),F&&!o){let e={x:0,y:0},t={x:0,y:0},n=0,r=()=>{t.x+=(e.x-t.x)*.08,t.y+=(e.y-t.y)*.08,i.style.setProperty(`--px-x`,`${(t.x*a.parallax).toFixed(2)}px`),i.style.setProperty(`--px-y`,`${(t.y*a.parallax).toFixed(2)}px`),n=Math.abs(e.x-t.x)+Math.abs(e.y-t.y)>.001?requestAnimationFrame(r):0};i.addEventListener(`pointermove`,t=>{e.x=t.clientX/innerWidth*2-1,e.y=t.clientY/innerHeight*2-1,n||=requestAnimationFrame(r)})}window.addEventListener(`resize`,()=>{v&&(x(),_.progress(1))});let I=!1,L;s.forEach((e,t)=>{let n=null;e.addEventListener(`click`,e=>I&&e.preventDefault()),e.addEventListener(`dragstart`,e=>I&&e.preventDefault()),e.addEventListener(`pointerdown`,t=>{I&&(t.preventDefault(),e.setPointerCapture(t.pointerId),n={x:t.clientX,y:t.clientY,left:parseFloat(e.style.left),top:parseFloat(e.style.top)},e.classList.add(`is-dragging`))}),e.addEventListener(`pointermove`,t=>{n&&(e.style.left=`${n.left+t.clientX-n.x}px`,e.style.top=`${n.top+t.clientY-n.y}px`)});let r=()=>{if(!n)return;n=null,e.classList.remove(`is-dragging`);let{mode:r,vw:i,vh:o,w:s,h:c,ax:l,ay:u}=y,d=D(a,r,t);if(!d)return;let f=parseFloat(e.style.left)+s/2,p=parseFloat(e.style.top)+c/2;d.x=+((f-i/2)/(l*a.spread)).toFixed(3),d.y=+((p-o/2)/(u*a.spread)).toFixed(3),L?.()};e.addEventListener(`pointerup`,r),e.addEventListener(`pointercancel`,r)});function R(e,t){I=e,L=t,i.classList.toggle(`is-arranging`,e),e&&!v&&S()}return w(s,i,a.wave,()=>I),{settings:a,open:S,close:C,refresh:()=>v&&(x(),_.progress(1)),arrange:R,layout:()=>k(innerWidth,innerHeight)}}export{v as i,b as n,y as r,A as t};