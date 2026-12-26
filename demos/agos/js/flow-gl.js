/*
  FlowGL: the hero picture as one WebGL surface (hand-written, no library).
  - Reveal: a waterline rises through the frame and uncovers the photo, with a
    thin foam edge. "Agos" means current, so the page opens with water moving.
  - Current: the cursor pushes a ripple through the picture, scaled by its speed.
  - Shape: the rounded frame and the V notch are drawn in the shader, so they can
    flatten smoothly as the frame widens on scroll.
  Public API: new FlowGL(canvas, src) -> { ready:Promise<bool>, set(name, v), destroy() }
  One context per page. Loop pauses off-screen and in hidden tabs. No texture
  reads inside branches (kept out of per-pixel conditionals on purpose).
*/
(function () {
  'use strict';

  var VERT = 'attribute vec2 p;varying vec2 vUv;void main(){vUv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';

  var FRAG = [
    'precision highp float;',
    'varying vec2 vUv;',
    'uniform sampler2D uTex;',
    'uniform vec2 uRes;uniform vec2 uImg;',
    'uniform float uAmb;uniform float uTime,uReveal,uDip,uRad,uShift,uZoom,uVel;',
    'uniform vec2 uPtr;',
    'float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}',
    'void main(){',
    '  vec2 px=vUv*uRes;',
    '  vec2 c=px-uRes*.5;',
    // frame: rounded box, minus the V notch cut from the top edge
    '  float d=-rbox(c,uRes*.5,uRad);',
    '  float hw=uRes.x*.5;',
    '  float vy=uDip*(1.-abs(c.x)/hw);',
    '  float slope=uDip/hw;',
    '  float dv=(px.y-vy)/sqrt(1.+slope*slope);',
    '  float shape=smoothstep(0.,1.5,min(d,dv));',
    // water level: rises from the bottom, wavy edge
    '  float wave=.022*sin(vUv.x*8.+uTime*2.1)+.011*sin(vUv.x*21.-uTime*3.3)+.006*sin(vUv.x*47.+uTime*5.);',
    '  float level=mix(1.14,-.16,uReveal)+wave;',
    '  float edge=vUv.y-level;',
    '  float vis=smoothstep(0.,.012,edge);',
    '  float foam=smoothstep(.05,0.,abs(edge-.006))*(1.-smoothstep(.9,1.,uReveal));',
    // cursor current
    '  vec2 pv=vUv-uPtr;pv.x*=uRes.x/uRes.y;',
    '  float dist=length(pv);',
    '  float k=exp(-dist*dist*16.)*uVel;',
    '  vec2 flow=normalize(pv+1e-4)*sin(dist*34.-uTime*4.5)*.014*k;',
    // slow ambient drift once the water has settled
    '  float calm=smoothstep(.85,1.,uReveal);',
    '  vec2 amb=vec2(sin(vUv.y*13.+uTime*.7),cos(vUv.x*10.+uTime*.6))*.0022*calm*uAmb;',
    // cover-fit the photo, with zoom + scroll shift
    '  float sc=max(uRes.x/uImg.x,uRes.y/uImg.y);',
    '  vec2 uv=(vUv-.5)*uRes/(uImg*sc)/uZoom+.5;',
    '  uv.y+=uShift;',
    '  uv+=flow+amb;',
    '  uv=clamp(uv,.001,.999);',
    '  vec3 col=texture2D(uTex,uv).rgb;',
    // grade toward the brand: cool the shadows, warm the highlights a touch
    '  float l=dot(col,vec3(.299,.587,.114));',
    '  col=mix(col,col*vec3(.94,1.,1.01),1.-l);',
    '  col=mix(col,col*vec3(1.03,1.,.96),l*.6);',
    // foam and a faint light band under the waterline
    '  vec3 foamCol=vec3(.86,.96,.95);',
    '  col=mix(col,foamCol,foam*.85);',
    '  col+=vec3(.05,.1,.1)*smoothstep(.22,0.,edge)*(1.-calm);',
    '  float a=shape*max(vis,foam*.9);',
    '  gl_FragColor=vec4(col*a,a);',
    '}'
  ].join('\n');

  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function FlowGL(canvas, src, opts) {
    opts = opts || {};
    var self = this;
    var gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
    if (!gl) { this.ready = Promise.resolve(false); return; }

    var prog = gl.createProgram();
    try {
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (e) { this.ready = Promise.resolve(false); return; }
    gl.useProgram(prog);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    var U = {};
    ['uTex', 'uRes', 'uImg', 'uTime', 'uReveal', 'uDip', 'uRad', 'uShift', 'uZoom', 'uVel', 'uPtr', 'uAmb'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

    var st = { reveal: opts.reveal == null ? 0 : opts.reveal, dip: 0.0577, rad: 30, shift: 0, zoom: 1.06 };
    var ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, vel: 0, last: 0 };
    var dpr = Math.min(window.devicePixelRatio || 1, opts.maxDpr || 1.75);
    var settledAt = 0, visible = true, alive = true, running = false, t0 = performance.now(), last = t0, imgW = 1, imgH = 1;

    function size() {
      var r = canvas.getBoundingClientRect();
      var w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      return r;
    }

    function frame(now) {
      running = false;
      if (!alive || !visible || document.hidden) return;
      var dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
      last = now;
      ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 9);
      ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 9);
      ptr.vel *= Math.pow(0.04, dt);            // decays on its own, never snaps
      size();
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform2f(U.uImg, imgW, imgH);
      gl.uniform1f(U.uTime, (now - t0) / 1000);
      if (st.reveal >= 0.99 && !settledAt) settledAt = now;
      if (st.reveal < 0.99) settledAt = 0;
      var amb = settledAt ? Math.max(0, 1 - (now - settledAt) / 5000) : 1;
      gl.uniform1f(U.uAmb, amb);
      gl.uniform1f(U.uReveal, st.reveal);
      gl.uniform1f(U.uDip, st.dip * canvas.width);
      gl.uniform1f(U.uRad, st.rad * dpr);
      gl.uniform1f(U.uShift, st.shift);
      gl.uniform1f(U.uZoom, st.zoom);
      gl.uniform1f(U.uVel, Math.min(ptr.vel, 1.4));
      gl.uniform2f(U.uPtr, ptr.x, ptr.y);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      // rest once the drift has faded and the pointer is still (wakes on move / scroll / set)
      if (amb > 0 || ptr.vel > 0.004 || Math.abs(ptr.tx - ptr.x) + Math.abs(ptr.ty - ptr.y) > 0.0005) kick();
    }
    function kick() { if (!running && alive) { running = true; requestAnimationFrame(frame); } }

    function onMove(e) {
      var r = canvas.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      var now = performance.now(), dt = Math.max(16, now - ptr.last);
      var speed = Math.hypot(x - ptr.tx, (y - ptr.ty) * r.height / r.width) / (dt / 1000);
      ptr.vel = Math.min(1.4, ptr.vel * 0.6 + speed * 0.5);
      ptr.tx = x; ptr.ty = y; ptr.last = now;
      last = now; kick();
    }
    function onLeave() { ptr.vel *= 0.4; }

    var io = new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) { last = performance.now(); kick(); } });
    io.observe(canvas);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { last = performance.now(); kick(); } });
    addEventListener('resize', function () { kick(); });
    if (window.matchMedia('(hover: hover)').matches) {
      canvas.parentElement.addEventListener('pointermove', onMove, { passive: true });
      canvas.parentElement.addEventListener('pointerleave', onLeave);
    }

    this.set = function (name, v) { st[name] = v; kick(); };
    this.get = function (name) { return st[name]; };
    this.destroy = function () { alive = false; io.disconnect(); var ext = gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); };

    this.ready = new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        try {
          imgW = img.naturalWidth; imgH = img.naturalHeight;
          var tex = gl.createTexture();
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
          // non power of two: clamp + linear, no mipmaps
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.uniform1i(U.uTex, 0);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          kick();
          resolve(true);
        } catch (e) { resolve(false); }
      };
      img.onerror = function () { resolve(false); };
      img.src = src;
    });
  }

  window.FlowGL = FlowGL;
})();
