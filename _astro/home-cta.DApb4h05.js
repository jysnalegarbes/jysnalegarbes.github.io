import{t as e}from"./gsap.CvDoa17S.js";import{n as t,t as n}from"./ink-goo.Cjjsu4P5.js";var r=4,i=`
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
`,a=`
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  uniform sampler2D uTexture;

  void main () {
    gl_FragColor = max(texture2D(uTexture, vUv), 0.0);
  }
`,o=`
  precision mediump float;
  precision mediump sampler2D;
  varying highp vec2 vUv;
  uniform sampler2D uTexture;
  uniform float value;

  void main () {
    gl_FragColor = value * texture2D(uTexture, vUv);
  }
`,s=`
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
`,c=`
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
`,l=`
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
    float L = texture2D(uVelocity, vL).y;
    float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x;
    float B = texture2D(uVelocity, vB).x;
    float vorticity = R - L - T + B;
    gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
  }
`,d=`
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
`,ee=`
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
`,te=`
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
`,f=`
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
`,p=`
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
`;function m(e){let t=parseInt(e.replace(`#`,``),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]}function h({canvas:e,tintCanvas:t,tint:n,config:h,reveal:g}){let _={alpha:!1,depth:!1,stencil:!1,antialias:!1,preserveDrawingBuffer:!1},v=e.getContext(`webgl2`,_),y=v??e.getContext(`webgl`,_),b=t?.getContext(`2d`,{alpha:!1})??null;if(!y||!b&&!g)return null;let x=!!v,S,C;if(x)y.getExtension(`EXT_color_buffer_float`),S=y.HALF_FLOAT,C=!0;else{let e=y.getExtension(`OES_texture_half_float`);if(!e)return null;S=e.HALF_FLOAT_OES,C=!!y.getExtension(`OES_texture_half_float_linear`)}let w=(e,t)=>{let n=y.createTexture();y.bindTexture(y.TEXTURE_2D,n),y.texParameteri(y.TEXTURE_2D,y.TEXTURE_MIN_FILTER,y.NEAREST),y.texParameteri(y.TEXTURE_2D,y.TEXTURE_MAG_FILTER,y.NEAREST),y.texParameteri(y.TEXTURE_2D,y.TEXTURE_WRAP_S,y.CLAMP_TO_EDGE),y.texParameteri(y.TEXTURE_2D,y.TEXTURE_WRAP_T,y.CLAMP_TO_EDGE),y.texImage2D(y.TEXTURE_2D,0,e,4,4,0,t,S,null);let r=y.createFramebuffer();y.bindFramebuffer(y.FRAMEBUFFER,r),y.framebufferTexture2D(y.FRAMEBUFFER,y.COLOR_ATTACHMENT0,y.TEXTURE_2D,n,0);let i=y.checkFramebufferStatus(y.FRAMEBUFFER)===y.FRAMEBUFFER_COMPLETE;return y.deleteFramebuffer(r),y.deleteTexture(n),i},T=e=>{if(!x)return w(y.RGBA,y.RGBA)?{internalFormat:y.RGBA,format:y.RGBA}:null;let t=y;return[{internalFormat:t.R16F,format:t.RED},{internalFormat:t.RG16F,format:t.RG},{internalFormat:t.RGBA16F,format:t.RGBA}].slice(e===1?0:e===2?1:2).find(e=>w(e.internalFormat,e.format))??null},E=T(1),D=T(2);if(!E||!D)return null;let O=(e,t,n=[])=>{let r=y.createShader(e);if(y.shaderSource(r,n.map(e=>`#define ${e}\n`).join(``)+t),y.compileShader(r),!y.getShaderParameter(r,y.COMPILE_STATUS))throw Error(y.getShaderInfoLog(r)??`Shader compile failed`);return r},k=O(y.VERTEX_SHADER,i),A=(e,t=[])=>{let n=y.createProgram();if(y.attachShader(n,k),y.attachShader(n,O(y.FRAGMENT_SHADER,e,t)),y.bindAttribLocation(n,0,`aPosition`),y.linkProgram(n),!y.getProgramParameter(n,y.LINK_STATUS))throw Error(y.getProgramInfoLog(n)??`Program link failed`);let r={},i=y.getProgramParameter(n,y.ACTIVE_UNIFORMS);for(let e=0;e<i;e++){let t=y.getActiveUniform(n,e).name;r[t]=y.getUniformLocation(n,t)}return{p:n,u:r,bind:()=>y.useProgram(n)}},j;try{j={clear:A(o),clamp:A(a),splat:A(s),advection:A(c,C?[]:[`MANUAL_FILTERING`]),divergence:A(l),curl:A(u),vorticity:A(d),pressure:A(ee),gradientSubtract:A(te),display:A(f),reveal:g?A(p):null}}catch(e){return console.warn(`[fluid-trail]`,e),null}y.bindBuffer(y.ARRAY_BUFFER,y.createBuffer()),y.bufferData(y.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),y.STATIC_DRAW),y.bindBuffer(y.ELEMENT_ARRAY_BUFFER,y.createBuffer()),y.bufferData(y.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3]),y.STATIC_DRAW),y.vertexAttribPointer(0,2,y.FLOAT,!1,0,0),y.enableVertexAttribArray(0);let M=e=>{e?(y.viewport(0,0,e.width,e.height),y.bindFramebuffer(y.FRAMEBUFFER,e.fbo)):(y.viewport(0,0,y.drawingBufferWidth,y.drawingBufferHeight),y.bindFramebuffer(y.FRAMEBUFFER,null)),y.drawElements(y.TRIANGLES,6,y.UNSIGNED_SHORT,0)},N=[],P=[],F=(e,t,{internalFormat:n,format:r},i)=>{y.activeTexture(y.TEXTURE0);let a=y.createTexture();y.bindTexture(y.TEXTURE_2D,a),y.texParameteri(y.TEXTURE_2D,y.TEXTURE_MIN_FILTER,i),y.texParameteri(y.TEXTURE_2D,y.TEXTURE_MAG_FILTER,i),y.texParameteri(y.TEXTURE_2D,y.TEXTURE_WRAP_S,y.CLAMP_TO_EDGE),y.texParameteri(y.TEXTURE_2D,y.TEXTURE_WRAP_T,y.CLAMP_TO_EDGE),y.texImage2D(y.TEXTURE_2D,0,n,e,t,0,r,S,null);let o=y.createFramebuffer();return y.bindFramebuffer(y.FRAMEBUFFER,o),y.framebufferTexture2D(y.FRAMEBUFFER,y.COLOR_ATTACHMENT0,y.TEXTURE_2D,a,0),y.viewport(0,0,e,t),y.clearColor(0,0,0,1),y.clear(y.COLOR_BUFFER_BIT),N.push(a),P.push(o),{texture:a,fbo:o,width:e,height:t,texelSizeX:1/e,texelSizeY:1/t,attach(e){return y.activeTexture(y.TEXTURE0+e),y.bindTexture(y.TEXTURE_2D,a),e}}},I=(e,t,n,r)=>{let i=F(e,t,n,r),a=F(e,t,n,r);return{width:e,height:t,texelSizeX:i.texelSizeX,texelSizeY:i.texelSizeY,get read(){return i},get write(){return a},swap(){[i,a]=[a,i]}}},ne=e=>{let t=y.drawingBufferWidth,n=y.drawingBufferHeight,r=t>n?t/n:n/t,i=Math.round(e),a=Math.round(e*r);return t>n?{width:a,height:i}:{width:i,height:a}},L,R,z,B,V,re=()=>{N.splice(0).forEach(e=>y.deleteTexture(e)),P.splice(0).forEach(e=>y.deleteFramebuffer(e));let e=C?y.LINEAR:y.NEAREST,t=Math.min(y.drawingBufferWidth,y.drawingBufferHeight),n=ne(h.simResolution),r=ne(Math.min(h.dyeResolution,t));y.disable(y.BLEND),L=I(r.width,r.height,E,e),R=I(n.width,n.height,D,e),z=F(n.width,n.height,E,y.NEAREST),B=F(n.width,n.height,E,y.NEAREST),V=I(n.width,n.height,E,y.NEAREST)},H=()=>{let n=Math.min(window.devicePixelRatio||1,1.5),r=Math.max(1,Math.round(e.clientWidth*n)),i=Math.max(1,Math.round(e.clientHeight*n));e.width===r&&e.height===i&&L||(e.width=r,e.height=i,t&&(t.width=r,t.height=i),re())},U=()=>e.width/e.height,W=(e,t,n,r,i=h.intensity,a=h.splatRadius/100)=>{let{splat:o}=j;o.bind(),y.uniform1i(o.u.uTarget,R.read.attach(0)),y.uniform1f(o.u.aspectRatio,U()),y.uniform2f(o.u.point,e,t),y.uniform3f(o.u.color,n,r,0),y.uniform1f(o.u.radius,U()>1?a*U():a),M(R.write),R.swap(),y.uniform1i(o.u.uTarget,L.read.attach(0));let s=i;y.uniform3f(o.u.color,s,s,s),M(L.write),L.swap()},ie=e=>{let t=j;y.disable(y.BLEND),t.curl.bind(),y.uniform2f(t.curl.u.texelSize,R.texelSizeX,R.texelSizeY),y.uniform1i(t.curl.u.uVelocity,R.read.attach(0)),M(B),t.vorticity.bind(),y.uniform2f(t.vorticity.u.texelSize,R.texelSizeX,R.texelSizeY),y.uniform1i(t.vorticity.u.uVelocity,R.read.attach(0)),y.uniform1i(t.vorticity.u.uCurl,B.attach(1)),y.uniform1f(t.vorticity.u.curl,h.curl),y.uniform1f(t.vorticity.u.dt,e),M(R.write),R.swap(),t.divergence.bind(),y.uniform2f(t.divergence.u.texelSize,R.texelSizeX,R.texelSizeY),y.uniform1i(t.divergence.u.uVelocity,R.read.attach(0)),M(z),t.clear.bind(),y.uniform1i(t.clear.u.uTexture,V.read.attach(0)),y.uniform1f(t.clear.u.value,h.pressure),M(V.write),V.swap(),t.pressure.bind(),y.uniform2f(t.pressure.u.texelSize,R.texelSizeX,R.texelSizeY),y.uniform1i(t.pressure.u.uDivergence,z.attach(0));for(let e=0;e<h.pressureIterations;e++)y.uniform1i(t.pressure.u.uPressure,V.read.attach(1)),M(V.write),V.swap();t.gradientSubtract.bind(),y.uniform2f(t.gradientSubtract.u.texelSize,R.texelSizeX,R.texelSizeY),y.uniform1i(t.gradientSubtract.u.uPressure,V.read.attach(0)),y.uniform1i(t.gradientSubtract.u.uVelocity,R.read.attach(1)),M(R.write),R.swap(),t.advection.bind(),y.uniform2f(t.advection.u.texelSize,R.texelSizeX,R.texelSizeY),C||y.uniform2f(t.advection.u.dyeTexelSize,R.texelSizeX,R.texelSizeY);let n=R.read.attach(0);y.uniform1i(t.advection.u.uVelocity,n),y.uniform1i(t.advection.u.uSource,n),y.uniform1f(t.advection.u.dt,e),y.uniform1f(t.advection.u.dissipation,h.velocityDissipation),M(R.write),R.swap(),C||y.uniform2f(t.advection.u.dyeTexelSize,L.texelSizeX,L.texelSizeY),y.uniform1i(t.advection.u.uVelocity,R.read.attach(0)),y.uniform1i(t.advection.u.uSource,L.read.attach(1)),y.uniform1f(t.advection.u.dissipation,h.densityDissipation),M(L.write),L.swap()},G=m(n),ae=(e,t)=>{let{display:n}=j;n.bind(),y.uniform2f(n.u.texelSize,L.texelSizeX,L.texelSizeY),y.uniform1i(n.u.uTexture,L.read.attach(0)),y.uniform3f(n.u.uColor,...e),y.uniform1f(n.u.uMode,h.mode),y.uniform1f(n.u.uEdge,h.inkEdge),y.uniform1f(n.u.uSoftness,h.inkSoftness),y.uniform1f(n.u.uShading,+!!t),M(null)},K=null,oe=g?m(g.paper):[0,0,0],se=e=>{y.activeTexture(y.TEXTURE0+2),K||(K=y.createTexture(),y.bindTexture(y.TEXTURE_2D,K),y.texParameteri(y.TEXTURE_2D,y.TEXTURE_MIN_FILTER,y.LINEAR),y.texParameteri(y.TEXTURE_2D,y.TEXTURE_MAG_FILTER,y.LINEAR),y.texParameteri(y.TEXTURE_2D,y.TEXTURE_WRAP_S,y.CLAMP_TO_EDGE),y.texParameteri(y.TEXTURE_2D,y.TEXTURE_WRAP_T,y.CLAMP_TO_EDGE)),y.bindTexture(y.TEXTURE_2D,K),y.texImage2D(y.TEXTURE_2D,0,y.RGBA,y.RGBA,y.UNSIGNED_BYTE,e)};g&&se(g.source);let ce=()=>{let e=j.reveal;e.bind(),y.uniform2f(e.u.texelSize,L.texelSizeX,L.texelSizeY),y.uniform1i(e.u.uTexture,L.read.attach(0)),y.activeTexture(y.TEXTURE0+2),y.bindTexture(y.TEXTURE_2D,K),y.uniform1i(e.u.uText,2),y.uniform3f(e.u.uColor,...G),y.uniform3f(e.u.uPaper,...oe),y.uniform1f(e.u.uMode,h.mode),y.uniform1f(e.u.uEdge,h.inkEdge),y.uniform1f(e.u.uSoftness,h.inkSoftness),y.uniform1f(e.u.uShading,+!!h.shading),M(null)},q=()=>{g?ce():(ae(G,h.shading),b.drawImage(e,0,0),ae([1,1,1],!1))},J={x:0,y:0,dx:0,dy:0,inside:!1,moved:!1},le=!0,ue=(t,n)=>{if(!le){J.inside=!1;return}let r=e.getBoundingClientRect(),i=(t-r.left)/Math.max(1,r.width),a=1-(n-r.top)/Math.max(1,r.height);if(i<-.1||i>1.1||a<-.1||a>1.1)J.inside=!1;else{if(J.inside){let e=U(),t=i-J.x,n=a-J.y;e<1&&(t*=e),e>1&&(n/=e),J.dx+=t,J.dy+=n,J.moved=!0}J.x=i,J.y=a,J.inside=!0,Q=0,$()}},de=e=>{e.pointerType!==`touch`&&ue(e.clientX,e.clientY)},Y=e=>{let t=e.touches[0];t&&ue(t.clientX,t.clientY)},fe=e=>{J.inside=!1,Y(e)},pe=e=>{e.relatedTarget||(J.inside=!1)},X=0,Z=0,Q=1/0,me=e=>{X=0,H();let t=Math.min((e-Z)/1e3,1/60);Z=e,Q+=t,J.moved&&=(W(J.x,J.y,J.dx*h.splatForce,J.dy*h.splatForce),J.dx=J.dy=0,!1),ie(t),q(),Q<r&&(X=requestAnimationFrame(me))};function $(){X||document.hidden||(Z=performance.now(),X=requestAnimationFrame(me))}let he=()=>{document.hidden&&X?(cancelAnimationFrame(X),X=0):$()},ge=()=>$();return H(),window.addEventListener(`pointermove`,de,{passive:!0}),window.addEventListener(`touchstart`,fe,{passive:!0}),window.addEventListener(`touchmove`,Y,{passive:!0}),document.addEventListener(`pointerout`,pe),document.addEventListener(`visibilitychange`,he),window.addEventListener(`resize`,ge),{update(e,t){let n=e.simResolution!==void 0&&e.simResolution!==h.simResolution||e.dyeResolution!==void 0&&e.dyeResolution!==h.dyeResolution;Object.assign(h,e),t&&(G=m(t)),n&&re(),Q=0,$()},splash(e=5){for(let t=0;t<e;t++){let e=Math.random()*Math.PI*2;W(Math.random(),Math.random(),Math.cos(e)*1e3,Math.sin(e)*1e3)}Q=0,$()},splatAt(e,t,n={}){W(e,t,n.dx??0,n.dy??0,n.amount??h.intensity,n.radius??h.splatRadius/100),Q=0,$()},clampInk(){let{clamp:e}=j;e.bind(),y.uniform1i(e.u.uTexture,L.read.attach(0)),M(L.write),L.swap(),Q=0,$()},flood(e=4){W(.5,.5,0,0,e,1e4),Q=0,$()},setInput(e){le=e},setReveal(e,t){g&&(se(e),t&&(oe=m(t)),H(),q())},renderNow(){H(),q()},destroy(){X&&cancelAnimationFrame(X),window.removeEventListener(`pointermove`,de),window.removeEventListener(`touchstart`,fe),window.removeEventListener(`touchmove`,Y),document.removeEventListener(`pointerout`,pe),document.removeEventListener(`visibilitychange`,he),window.removeEventListener(`resize`,ge),N.forEach(e=>y.deleteTexture(e)),P.forEach(e=>y.deleteFramebuffer(e))}}}var g={tint:`#141918`,config:{mode:1,curl:4,densityDissipation:2.05,velocityDissipation:1.05,pressure:1,pressureIterations:22,splatRadius:.24,splatForce:500,shading:!1,simResolution:96,dyeResolution:1024,intensity:.85,inkEdge:.35,inkSoftness:.01}},_={hold:.5,duration:1.1,stagger:.03,cardSize:.3,spread:1,rotate:12,parallax:22,backdrop:.88},v={...t.gooTitles,blur:Math.max(.16,t.gooTitles.blur*1.5)},y=411/655,b=[[-.8,-.62],[-.42,-1.04],[.4,-1],[.82,-.58],[-1,.06],[1,.1],[-.76,.66],[-.4,1.04],[.42,1],[.8,.62]],x=[[-.72,-.92],[.02,-1.04],[.74,-.88],[-.7,.9],[0,1.04],[.72,.94]];function S(t,r){let i=structuredClone(_),a=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,o=[...r.querySelectorAll(`[data-burst-card]`)],s=[...r.querySelectorAll(`[data-burst-line]`)],c=[...r.querySelectorAll(`[data-burst-fade]`)],l=[...r.querySelectorAll(`[data-burst-btn]`)],u=r.querySelector(`.burst__label`),d=r.querySelector(`[data-burst-star]`),ee=[...r.querySelectorAll(`[data-burst-goo]`)].map(e=>({el:e,ink:n(`cta`)}));a||l.forEach(t=>{let r=t.querySelector(`[data-burst-btn-label]`);if(!r)return;let i=n(`cta-btn`),a={b:0},o=null,s=()=>{o?.kill();let n=parseFloat(getComputedStyle(t).fontSize),s={...v,blur:.15};r.style.filter=i.filter,o=e.timeline({onUpdate:()=>i.set(a.b*s.blur*n,n,s),onComplete:()=>r.style.filter=``}).to(a,{b:1,duration:.4,ease:`none`}).to(a,{b:0,duration:.4,ease:`none`})};[`mouseenter`,`mouseleave`,`focus`,`blur`].forEach(e=>t.addEventListener(e,s))});let te=r.querySelector(`[data-burst-backdrop]`),f=t.querySelector(`[data-burst-hint]`),p=o.map((e,t)=>{let n=e=>{let n=Math.sin((t+1)*12.9898+e*78.233)*43758.5453;return n-Math.floor(n)};return{rot:n(1)*2-1,dx:n(2)*2-1,dy:n(3)*2-1,depth:.4+n(4)*.9}}),m=null,h=!1;t.setAttribute(`role`,`button`),t.setAttribute(`tabindex`,`0`),t.setAttribute(`aria-label`,`Open: start a project with me`),t.setAttribute(`aria-haspopup`,`dialog`),r.inert=!0;function g(){let n=window.innerWidth,f=window.innerHeight,h=t.getBoundingClientRect(),g=h.left+h.width/2,_=h.top+h.height/2,S=n<1024&&f>n,C=S?x:b,w=S?n*.23/y:Math.min(f*i.cardSize,n*.48/y),T=w*y,E=(n-T)/2-Math.max(16,n*.02),D=(f-w)/2-Math.max(16,f*.03);m?.kill(),m=e.timeline({paused:!0,onReverseComplete:()=>{r.classList.remove(`is-open`),e.set(t,{clearProps:`opacity`}),t.style.scale=``}});let O=a?.01:i.duration,k={s:1};m.to(te,{opacity:i.backdrop,duration:O*.5,ease:`power2.out`},0),m.fromTo(k,{s:1},{s:1.12,duration:O*.35,ease:`power2.out`,onUpdate:()=>t.style.scale=k.s.toFixed(4)},0),m.to(t,{opacity:0,duration:O*.3,ease:`power2.in`},.05*O),o.forEach((e,t)=>{if(e.hidden=t>=C.length,e.hidden)return;let[r,a]=C[t],o=p[t],s=n/2+(r*E+o.dx*T*.12)*i.spread,c=f/2+(a*D+o.dy*w*.08)*i.spread;Object.assign(e.style,{width:`${T}px`,height:`${w}px`,left:`${s-T/2}px`,top:`${c-w/2}px`}),e.style.setProperty(`--depth`,o.depth.toFixed(3)),m.fromTo(e.firstElementChild,{x:g-s,y:_-c,scale:h.height/w,rotation:0,opacity:0},{x:0,y:0,scale:1,rotation:o.rot*i.rotate,opacity:1,duration:O,ease:`expo.out`,immediateRender:!1},.04*O+t*i.stagger)});let A={k:1},j=()=>ee.forEach(({el:e,ink:t})=>{let n=parseFloat(getComputedStyle(e).fontSize);t.set(A.k*v.blur*n,n,v),e.style.filter=A.k>.001&&A.k<.999?t.filter:``});m.fromTo(A,{k:1},{k:0,duration:O*.9,ease:`power2.out`,onUpdate:j,onComplete:j,immediateRender:!1},O*.3),u&&m.fromTo(u,{opacity:0,y:10},{opacity:1,y:0,duration:O*.5,ease:`power2.out`,immediateRender:!1},O*.25),d&&m.fromTo(d,{scale:0,rotation:-120},{scale:1,rotation:0,duration:O*.9,ease:`elastic.out(1, 0.5)`,immediateRender:!1},O*.4),m.fromTo(s,{yPercent:110},{yPercent:0,duration:O*.8,ease:`expo.out`,stagger:.09,immediateRender:!1},O*.28),m.fromTo(l,{opacity:0,y:18,scale:.92},{opacity:1,y:0,scale:1,duration:O*.7,ease:`back.out(1.8)`,stagger:.08,immediateRender:!1},O*.55),m.fromTo(c,{opacity:0},{opacity:1,duration:O*.5,ease:`power2.out`,immediateRender:!1},O*.6)}function S(){h||document.documentElement.classList.contains(`is-loading`)||(h=!0,O(!1),g(),r.classList.add(`is-open`),r.inert=!1,m.timeScale(1).play(0),r.querySelector(`[data-burst-primary]`)?.focus({preventScroll:!0}))}function C(){h&&(h=!1,r.inert=!0,m?.timeScale(1.7).reverse(),t.focus({preventScroll:!0}))}let w=null,T={k:0},E=()=>{t.style.scale=(1-T.k*.07).toFixed(4),f?.style.setProperty(`--fill`,T.k.toFixed(3))};function D(){h||(w?.kill(),e.killTweensOf(T),w=e.to(T,{k:1,duration:i.hold,ease:`power1.in`,onUpdate:E,onComplete:S}))}function O(t){w&&(w.kill(),w=null,t&&S(),h?(T.k=0,f?.style.setProperty(`--fill`,`0`)):e.to(T,{k:0,duration:.6,ease:`elastic.out(1, 0.45)`,onUpdate:E}))}t.addEventListener(`pointerdown`,e=>{e.button===0&&D()}),t.addEventListener(`pointerup`,()=>O(!1)),t.addEventListener(`pointerleave`,()=>O(!1)),t.addEventListener(`pointercancel`,()=>O(!1)),t.addEventListener(`contextmenu`,e=>e.preventDefault()),t.addEventListener(`keydown`,e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),S())}),r.querySelectorAll(`[data-burst-close]`).forEach(e=>e.addEventListener(`click`,C)),document.addEventListener(`keydown`,e=>{e.key===`Escape`&&h&&C()});let k=window.matchMedia(`(hover: hover) and (pointer: fine)`).matches;if(f&&k&&t.addEventListener(`pointermove`,e=>{let n=t.getBoundingClientRect();f.style.translate=`${e.clientX-n.left}px ${e.clientY-n.top}px`}),k&&!a){let e={x:0,y:0},t={x:0,y:0},n=0,a=()=>{t.x+=(e.x-t.x)*.08,t.y+=(e.y-t.y)*.08,r.style.setProperty(`--px-x`,`${(t.x*i.parallax).toFixed(2)}px`),r.style.setProperty(`--px-y`,`${(t.y*i.parallax).toFixed(2)}px`),n=Math.abs(e.x-t.x)+Math.abs(e.y-t.y)>.001?requestAnimationFrame(a):0};r.addEventListener(`pointermove`,t=>{e.x=t.clientX/innerWidth*2-1,e.y=t.clientY/innerHeight*2-1,n||=requestAnimationFrame(a)})}return window.addEventListener(`resize`,()=>{h&&(g(),m.progress(1))}),{settings:i,open:S,close:C,refresh:()=>h&&(g(),m.progress(1))}}export{h as i,_ as n,g as r,S as t};