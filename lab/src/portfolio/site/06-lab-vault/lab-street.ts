// Lab dashboard layout 6 "Street": a photo as the background, in one of two
// treatments (hand-written WebGL, no dependencies):
//  - woodcut: fine dark hatch lines that only appear in the shadows, thin and
//    quiet, redrawn ("boiled") a few times a second like a hand-pulled print
//  - liquid:  the photo ripples under the pointer and drifts slowly, like it
//    is seen through water
// Both lean a few pixels with the pointer. Reduced motion draws one still frame.

export type StreetMode = 'woodcut' | 'liquid';

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `
precision mediump float;
varying vec2 v;
uniform sampler2D tex;
uniform vec2 res;
uniform vec2 img;
uniform float t;
uniform float dpr;
uniform vec2 ptr;      // -1..1, y up
uniform vec2 hit;      // 0..1, y up (ripple centre)
uniform float vel;
uniform float mode;    // 0 woodcut, 1 liquid
uniform float boil;

void main() {
  float ra = res.x / res.y;
  float ri = img.x / img.y;
  vec2 uv = v - .5;
  if (ra > ri) uv.y *= ri / ra; else uv.x *= ra / ri;
  uv *= .93;
  uv += ptr * vec2(.012, .012);
  vec3 add = vec3(0.);

  if (mode > .5) {
    vec2 p = v * vec2(ra, 1.);
    vec2 q = hit * vec2(ra, 1.);
    float d = distance(p, q);
    float rip = sin(d * 38. - t * 3.2) * exp(-d * 5.) * (.18 + vel);
    uv += normalize(p - q + 1e-4) * rip * .014;
    uv += .0035 * vec2(
      sin(v.y * 11. + t * .7 + sin(v.x * 5. + t * .4) * 1.5),
      cos(v.x * 9. + t * .6 + sin(v.y * 6. - t * .3) * 1.5));
    add = vec3(rip * .12);
  }

  vec3 col = texture2D(tex, uv + .5).rgb;
  float lum = dot(col, vec3(.299, .587, .114));
  col = mix(vec3(lum), col, .82) * .9;

  if (mode < .5) {
    vec2 f = gl_FragCoord.xy / dpr;
    float ph = (f.x * .55 + f.y) / 13. + sin(f.y * .03 + boil) * .22 + sin(f.x * .021 - boil * 1.3) * .16;
    float l = abs(fract(ph) - .5) * 2.;
    float thick = pow(1. - lum, 2.6) * .5;
    float ink = 1. - smoothstep(thick - .12, thick, l);
    col *= 1. - ink * .5;
  }

  gl_FragColor = vec4(col + add, 1.);
}`;

export function mountStreet(canvas: HTMLCanvasElement, mode: StreetMode, src: string, active: () => boolean) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const sh = (type: number, code: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('street shader:', gl.getProgramInfoLog(prog));
    return;
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = (n: string) => gl.getUniformLocation(prog, n);
  const U = { res: u('res'), img: u('img'), t: u('t'), dpr: u('dpr'), ptr: u('ptr'), hit: u('hit'), vel: u('vel'), mode: u('mode'), boil: u('boil') };
  gl.uniform1f(U.mode, mode === 'liquid' ? 1 : 0);

  let ready = false;
  const image = new Image();
  image.onload = () => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform2f(U.img, image.naturalWidth, image.naturalHeight);
    ready = true;
    draw(0);
  };
  image.src = src;

  let dpr = 1;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.res, canvas.width, canvas.height);
    gl.uniform1f(U.dpr, dpr);
    if (ready) draw(last);
  };

  // Pointer: eased lean, ripple centre follows, vel = how fast it is moving
  let tx = 0, ty = 0, cx = 0, cy = 0, hx = 0.5, hy = 0.5, vel = 0, px = 0, py = 0;
  addEventListener(
    'pointermove',
    (e) => {
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = -((e.clientY / innerHeight) * 2 - 1);
      vel = Math.min(1, vel + Math.hypot(e.clientX - px, e.clientY - py) / 400);
      px = e.clientX;
      py = e.clientY;
    },
    { passive: true },
  );

  let last = 0;
  const draw = (t: number) => {
    last = t;
    gl.uniform1f(U.t, t);
    gl.uniform2f(U.ptr, cx, cy);
    gl.uniform2f(U.hit, hx, hy);
    gl.uniform1f(U.vel, vel);
    gl.uniform1f(U.boil, Math.floor(t * 6) * 1.7);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  resize();
  addEventListener('resize', resize);
  if (reduced) return;

  let prev = performance.now();
  const tick = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - prev) / 1000)); // never snap on dt = 0
    prev = now;
    if (ready && active() && !document.hidden) {
      const k = 1 - Math.exp(-dt * 4);
      cx += (tx - cx) * k;
      cy += (ty - cy) * k;
      hx += ((tx * 0.5 + 0.5) - hx) * (1 - Math.exp(-dt * 9));
      hy += ((ty * 0.5 + 0.5) - hy) * (1 - Math.exp(-dt * 9));
      vel *= Math.exp(-dt * 1.8);
      draw(now / 1000);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
