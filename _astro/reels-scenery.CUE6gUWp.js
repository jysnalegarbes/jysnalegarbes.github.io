var e=14,t=6,n={text:`#f6fbff`,soft:`#d3e2ee`,halo:`4, 8, 18`,chip:`rgba(6, 10, 22, 0.86)`},r={text:`#13201c`,soft:`#263a33`,halo:`255, 250, 236`,chip:`rgba(255, 251, 240, 0.92)`,light:!0},i=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},a=e=>e===`lagoon`&&Date.now()<Date.parse(`2027-01-02T06:30+08:00`),o={lagoon:{name:`Lantern Lagoon`,hz:.55,...n,text:`#f2fff9`,soft:`#c4ecdf`,halo:`1, 12, 16`,accent:`#ffc163`,on:`#17110a`,edge:`#ffc163`,base:`#04161a`,data:(n,r,a,o,s)=>{let c=(e,t)=>{let n=e-s.x,r=t-s.y,i=Math.hypot(n,r)+.001,a=s.on*Math.exp(-(i*i)/.03);return[e+n/i*a*.09,t+r/i*a*.09,a]},l=new Float32Array(56),u=new Float32Array(24);for(let t=0;t<e;t++){let s=(i(t,2)+n*(.006+i(t,3)*.009))%1,u=Math.min(1,s*8)*Math.min(1,(1-s)*5),[d,f,p]=c((i(t,1)-.5)*r+Math.sin(n*.25+t*2)*.012,a+.02+s*(1.05-a));l.set([d,f,(.007+i(t,4)*.011)*(.7+s*.6)*(1+p*.5),t<o*e?u*(.9+.1*Math.sin(n*7+t*5)+p*.7):0],t*4)}for(let e=0;e<t;e++){let s=.12+i(e,5)*.85,[l,d,f]=c((((i(e,6)+n*.004*(e%2?1:-1)*(.5+s))%1+1)%1-.5)*r*1.1,a*(1-s)+Math.sin(n*1.1+e)*.003);u.set([l,Math.min(d,a-.01),.007+s*.018,e<o*t?.95+f*.7:0],e*4)}return{uL:l,uF:u}},body:`
uniform vec4 uL[${e}];
uniform vec4 uF[${t}];
vec3 lantern(vec2 p, vec4 l, vec3 col) {
  vec2 q = (p - l.xy) / l.z;
  float d2 = dot(q, q);
  col += vec3(1.0, 0.5, 0.14) * l.w * uGlow * (0.34 * exp(-d2 * 0.22) + 0.09 * exp(-d2 * 0.025));
  float body = 1.0 - smoothstep(0.85, 1.05, length(q * vec2(1.3 - 0.22 * q.y, 1.0)));
  vec3 paper = mix(vec3(1.0, 0.87, 0.52), vec3(0.93, 0.37, 0.09), clamp(q.y * 0.6 + 0.5, 0.0, 1.0));
  return mix(col, paper, body * min(1.0, l.w * 1.4));
}
vec3 above(vec2 p, float asp, float hz) {
  vec2 still_ = p;
  p.x = lean(p, 0.012).x;
  float up = p.y - hz, xn = p.x / asp;
  vec3 col = mix(vec3(0.075, 0.34, 0.33), vec3(0.012, 0.055, 0.092), smoothstep(0.0, 0.5, up));
  col += vec3(0.1, 0.07, 0.02) * exp(-up * 14.0);
  col += vec3(0.75, 0.95, 0.9) * twinkle(p, 70.0, 0.045) * smoothstep(0.04, 0.25, up);
  float m = length(p - vec2(-asp * 0.3, hz + 0.33));
  col += vec3(0.45, 0.75, 0.62) * 0.28 * exp(-m * 11.0);
  col = mix(col, vec3(0.93, 0.98, 0.86) - 0.12 * noise(p * 90.0), 1.0 - smoothstep(0.038, 0.041, m));
  float far = 0.025 + 0.085 * noise(vec2(p.x * 4.0 + 9.0, 0.0)) + 0.03 * noise(vec2(p.x * 15.0, 2.0));
  col = mix(col, vec3(0.028, 0.16, 0.175), 1.0 - smoothstep(far - 0.003, far + 0.003, up));
  float side = smoothstep(0.2, 0.47, abs(xn) + 0.05 * noise(vec2(p.x * 7.0, 4.0)));
  float near = side * (0.13 + 0.2 * smoothstep(0.25, 0.75, noise(vec2(p.x * 6.5 + 3.0, 1.0))) + 0.05 * noise(vec2(p.x * 24.0, up * 9.0)))
    + side * 0.02 * noise(vec2(p.x * 80.0, 7.0));
  float rock = 1.0 - smoothstep(near - 0.002, near + 0.002, up);
  vec3 stone = vec3(0.008, 0.055, 0.062) + vec3(0.02, 0.09, 0.08) * noise(vec2(p.x * 55.0, up * 16.0)) * smoothstep(near - 0.12, near, up);
  stone += vec3(0.08, 0.22, 0.18) * exp(-(near - up) * 130.0) * step(up, near);
  col = mix(col, stone, rock * step(0.004, near));
  vec2 h = vec2(p.x - asp * 0.27, up);
  float wood = min(box(h - vec2(0.0, 0.03), vec2(0.052, 0.004)), box(h - vec2(0.0, 0.053), vec2(0.04, 0.022)));
  wood = min(wood, box(vec2(abs(abs(h.x) - 0.026) - 0.012, h.y - 0.014), vec2(0.0025, 0.016)));
  float roof1 = max(abs(h.y - 0.089) - 0.014, abs(h.x) - (0.07 - (h.y - 0.075) * 1.6));
  float roof2 = max(abs(h.y - 0.12) - 0.012, abs(h.x) - (0.042 - (h.y - 0.108) * 1.7));
  wood = min(wood, min(roof1, roof2));
  col += vec3(1.0, 0.55, 0.16) * uGlow * 0.3 * exp(-length((h - vec2(0.0, 0.05)) * vec2(1.0, 1.7)) * 22.0);
  col = mix(col, vec3(0.012, 0.045, 0.045), fill(wood));
  float win = min(box(vec2(abs(h.x) - 0.019, h.y - 0.052), vec2(0.008, 0.012)), box(h - vec2(0.0, 0.05), vec2(0.006, 0.016)));
  col = mix(col, vec3(1.0, 0.76, 0.34), fill(win));
  for (int i = 0; i < ${e}; i++) col = lantern(still_, uL[i], col);
  return col;
}
vec3 render(vec2 p, float asp, float hz) {
  if (p.y >= hz) return above(p, asp, hz);
  float d = hz - p.y, deep = d / (d + 0.12);
  float wave = noise(vec2(p.x * 11.0, deep * 46.0 - uTime * 1.3)) + 0.5 * noise(vec2(p.x * 31.0 + uTime * 0.6, deep * 90.0 - uTime * 2.0)) - 0.75;
  float calm = near((p - uM) * vec2(1.0, 2.4), 0.14);
  vec2 off = vec2(wave * (0.006 + 0.035 * deep), wave * 0.012) * (1.0 - 0.85 * calm);
  vec3 col = above(vec2(p.x + off.x, hz + d * 0.92 + abs(off.y)), asp, hz) * vec3(0.55, 0.72, 0.72);
  col = mix(col, vec3(0.008, 0.06, 0.066), smoothstep(0.0, 0.75, d) * 0.8);
  col += vec3(0.1, 0.3, 0.24) * max(wave, 0.0) * (0.12 + 0.6 * exp(-abs(p.x + asp * 0.3) * 8.0)) + vec3(0.06, 0.2, 0.17) * calm;
  col += vec3(0.25, 0.5, 0.42) * exp(-d * 220.0) * 0.5;
  for (int i = 0; i < ${t}; i++) {
    vec4 f = uF[i];
    float under = f.y - p.y;
    float streak = exp(-pow((p.x - f.x + wave * 0.02) / (f.z * 0.9), 2.0)) * exp(-max(under, 0.0) / (f.z * 7.0)) * step(0.0, under);
    col += vec3(1.0, 0.55, 0.15) * streak * clamp(0.55 + wave * 1.6, 0.0, 1.0) * f.w * uGlow * 0.7;
    col = lantern(p, f, col);
  }
  return col;
}`},desk:{name:`Midnight Desk`,hz:.5,...n,soft:`#e6d9c4`,accent:`#ffc163`,on:`#1c1206`,edge:`#ffc163`,base:`#120d12`,body:`
vec3 render(vec2 p, float asp, float hz) {
  float up = p.y - hz;
  vec2 lamp = vec2(asp * 0.28, hz + 0.34);
  vec3 col = mix(vec3(0.085, 0.07, 0.1), vec3(0.028, 0.026, 0.05), smoothstep(0.0, 0.5, up));
  // Window with the night outside
  vec2 w = p - vec2(-asp * 0.33, hz + 0.35);
  if (box(w, vec2(0.09, 0.12)) < 0.0) {
    col = mix(vec3(0.05, 0.11, 0.2), vec3(0.015, 0.03, 0.08), w.y * 3.0 + 0.5) + twinkle(p, 60.0, 0.1) * 0.8;
    float town = -0.08 + 0.07 * hash(vec2(floor(w.x * 34.0), 1.0));
    if (w.y < town) col = vec3(0.01, 0.015, 0.03) + vec3(1.0, 0.75, 0.35) * step(0.82, hash(floor(w * vec2(120.0, 90.0)))) * 0.8;
    col += glow(w - vec2(0.04, 0.09), 0.028) * vec3(0.9, 0.95, 1.0);
  }
  col = mix(col, vec3(0.16, 0.12, 0.11), fill(min(min(box(w, vec2(0.004, 0.125)), box(w, vec2(0.095, 0.004))), abs(box(w, vec2(0.093, 0.123))) - 0.006)));
  // Desk top in perspective, the green mat on it
  if (up < 0.0) {
    float depth = 0.16 / (-up + 0.05);
    vec2 d = vec2(p.x * depth, depth);
    col = vec3(0.16, 0.085, 0.05) * (0.7 + 0.5 * noise(vec2(d.x * 3.0, d.y * 40.0)));
    float mat = fill(box(vec2(p.x, up + 0.3), vec2(asp * 0.36 - up * 0.2, 0.26)));
    float grid = smoothstep(0.93, 1.0, max(abs(sin(d.x * 16.0)), abs(sin(d.y * 16.0))));
    col = mix(col, vec3(0.05, 0.2, 0.14) + grid * vec3(0.07, 0.17, 0.12), mat);
  }
  col += vec3(0.35, 0.22, 0.09) * exp(-abs(up) * 90.0) * 0.6;
  col += col * near(p - uM, 0.17) * 2.2 + vec3(1.0, 0.68, 0.3) * near(p - uM, 0.12) * 0.16 * uGlow;
  // The lamp: its cone of light, pool on the desk and silhouette
  vec2 l = p - lamp;
  float cone = smoothstep(0.1, -0.05, abs(l.x + l.y * 0.25) + l.y * 0.55) * step(l.y, 0.0);
  col += vec3(1.0, 0.68, 0.3) * uGlow * (cone * 0.2 * exp(l.y * 1.6) + 0.34 * glow((p - vec2(lamp.x - 0.06, hz - 0.1)) * vec2(0.55, 1.6), 0.18));
  col += vec3(1.0, 0.8, 0.45) * specks(part(p, 0.12, 0.6), 40.0, vec2(0.004, 0.008), 0.35, 0.14, 3.0) * max(cone, near(p - uM, 0.14)) * 0.8;
  float shade = max(abs(l.y - 0.022) - 0.026, abs(l.x) - (0.03 - (l.y - 0.02) * 0.9));
  float arm = box(l - vec2(0.075, -0.02), vec2(0.004, 0.09));
  arm = min(arm, box(l - vec2(0.04, 0.062), vec2(0.038, 0.004)));
  arm = min(arm, box(l - vec2(0.075, -0.33), vec2(0.04, 0.008)));
  arm = min(arm, box(l - vec2(0.075, -0.22), vec2(0.004, 0.11)));
  col = mix(col, vec3(0.03, 0.025, 0.03), fill(min(shade, arm)));
  col += vec3(1.0, 0.85, 0.55) * glow(l * vec2(1.0, 3.0) + vec2(0.0, 0.012), 0.028) * uGlow;
  // Paper scraps drifting
  for (int i = 0; i < 9; i++) {
    float n = float(i), fall = fract(hash(vec2(n, 1.0)) + uTime * (0.008 + 0.008 * hash(vec2(n, 2.0))));
    vec2 q = p - flee(vec2((hash(vec2(n, 3.0)) - 0.5) * asp + sin(uTime * 0.4 + n) * 0.03, 1.05 - fall * 1.1), 0.18, 0.11);
    float a = uTime * 0.3 * (hash(vec2(n, 4.0)) - 0.5) * 3.0 + n;
    q = mat2(cos(a), sin(a), -sin(a), cos(a)) * q;
    col = mix(col, vec3(0.9, 0.86, 0.76) * (0.35 + 0.65 * glow(p - lamp, 0.55)), fill(box(q, vec2(0.012, 0.008))) * step(n, 8.0 * uAmount));
  }
  return col;
}`},paper:{name:`Paper Theatre`,hz:.5,...r,accent:`#c2410c`,on:`#fff7ec`,edge:`#c2410c`,base:`#f4e3c3`,body:`
float layer(vec2 p, float base, float amp, float freq, float seed) {
  return p.y - (base + amp * noise(vec2(p.x * freq + seed, seed)) + amp * 0.3 * sin(p.x * freq * 2.3 + seed));
}
vec3 cut(vec3 col, float d, vec3 paint, vec2 p) {
  col *= 1.0 - 0.22 * exp(-max(d, 0.0) * 55.0) * step(0.0, d);
  return mix(col, paint * (0.96 + 0.08 * noise(p * 260.0)), fill(d));
}
vec3 render(vec2 p, float asp, float hz) {
  float up = p.y - hz;
  vec3 col = mix(vec3(0.99, 0.87, 0.66), vec3(0.72, 0.87, 0.86), smoothstep(0.0, 0.5, up)) * (0.97 + 0.05 * noise(p * 240.0));
  vec2 sun = lean(p, 0.008) - vec2(-asp * 0.28, hz + 0.3);
  for (int i = 3; i > 0; i--) col = cut(col, length(sun) - 0.045 - float(i) * 0.028, mix(vec3(1.0, 0.72, 0.3), col, float(i) * 0.24), p);
  col = cut(col, length(sun) - 0.05, vec3(1.0, 0.62, 0.22), p);
  // Clouds on strings
  for (int i = 0; i < 4; i++) {
    float n = float(i);
    vec2 c = p - flee(vec2((hash(vec2(n, 7.0)) - 0.5) * asp + sin(uTime * 0.25 + n * 2.0) * 0.04, hz + 0.24 + 0.2 * hash(vec2(n, 8.0))), 0.18, 0.09) + uLook * vec2(0.015, 0.0);
    col = mix(col, vec3(0.45, 0.38, 0.3), fill(box(c - vec2(0.0, 0.5), vec2(0.0006, 0.5))) * 0.5);
    float d = min(min(length(c) - 0.035, length(c - vec2(0.04, -0.01)) - 0.026), length(c + vec2(0.042, 0.01)) - 0.028);
    col = cut(col, max(d, -c.y - 0.022), vec3(1.0, 0.98, 0.93), p);
  }
  float s = uScroll * 0.06;
  col = cut(col, layer(lean(p, 0.02), hz - 0.02 + s * 0.3, 0.14, 3.0, 2.0), vec3(0.56, 0.72, 0.62), p);
  col = cut(col, layer(lean(p, 0.04), hz - 0.12 + s * 0.6, 0.12, 3.6, 9.0), vec3(0.93, 0.66, 0.42), p);
  col = cut(col, layer(lean(p, 0.065), hz - 0.24 + s, 0.11, 4.2, 4.0), vec3(0.42, 0.6, 0.47), p);
  col = cut(col, layer(lean(p, 0.095), hz - 0.4 + s * 1.5, 0.1, 5.0, 13.0), vec3(0.97, 0.9, 0.76), p);
  // Paper lanterns hanging from the flies
  for (int i = 0; i < 6; i++) {
    float n = float(i), x = (n / 5.0 - 0.5) * asp * 0.96, len = 0.07 + 0.1 * hash(vec2(n, 2.0));
    float swing = sin(uTime * 0.8 + n * 1.7) * 0.012 + sign(x - uM.x) * 0.07 * near(vec2(x, 1.0 - len) - uM, 0.16);
    vec2 c = p - vec2(x + swing, 1.0 - len);
    col = mix(col, vec3(0.45, 0.3, 0.2), fill(box(vec2(p.x - x - swing * (1.0 - p.y) / len, p.y - 1.0 + len * 0.5), vec2(0.0008, len * 0.5))));
    col = mix(col, vec3(1.0, 0.75, 0.4), 0.5 * uGlow * glow(c, 0.06));
    float body = length(c * vec2(1.0, 1.25)) - 0.028;
    col = cut(col, body, mix(vec3(0.89, 0.34, 0.2), vec3(1.0, 0.73, 0.33), 0.5 + 0.5 * sin(c.x * 260.0)), p);
    col = mix(col, vec3(0.35, 0.22, 0.16), fill(box(vec2(c.x, abs(c.y) - 0.024), vec2(0.012, 0.003))));
  }
  return col;
}`},islands:{name:`Floating Islands`,hz:.52,scrim:.55,...n,soft:`#ffe6d6`,halo:`38, 14, 48`,chip:`rgba(36, 16, 48, 0.86)`,accent:`#ffb347`,on:`#241004`,edge:`#ffb347`,base:`#2a1446`,body:`
vec3 isle(vec3 col, vec2 p, vec2 at, float s, float seed) {
  at = flee(at, 0.2, 0.05) - uLook * s * 0.45;
  vec2 q = (p - at - vec2(0.0, sin(uTime * 0.6 + seed) * 0.012)) / s;
  vec2 b = (floor(q * 9.0) + 0.5) / 9.0;
  float depth = 0.25 + 0.75 * hash(vec2(b.x * 13.0, seed));
  bool ground = abs(b.x) < 1.0 && b.y <= 0.0 && b.y > -depth * (1.15 - abs(b.x));
  if (ground) {
    float shade = 0.8 + 0.3 * hash(b * 37.0 + seed);
    col = (b.y > -0.14 ? vec3(0.36, 0.72, 0.3) : vec3(0.45, 0.24, 0.2)) * shade;
    col *= 0.75 + 0.35 * smoothstep(-0.8, 0.8, b.x);
  }
  // A blocky tree and a crystal
  vec2 t = floor((q - vec2(-0.45, 0.0)) * 9.0);
  if (t.x == 0.0 && t.y >= 0.0 && t.y < 3.0) col = vec3(0.3, 0.16, 0.12);
  if (abs(t.x) <= 2.0 && t.y >= 3.0 && t.y <= 5.0 && !(abs(t.x) == 2.0 && t.y == 5.0)) col = vec3(0.14, 0.46, 0.3) * (0.85 + 0.3 * hash(t + seed));
  vec2 c = q - vec2(0.42, 0.22);
  col += vec3(0.3, 0.95, 1.0) * uGlow * (0.5 + 1.6 * near(at - uM, 0.18)) * glow(c, 0.28 + 0.25 * near(at - uM, 0.18));
  col = mix(col, vec3(0.75, 1.0, 1.0), fill((abs(c.x) * 2.2 + abs(c.y) - 0.24) * s));
  return col;
}
vec3 render(vec2 p, float asp, float hz) {
  float up = p.y - hz;
  vec3 col = mix(vec3(1.0, 0.52, 0.32), vec3(0.55, 0.2, 0.45), smoothstep(-0.15, 0.2, up));
  col = mix(col, vec3(0.09, 0.06, 0.26), smoothstep(0.12, 0.5, up));
  col = mix(col, vec3(0.2, 0.08, 0.3), smoothstep(-0.05, -0.5, up));
  col += twinkle(p, 70.0, 0.06) * smoothstep(0.2, 0.45, up);
  vec2 sun = p - vec2(asp * 0.1, hz + 0.27);
  col += vec3(1.0, 0.6, 0.25) * uGlow * 0.55 * glow(sun, 0.2);
  col = mix(col, vec3(1.0, 0.9, 0.62), fill(length(sun) - 0.075));
  float cloud = smoothstep(0.55, 0.8, fbm(floor(p * 60.0) / 60.0 * vec2(2.5, 7.0) - vec2(uTime * 0.03, 0.0)));
  col = mix(col, vec3(1.0, 0.68, 0.58), cloud * 0.45 * exp(-abs(up - 0.05) * 7.0));
  col = isle(col, p, vec2(asp * 0.31, hz + 0.26), 0.11, 1.0);
  col = isle(col, p, vec2(-asp * 0.41, hz + 0.05), 0.085, 4.0);
  col = isle(col, p, vec2(asp * 0.02, hz + 0.36), 0.045, 7.0);
  col = isle(col, p, vec2(asp * 0.43, hz - 0.3), 0.1, 9.0);
  col = isle(col, p, vec2(-asp * 0.43, hz - 0.36), 0.12, 12.0);
  col += vec3(1.0, 0.8, 0.45) * specks(part(p, 0.13, 0.7), 22.0, vec2(0.006, 0.012), 0.2, 0.1, 2.0);
  return col + vec3(1.0, 0.75, 0.4) * near(p - uM, 0.09) * 0.14;
}`},space:{name:`Deep Space`,hz:.5,...n,accent:`#8fd3ff`,on:`#04121f`,edge:`#8fd3ff`,base:`#05061a`,body:`
vec3 render(vec2 p, float asp, float hz) {
  vec3 col = vec3(0.012, 0.014, 0.045);
  vec2 bend = p - uM;
  float pull = uOn * 0.0016 / (dot(bend, bend) + 0.0016);
  p -= bend * pull * 0.85 * exp(-dot(bend, bend) * 30.0) + bend / (length(bend) + 0.001) * pull * 0.03;
  float a = fbm(p * 2.2 + vec2(uTime * 0.006, 0.0)), b = fbm(p * 3.5 + 20.0 + a);
  col += vec3(0.32, 0.08, 0.42) * smoothstep(0.45, 0.85, b) + vec3(0.02, 0.2, 0.34) * smoothstep(0.4, 0.9, a);
  vec2 drift = vec2(0.0, uScroll * 0.08);
  col += vec3(0.8, 0.86, 1.0) * (twinkle(lean(p, 0.01) + drift * 0.3, 90.0, 0.12) * 0.7 + twinkle(lean(p, 0.04) + drift + 3.0, 42.0, 0.1));
  // A bright star with flare
  vec2 s = p - vec2(-asp * 0.3, hz + 0.3);
  col += vec3(0.75, 0.88, 1.0) * uGlow * (glow(s, 0.014) + 0.25 * glow(s, 0.09) + 0.5 * exp(-abs(s.y) * 500.0 - abs(s.x) * 14.0) + 0.5 * exp(-abs(s.x) * 500.0 - abs(s.y) * 14.0));
  // Ringed planet
  vec2 c = lean(p, 0.025) - vec2(asp * 0.33, hz + 0.2);
  vec2 rq = mat2(0.94, -0.34, 0.34, 0.94) * c;
  float ring = length(rq * vec2(1.0, 3.6));
  float band = smoothstep(0.15, 0.16, ring) * smoothstep(0.25, 0.235, ring) * (0.55 + 0.45 * sin(ring * 320.0));
  col = mix(col, vec3(0.75, 0.66, 0.55), band * 0.75 * step(0.0, rq.y));
  float r = length(c);
  col += vec3(0.3, 0.55, 1.0) * uGlow * 0.5 * exp(-max(r - 0.105, 0.0) * 34.0) * step(0.105, r);
  if (r < 0.105) {
    vec3 n = vec3(c / 0.105, sqrt(max(0.0, 1.0 - r * r / 0.011025)));
    float lit = max(dot(n, normalize(vec3(-0.7, 0.45, 0.5))), 0.0);
    float stripe = fbm(vec2(rq.y * 45.0 + fbm(c * 30.0), 2.0));
    col = mix(vec3(0.16, 0.22, 0.5), vec3(0.85, 0.55, 0.42), stripe) * (0.06 + lit) + vec3(0.25, 0.5, 1.0) * pow(1.0 - n.z, 3.0) * 0.8;
  }
  col = mix(col, vec3(0.85, 0.75, 0.62), band * 0.9 * step(rq.y, 0.0));
  // A shooting star every few seconds
  float k = floor(uTime / 5.0), f = fract(uTime / 5.0) * 2.2;
  vec2 head_ = vec2((hash(vec2(k, 1.0)) - 0.3) * asp + f * 0.45, 0.98 - hash(vec2(k, 2.0)) * 0.2 - f * 0.2);
  vec2 d = p - head_, dir = normalize(vec2(0.45, -0.2));
  float along = -dot(d, dir), off = abs(d.x * dir.y - d.y * dir.x);
  col += vec3(0.85, 0.93, 1.0) * step(f, 1.0) * step(0.0, along) * exp(-off * 800.0 - along * 16.0) * (1.0 - f);
  float ring_ = length(p - uM);
  return col + vec3(0.45, 0.7, 1.0) * uOn * exp(-pow((ring_ - 0.045) * 70.0, 2.0)) * 0.3;
}`},lava:{name:`Lava Forge`,hz:.48,...n,soft:`#ffd9c2`,halo:`20, 4, 2`,chip:`rgba(28, 8, 6, 0.88)`,accent:`#ff9a3c`,on:`#1f0a02`,edge:`#ff7a2f`,base:`#140605`,body:`
vec3 render(vec2 p, float asp, float hz) {
  float up = p.y - hz;
  vec3 col = mix(vec3(0.55, 0.14, 0.03), vec3(0.05, 0.012, 0.018), smoothstep(-0.02, 0.38, up));
  float smoke = fbm(p * vec2(3.0, 5.0) - vec2(uTime * 0.02, uTime * 0.05));
  col = mix(col, vec3(0.07, 0.035, 0.04), smoothstep(0.45, 0.85, smoke) * 0.8);
  // Volcano
  float x = p.x - asp * 0.28;
  float peak = 0.27 - abs(x) * 0.85 + 0.03 * noise(vec2(p.x * 30.0, 1.0));
  peak = min(peak, 0.23);
  col += vec3(1.0, 0.4, 0.08) * uGlow * 0.55 * glow(vec2(x, up - 0.24) * vec2(1.0, 1.4), 0.09);
  if (up < peak && up > 0.0) {
    col = vec3(0.05, 0.02, 0.022);
    float run = abs(x + 0.04 * (noise(vec2(up * 22.0, 2.0)) - 0.5) + 0.012);
    col += vec3(1.0, 0.38, 0.05) * uGlow * exp(-run * 190.0) * (0.7 + 0.3 * sin(up * 90.0 + uTime * 3.0));
  }
  // Cliffs with glowing cracks
  float side = smoothstep(0.24, 0.48, abs(p.x / asp));
  float wall = side * (0.2 + 0.2 * noise(vec2(p.x * 9.0, 5.0)) + 0.04 * noise(vec2(p.x * 40.0, 8.0)));
  if (up < wall && side > 0.01) {
    col = vec3(0.045, 0.02, 0.02) + 0.03 * noise(p * 70.0);
    float crack = abs(fbm(p * vec2(11.0, 8.0)) - 0.5) / (1.0 + 1.5 * near(p - uM, 0.14));
    col += vec3(1.0, 0.33, 0.04) * uGlow * exp(-crack * 90.0) * (0.55 + 0.45 * sin(uTime * 1.4 + p.y * 30.0));
    col += vec3(0.6, 0.16, 0.03) * exp(-up * 14.0);
  }
  if (up < 0.0) {
    float depth = 0.12 / (-up + 0.04);
    vec2 q = vec2(p.x * depth * 3.0, depth * 3.0 - uTime * 0.12);
    float crust = fbm(q * 1.6 + fbm(q + uTime * 0.05) + near((p - uM) * vec2(1.0, 2.0), 0.12) * 0.8);
    float seam = exp(-abs(crust - 0.5) * 17.0);
    col = mix(vec3(0.09, 0.022, 0.018), vec3(1.0, 0.36, 0.03), seam) + vec3(1.0, 0.8, 0.25) * pow(seam, 5.0) * 0.7;
    col = mix(col, vec3(0.8, 0.25, 0.04), exp(up * 26.0));
  }
  vec2 e = part(p, 0.13, 0.75);
  float ember = specks(e, 24.0, vec2(0.01, 0.07), 0.25, 0.09, 1.0) + specks(e, 46.0, vec2(-0.012, 0.045), 0.18, 0.11, 6.0);
  col += vec3(1.0, 0.6, 0.2) * ember * uGlow;
  return col + vec3(1.0, 0.42, 0.08) * near(p - uM, 0.11) * 0.22 * uGlow;
}`},forest:{name:`Firefly Forest`,hz:.46,...n,soft:`#d5efd8`,halo:`2, 14, 10`,chip:`rgba(4, 22, 16, 0.88)`,accent:`#d9ff6b`,on:`#132002`,edge:`#d9ff6b`,base:`#061410`,body:`
float pines(vec2 p, float base, float size, float seed) {
  float cell = floor(p.x / size + seed), x = fract(p.x / size + seed) - 0.5;
  float tall = size * (1.6 + 2.2 * hash(vec2(cell, seed)));
  float y = (p.y - base) / tall;
  float tier = (1.0 - y) * (0.34 + 0.28 * fract(1.0 - y * 5.0));
  return max(step(p.y, base + size * 0.35), step(abs(x), tier) * step(y, 1.0));
}
vec3 render(vec2 p, float asp, float hz) {
  float up = p.y - hz;
  vec3 col = mix(vec3(0.13, 0.36, 0.3), vec3(0.015, 0.05, 0.08), smoothstep(0.0, 0.5, up));
  col += twinkle(p, 75.0, 0.05) * smoothstep(0.15, 0.4, up) * 0.8;
  vec2 m = p - vec2(asp * 0.25, hz + 0.31);
  col += vec3(0.55, 0.85, 0.65) * uGlow * 0.35 * glow(m, 0.16);
  col = mix(col, vec3(0.92, 0.98, 0.85), fill(length(m) - 0.052));
  col = mix(col, vec3(0.055, 0.19, 0.165), pines(lean(p, 0.012), hz - 0.01, 0.045, 0.0));
  col = mix(col, vec3(0.13, 0.31, 0.26), 0.35 * exp(-abs(up - 0.01) * 26.0) * fbm(p * 7.0 + vec2(uTime * 0.05, 0.0)));
  float side = smoothstep(0.16, 0.45, abs(p.x / asp));
  col = mix(col, vec3(0.028, 0.11, 0.095), pines(lean(p, 0.028), hz - 0.1 + side * 0.04, 0.075, 3.7));
  col = mix(col, vec3(0.1, 0.27, 0.23), 0.3 * exp(-abs(up + 0.09) * 20.0) * fbm(p * 6.0 - vec2(uTime * 0.07, 0.0)));
  col = mix(col, vec3(0.012, 0.055, 0.045), pines(lean(p, 0.05), hz - 0.3 + side * 0.12, 0.13, 8.2));
  col = mix(col, vec3(0.004, 0.022, 0.018), pines(lean(p, 0.075), hz - 0.52 + side * 0.2, 0.2, 1.4));
  // Fireflies scatter from the cursor
  for (int i = 0; i < 26; i++) {
    float n = float(i);
    vec2 at = vec2((hash(vec2(n, 1.0)) - 0.5) * asp, 0.08 + hash(vec2(n, 2.0)) * 0.7);
    at += 0.05 * vec2(sin(uTime * (0.3 + hash(vec2(n, 3.0))) + n), cos(uTime * (0.25 + hash(vec2(n, 4.0))) + n * 2.0));
    at = flee(at, 0.17, 0.13);
    float on = smoothstep(-0.2, 0.9, sin(uTime * 1.6 + n * 2.4)) * step(n, 26.0 * uAmount);
    col += vec3(0.82, 1.0, 0.35) * on * uGlow * (glow(p - at, 0.0045) + 0.22 * glow(p - at, 0.024));
  }
  return col + col * near(p - uM, 0.16) * 0.7;
}`},rain:{name:`Rainy City`,hz:.46,scrim:.55,...n,soft:`#d8ddff`,halo:`10, 8, 28`,chip:`rgba(12, 10, 34, 0.88)`,accent:`#ff7ad9`,on:`#22041a`,edge:`#5ee7ff`,base:`#0b0a1f`,body:`
vec3 block(vec3 col, vec2 p, float hz, float wide, float tall, float seed, vec3 body) {
  float cell = floor(p.x / wide + seed);
  float top = hz + tall * (0.35 + hash(vec2(cell, seed)));
  if (p.y > top || p.y < hz) return col;
  col = body;
  vec2 w = vec2(p.x / wide + seed, (p.y - hz) * 55.0);
  vec2 room = vec2(floor(w.x * 6.0), floor(w.y));
  float on = step(0.72, hash(room + seed)) * step(0.3, fract(w.x * 6.0)) * step(0.35, fract(w.y)) * step(0.1, fract(w.x)) * step(fract(w.x), 0.9);
  return col + on * mix(vec3(1.0, 0.72, 0.35), vec3(0.4, 0.8, 1.0), step(0.6, hash(room * 2.0))) * 0.55;
}
vec3 sign_(vec3 col, vec2 p, vec2 at, vec2 size, vec3 tint, float seed) {
  float flicker = 0.85 + 0.15 * step(0.12, hash(vec2(floor(uTime * 9.0), seed))) + 0.7 * near(at - uM, 0.2);
  float d = box(p - at, size);
  col += tint * uGlow * flicker * 0.55 * exp(-max(d, 0.0) * 38.0);
  float bars = step(0.45, fract((p.y - at.y) * 70.0));
  return mix(col, mix(tint, vec3(1.0), 0.45) * flicker, fill(abs(d) - 0.0025) + fill(d + 0.008) * bars * 0.7);
}
vec3 town(vec2 p, float asp, float hz) {
  vec3 col = mix(vec3(0.3, 0.14, 0.38), vec3(0.03, 0.03, 0.1), smoothstep(0.0, 0.45, p.y - hz));
  col = block(col, p, hz, 0.11, 0.2, 2.0, vec3(0.09, 0.07, 0.19));
  col = block(col, p, hz, 0.17, 0.1 + 0.22 * smoothstep(0.15, 0.45, abs(p.x / asp)), 7.0, vec3(0.035, 0.028, 0.09));
  col = sign_(col, p, vec2(-asp * 0.42, hz + 0.34), vec2(0.022, 0.09), vec3(1.0, 0.2, 0.65), 1.0);
  col = sign_(col, p, vec2(asp * 0.34, hz + 0.24), vec2(0.08, 0.03), vec3(0.15, 0.85, 1.0), 2.0);
  col = sign_(col, p, vec2(asp * 0.43, hz + 0.09), vec2(0.018, 0.06), vec3(0.45, 1.0, 0.4), 3.0);
  col = sign_(col, p, vec2(-asp * 0.17, hz + 0.05), vec2(0.045, 0.018), vec3(1.0, 0.7, 0.15), 4.0);
  return col;
}
vec3 render(vec2 p, float asp, float hz) {
  vec3 col;
  if (p.y >= hz) col = town(p, asp, hz);
  else {
    float d = hz - p.y;
    float wob = (noise(vec2(p.x * 25.0, p.y * 140.0 - uTime * 3.0)) - 0.5) * (0.01 + d * 0.09);
    col = town(vec2(p.x + wob, hz + d * 0.75), asp, hz) * 0.55;
    col += town(vec2(p.x + wob * 2.0, hz + d * 0.75 + 0.03), asp, hz) * 0.18;
    col = mix(col, vec3(0.03, 0.025, 0.07), smoothstep(0.1, 0.55, d));
  }
  // Rain, slanted; none under the umbrella the cursor holds
  vec2 dome = p - uM;
  float rim = length(dome * vec2(1.0, 1.35));
  float dry = uOn * step(dome.y, 0.0) * smoothstep(0.13, 0.11, abs(dome.x)) + uOn * step(0.0, dome.y) * smoothstep(0.13, 0.12, rim);
  col += vec3(0.6, 0.75, 1.0) * uOn * step(0.0, dome.y) * exp(-abs(rim - 0.13) * 330.0) * 0.5;
  for (int i = 0; i < 2; i++) {
    float n = float(i);
    vec2 q = vec2((p.x + p.y * 0.16) * (60.0 + n * 40.0), p.y * (4.0 + n * 3.0) + uTime * (5.5 + n * 2.0));
    float drop = step(hash(vec2(floor(q.x), floor(q.y + hash(vec2(floor(q.x), n)) * 7.0))), 0.14 * uAmount);
    col += vec3(0.55, 0.65, 0.9) * drop * smoothstep(0.45, 0.0, abs(fract(q.x) - 0.5) - 0.02) * (1.0 - fract(q.y)) * 0.22 * (1.0 - min(dry, 1.0));
  }
  return col;
}`},aurora:{name:`Aurora Peaks`,hz:.46,scrim:.6,...n,soft:`#d2f4ea`,halo:`2, 12, 22`,chip:`rgba(4, 18, 32, 0.88)`,accent:`#6dffc2`,on:`#022217`,edge:`#6dffc2`,base:`#041220`,body:`
vec3 sky(vec2 p, float asp, float hz) {
  float up = p.y - hz;
  vec3 col = mix(vec3(0.05, 0.19, 0.28), vec3(0.008, 0.02, 0.07), smoothstep(0.0, 0.5, up));
  col += twinkle(p, 80.0, 0.11) * 0.85;
  for (int i = 0; i < 3; i++) {
    float n = float(i);
    float x = p.x + 0.12 * fbm(vec2(p.x * 2.0 + n * 4.0, uTime * 0.05));
    float low = hz + 0.17 + n * 0.08 + 0.13 * (fbm(vec2(x * 2.2 + n * 9.0, uTime * 0.035 + n)) - 0.5) * 2.0;
    float tug = near(vec2(p.x - uM.x, 0.0), 0.2);
    low = mix(low, uM.y - 0.03 + n * 0.05, tug * 0.7);
    float h = p.y - low;
    float rays = 0.45 + 0.75 * noise(vec2(x * 45.0 + n * 20.0, uTime * 0.35));
    float curtain = smoothstep(-0.012, 0.012, h) * exp(-max(h, 0.0) * 8.5) * rays * smoothstep(0.2, 0.75, fbm(vec2(x * 1.6 - uTime * 0.02, n * 3.0)));
    col += mix(vec3(0.1, 1.0, 0.55), n > 1.5 ? vec3(0.75, 0.3, 1.0) : vec3(0.15, 0.55, 1.0), smoothstep(0.0, 0.22, h)) * curtain * uGlow * (0.85 - n * 0.18) * (1.0 + 0.9 * tug);
  }
  float side = smoothstep(0.04, 0.42, abs(p.x / asp));
  float ridge = 0.02 + side * 0.08 + 0.13 * abs(noise(vec2(p.x * 5.0 + 2.0, 0.0)) - 0.5) + 0.045 * abs(noise(vec2(p.x * 17.0, 4.0)) - 0.5);
  if (up < ridge && up > -0.01) {
    float cap = ridge - 0.045 - 0.04 * noise(vec2(p.x * 38.0, up * 20.0));
    col = up > cap ? vec3(0.44, 0.6, 0.76) * (0.7 + 0.45 * smoothstep(-0.2, 0.2, noise(vec2(p.x * 14.0, up * 6.0)) - 0.5)) : vec3(0.04, 0.08, 0.15);
  }
  return col;
}
vec3 render(vec2 p, float asp, float hz) {
  if (p.y >= hz) return sky(p, asp, hz);
  float d = hz - p.y;
  float wob = (noise(vec2(p.x * 9.0, p.y * 90.0 + uTime * 0.6)) - 0.5) * 0.012;
  vec3 col = sky(vec2(p.x + wob, hz + d), asp, hz) * vec3(0.5, 0.62, 0.72);
  col += vec3(0.35, 0.55, 0.65) * exp(-d * 170.0) * 0.5 + specks(p, 60.0, vec2(0.0), 0.06, 0.12, 11.0) * 0.25;
  col = mix(col, vec3(0.02, 0.07, 0.13), smoothstep(0.15, 0.6, d));
  return col + vec3(0.85, 0.95, 1.0) * specks(part(p, 0.13, 0.7), 26.0, vec2(0.008, -0.03), 0.2, 0.09, 4.0) * 0.6;
}`},sea:{name:`Deep Sea`,hz:.5,...n,soft:`#cdeefa`,halo:`1, 16, 34`,chip:`rgba(2, 24, 46, 0.88)`,accent:`#7cf3ff`,on:`#032329`,edge:`#7cf3ff`,base:`#03182c`,body:`
vec3 jelly(vec3 col, vec2 p, vec2 at, float s, vec3 tint, float seed) {
  float beat = sin(uTime * 1.5 + seed);
  at = flee(at, 0.22, 0.12);
  vec2 q = (p - at - vec2(0.0, 0.012 * beat)) / s;
  col += tint * uGlow * 0.3 * glow(q, 1.8);
  float dome = length(q * vec2(1.0 + 0.1 * beat, 1.15)) - 0.8;
  float cap = max(dome, -q.y - 0.02 - 0.06 * sin(q.x * 14.0));
  float body = 1.0 - smoothstep(-0.03, 0.03, cap);
  col = mix(col, tint * (0.5 + 0.6 * smoothstep(-0.7, 0.0, dome)) + 0.12, body * 0.8);
  if (q.y < 0.0) {
    for (int i = 0; i < 5; i++) {
      float n = float(i) - 2.0;
      float x = n * 0.26 + sin(q.y * 3.5 + uTime * 1.6 + n + seed) * 0.12 * -q.y;
      col += tint * exp(-abs(q.x - x) * 28.0) * exp(q.y * 0.9) * 0.5;
    }
  }
  return col;
}
vec3 render(vec2 p, float asp, float hz) {
  vec3 col = mix(vec3(0.006, 0.04, 0.09), vec3(0.03, 0.3, 0.45), smoothstep(0.0, 1.0, p.y));
  float a = (p.x + 0.15) / (1.45 - p.y);
  float rays = pow(noise(vec2(a * 11.0 + uTime * 0.12, 0.0)), 3.0) + pow(noise(vec2(a * 23.0 - uTime * 0.09, 3.0)), 4.0);
  col += vec3(0.25, 0.75, 0.75) * rays * smoothstep(0.15, 1.0, p.y) * 0.5 * uGlow;
  col = jelly(col, p, vec2(-asp * 0.33, hz + 0.24 + 0.03 * sin(uTime * 0.2)), 0.075, vec3(1.0, 0.35, 0.75), 0.0);
  col = jelly(col, p, vec2(asp * 0.32, hz + 0.3 + 0.03 * sin(uTime * 0.17 + 2.0)), 0.055, vec3(0.3, 0.85, 1.0), 2.0);
  col = jelly(col, p, vec2(asp * 0.43, hz - 0.12), 0.065, vec3(0.65, 0.45, 1.0), 4.0);
  col = jelly(col, p, vec2(-asp * 0.44, hz - 0.22), 0.04, vec3(0.3, 0.95, 0.75), 5.0);
  // Weed and reef
  float reef = 0.05 + 0.09 * noise(vec2(p.x * 6.0, 2.0)) + 0.1 * smoothstep(0.2, 0.48, abs(p.x / asp));
  float blade = fract(p.x * 17.0 + sin(p.y * 16.0 - uTime * 1.2) * 0.25 * p.y * 3.0);
  float weed = reef + 0.14 * hash(vec2(floor(p.x * 17.0), 1.0)) * step(0.45, hash(vec2(floor(p.x * 17.0), 2.0)));
  if (p.y < weed && abs(blade - 0.5) < 0.14 * (1.0 - p.y / weed) + 0.02) col = vec3(0.008, 0.09, 0.085);
  if (p.y < reef) col = vec3(0.006, 0.045, 0.065) + vec3(0.05, 0.22, 0.24) * exp(-(reef - p.y) * 110.0);
  vec2 b_ = part(p, 0.13, 0.7);
  float bubble = specks(b_, 14.0, vec2(0.004, 0.055), 0.14, 0.13, 2.0) - specks(b_, 14.0, vec2(0.004, 0.055), 0.14, 0.085, 2.0) * 0.8;
  col += vec3(0.6, 0.95, 1.0) * max(bubble, 0.0) + vec3(0.5, 0.85, 1.0) * specks(p, 55.0, vec2(0.006, -0.006), 0.2, 0.1, 9.0) * 0.35;
  float plankton = specks(p, 45.0, vec2(0.01, 0.012), 0.6, 0.14, 4.0) * near(p - uM, 0.11);
  return col + vec3(0.45, 1.0, 0.85) * (plankton * 1.3 + near(p - uM, 0.1) * 0.08) * uGlow;
}`},arcade:{name:`Neon Arcade`,hz:.5,scrim:.55,...n,soft:`#e3d6ff`,halo:`14, 4, 32`,chip:`rgba(18, 6, 40, 0.88)`,accent:`#2fe04c`,on:`#05210b`,edge:`#ff4fd8`,base:`#100524`,body:`
vec3 render(vec2 p, float asp, float hz) {
  float up = p.y - hz;
  vec3 col = mix(vec3(0.42, 0.06, 0.42), vec3(0.035, 0.012, 0.11), smoothstep(0.0, 0.4, up));
  col += twinkle(p, 70.0, 0.07) * smoothstep(0.15, 0.4, up);
  vec2 s = p - vec2(uLook.x * 0.12, hz + 0.17);
  col += vec3(1.0, 0.25, 0.55) * uGlow * 0.4 * glow(s, 0.3);
  float gap = step(0.0, -s.y) * step(fract(-s.y * 34.0 - uTime * 0.5), 0.12 - s.y * 2.2);
  col = mix(col, mix(vec3(1.0, 0.18, 0.58), vec3(1.0, 0.85, 0.3), clamp(s.y * 3.0 + 0.5, 0.0, 1.0)), fill(length(s) - 0.17) * (1.0 - gap));
  float side = smoothstep(0.1, 0.45, abs(p.x / asp));
  float peak = side * (0.04 + 0.24 * abs(noise(vec2(p.x * 7.0, 1.0)) - 0.2));
  if (up < peak && up > 0.0) {
    col = vec3(0.04, 0.012, 0.09);
    float wire = smoothstep(0.93, 1.0, max(abs(sin(p.x * 80.0 + up * 60.0)), abs(sin(up * 120.0))));
    col += vec3(0.25, 0.9, 1.0) * (wire * 0.28 + exp(-(peak - up) * 240.0));
  }
  if (up < 0.0) {
    float swell = near((p - uM) * vec2(1.0, 1.8), 0.13);
    float depth = 0.1 / (-up + swell * 0.05);
    vec2 g = vec2(p.x * depth * 9.0, depth * 9.0 + uTime * 1.2);
    vec2 line = abs(fract(g) - 0.5);
    float thick = 0.02 + depth * 0.025;
    float grid = max(smoothstep(0.5 - thick * 2.0, 0.5, line.x), smoothstep(0.5 - thick * 2.0, 0.5, line.y));
    col = vec3(0.045, 0.01, 0.09) + mix(vec3(1.0, 0.2, 0.75), vec3(0.2, 0.9, 0.45), smoothstep(0.0, 0.45, -up)) * grid * uGlow * exp(-depth * 0.12) * (1.0 + 1.6 * swell);
  }
  col += vec3(1.0, 0.4, 0.8) * exp(-abs(up) * 130.0) * 0.8 * uGlow;
  return col + vec3(0.3, 1.0, 0.5) * near(p - uM, 0.08) * 0.18 * uGlow;
}`},newyear:{name:`New Year Fireworks`,hz:.46,...n,soft:`#ffe9b8`,halo:`6, 8, 28`,chip:`rgba(8, 10, 34, 0.88)`,accent:`#ffd23f`,on:`#221700`,edge:`#ffd23f`,base:`#070a1f`,body:`
vec3 burst(vec2 p, vec2 at, float age, float size, vec3 tint) {
  vec2 d = p - at;
  d.y += age * age * 0.05;
  float r = length(d), a = atan(d.y, d.x) / 6.28318 + 0.5;
  float reach = size * (1.0 - exp(-age * 4.5)), fade = exp(-age * 2.0) * smoothstep(0.0, 0.04, age);
  float sum = 0.0;
  for (int i = 0; i < 2; i++) {
    float count = i == 0 ? 26.0 : 15.0, ring = i == 0 ? reach : reach * 0.6;
    float spoke = floor(a * count), mid = (spoke + 0.5) / count;
    float off = abs(a - mid) * 6.28318 * r;
    float len = ring * (0.85 + 0.3 * hash(vec2(spoke, size * 90.0 + float(i))));
    float along = r - len;
    sum += exp(-off * off / 0.000012 - (along > 0.0 ? along * along / 0.00002 : -along * 34.0));
  }
  float spark = 0.75 + 0.25 * sin(uTime * 30.0 + a * 90.0);
  return (tint * sum * spark * 1.5 + tint * exp(-r * r / (size * size * 0.8)) * 0.16) * fade * uGlow;
}
vec3 render(vec2 p, float asp, float hz) {
  float up = p.y - hz;
  vec3 col = mix(vec3(0.12, 0.09, 0.28), vec3(0.012, 0.016, 0.06), smoothstep(0.0, 0.45, up));
  col += twinkle(p, 75.0, 0.05) * 0.7;
  vec3 light_ = vec3(0.0);
  for (int i = 0; i < 6; i++) {
    float n = float(i), span = 2.4 + n * 0.17, k = floor(uTime / span + n * 0.37), age = fract(uTime / span + n * 0.37) * span;
    if (n < 6.0 * uAmount) {
      vec2 at = vec2((hash(vec2(k, n)) - 0.5) * asp * 0.9, hz + 0.16 + 0.28 * hash(vec2(n, k + 3.0)));
      vec3 tint = 0.55 + 0.45 * cos(6.28318 * (hash(vec2(k, n + 9.0)) + vec3(0.0, 0.33, 0.67)));
      // The rocket going up, then the burst
      if (age < 0.6) {
        vec2 q = p - vec2(at.x, mix(hz, at.y, 1.0 - pow(1.0 - age / 0.6, 2.0)));
        light_ += vec3(1.0, 0.8, 0.45) * exp(-q.x * q.x / 0.000004 - (q.y > 0.0 ? q.y * q.y / 0.00001 : -q.y * 45.0));
      } else light_ += burst(p, at, age - 0.6, 0.09 + 0.07 * hash(vec2(k, n + 5.0)), tint);
    }
  }
  // A click or tap sets one off
  for (int i = 0; i < 5; i++) if (uR[i].w > 0.0) light_ += burst(p, uR[i].xy, uR[i].z, 0.12, vec3(1.0, 0.8, 0.35)) * step(0.1, uR[i].w);
  vec2 k_ = p - uM;
  float r_ = length(k_), a_ = atan(k_.y, k_.x) / 6.28318 + 0.5, spoke_ = floor(a_ * 22.0), tick_ = floor(uTime * 14.0);
  float reach_ = 0.015 + 0.055 * hash(vec2(spoke_, tick_));
  float ray_ = exp(-pow((a_ - (spoke_ + 0.5) / 22.0) * 6.28318 * r_, 2.0) / 0.000006) * step(r_, reach_) * (1.0 - r_ / reach_);
  light_ += vec3(1.0, 0.8, 0.4) * uOn * uGlow * (ray_ * 1.6 + glow(k_, 0.008) + 0.12 * glow(k_, 0.07));
  col += light_;
  float cell = floor(p.x * 16.0);
  float roof = 0.02 + 0.09 * hash(vec2(cell, 3.0)) + 0.05 * smoothstep(0.2, 0.45, abs(p.x / asp));
  if (up < roof && up > 0.0) {
    col = vec3(0.018, 0.018, 0.045) + light_ * 0.1;
    col += step(0.8, hash(vec2(floor(p.x * 110.0), floor(up * 110.0)))) * step(0.4, fract(p.x * 110.0)) * step(0.4, fract(up * 110.0)) * vec3(0.8, 0.6, 0.3) * 0.6;
  }
  if (up < 0.0) {
    float d = -up;
    float wob = (noise(vec2(p.x * 20.0, p.y * 130.0 - uTime * 2.0)) - 0.5) * (0.01 + d * 0.06);
    col = vec3(0.015, 0.022, 0.065) + vec3(0.12, 0.1, 0.25) * exp(-d * 8.0);
    for (int i = 0; i < 6; i++) {
      float n = float(i), span = 2.4 + n * 0.17, k = floor(uTime / span + n * 0.37), age = fract(uTime / span + n * 0.37) * span - 0.6;
      vec3 tint = 0.55 + 0.45 * cos(6.28318 * (hash(vec2(k, n + 9.0)) + vec3(0.0, 0.33, 0.67)));
      float x = (hash(vec2(k, n)) - 0.5) * asp * 0.9;
      col += tint * step(0.0, age) * exp(-age * 2.2) * exp(-pow((p.x + wob - x) * 14.0, 2.0)) * exp(-d * 3.5) * 0.55 * step(n + 0.5, 6.0 * uAmount);
    }
  }
  return col;
}`},lunar:{name:`Lunar New Year`,hz:.46,...n,soft:`#ffe1b5`,halo:`40, 4, 8`,chip:`rgba(56, 6, 12, 0.9)`,accent:`#ffce54`,on:`#3a0a06`,edge:`#ffce54`,base:`#2a0509`,body:`
vec3 render(vec2 p, float asp, float hz) {
  float up = p.y - hz;
  vec3 col = mix(vec3(0.55, 0.09, 0.08), vec3(0.11, 0.012, 0.04), smoothstep(-0.05, 0.45, up));
  col = mix(col, vec3(0.1, 0.012, 0.02), smoothstep(0.0, -0.5, up));
  vec2 m = p - vec2(asp * 0.27, hz + 0.27);
  col += vec3(1.0, 0.65, 0.25) * uGlow * 0.4 * glow(m, 0.18);
  col = mix(col, vec3(1.0, 0.85, 0.5), fill(length(m) - 0.075));
  // Temple roofs with upturned eaves
  for (int i = 0; i < 2; i++) {
    float n = float(i), x = (i == 0 ? -asp * 0.33 : asp * 0.38);
    for (int j = 0; j < 3; j++) {
      float t = float(j), y = hz + 0.035 + t * 0.055 - n * 0.02, wide = 0.15 - t * 0.032 - n * 0.02;
      float dx = abs(p.x - x), curve = y + pow(dx / wide, 3.0) * 0.022;
      float roof = max(abs(p.y - curve) - 0.008, dx - wide);
      float wall = box(vec2(p.x - x, p.y - y + 0.027), vec2(wide * 0.62, 0.025));
      col = mix(col, vec3(0.055, 0.004, 0.015), fill(min(roof, wall)));
      col = mix(col, vec3(1.0, 0.7, 0.25), fill(box(vec2(mod(p.x - x, 0.026) - 0.013, p.y - y + 0.026), vec2(0.004, 0.01))) * step(dx, wide * 0.5));
    }
  }
  col = mix(col, vec3(0.07, 0.006, 0.016), step(up, 0.012 + 0.015 * noise(vec2(p.x * 25.0, 0.0))) * step(0.0, up));
  if (up < 0.0) col = mix(col, vec3(0.9, 0.5, 0.15), exp(up * 9.0) * smoothstep(0.6, 0.9, noise(vec2(p.x * 40.0, p.y * 160.0 - uTime * 2.0))) * 0.5);
  // Strings of red lanterns
  for (int i = 0; i < 2; i++) {
    float n = float(i), sag = 0.07;
    float x = p.x + n * 0.09, span = 0.6 + n * 0.14;
    float u = fract(x / span) - 0.5;
    float wire = 0.985 - n * 0.075 - sag * (1.0 - 4.0 * u * u);
    col = mix(col, vec3(0.75, 0.5, 0.2), fill(abs(p.y - wire) - 0.0012) * 0.7);
    float step_ = span / 4.0, id = floor(x / step_), local = (fract(x / step_) - 0.5) * step_;
    float cu = fract((id + 0.5) * step_ / span) - 0.5;
    float y = 0.985 - n * 0.075 - sag * (1.0 - 4.0 * cu * cu) - 0.032;
    float x_ = p.x - local;
    float shove = sign(x_ - uM.x) * 0.035 * near(vec2(x_, y) - uM, 0.14);
    vec2 c = vec2(local - sin(uTime * 1.1 + id + n) * 0.006 - shove, p.y - y);
    col += vec3(1.0, 0.28, 0.08) * uGlow * (0.45 * glow(c, 0.045) + 0.9 * near(vec2(x_, y) - uM, 0.12) * glow(c, 0.028));
    col = mix(col, mix(vec3(0.85, 0.07, 0.06), vec3(1.0, 0.45, 0.18), glow(c, 0.02)) * (0.9 + 0.12 * sin(c.x * 340.0)), fill(length(c * vec2(0.95, 1.2)) - 0.027));
    col = mix(col, vec3(1.0, 0.77, 0.3), fill(min(box(vec2(c.x, abs(c.y) - 0.024), vec2(0.012, 0.0035)), box(c + vec2(0.0, 0.042), vec2(0.0025, 0.014)))));
  }
  vec2 g_ = part(p, 0.13, 0.75);
  col += vec3(1.0, 0.8, 0.3) * (specks(g_, 28.0, vec2(0.01, -0.03), 0.22, 0.09, 3.0) * 0.9 + specks(g_, 50.0, vec2(-0.008, 0.02), 0.12, 0.11, 8.0) * 0.6);
  return col + vec3(1.0, 0.6, 0.2) * near(p - uM, 0.09) * 0.16 * uGlow;
}`},beach:{name:`Summer Beach`,hz:.52,scrim:.55,...r,accent:`#0e7490`,on:`#f2fdff`,edge:`#0e7490`,base:`#bfe8ef`,body:`
vec3 palm(vec3 col, vec2 p, vec2 foot, float h, float tilt) {
  tilt += clamp(uM.x - foot.x, -0.5, 0.5) * 0.2 * uOn;
  float t = (p.y - foot.y) / h;
  float x = foot.x + tilt * t * t;
  if (t > 0.0 && t < 1.0) col = mix(col, vec3(0.3, 0.2, 0.12) * (0.85 + 0.3 * step(0.5, fract(t * 16.0))), fill(abs(p.x - x) - 0.012 * (1.25 - t)));
  vec2 top = vec2(foot.x + tilt, foot.y + h);
  for (int i = 0; i < 7; i++) {
    float n = float(i), a = n * 1.0472 * 0.92 + 0.2 + sin(uTime * 1.1 + n * 2.0) * 0.05;
    vec2 dir = vec2(cos(a), sin(a));
    vec2 q = p - top;
    float along = dot(q, dir), off = q.y * dir.x - q.x * dir.y + along * along * 0.9 * sign(dir.x);
    float leaf = step(0.0, along) * step(along, 0.15) * fill(abs(off) - 0.02 * sin(clamp(along / 0.15, 0.0, 1.0) * 3.14159) * (0.75 + 0.25 * step(0.35, fract(along * 75.0))));
    col = mix(col, vec3(0.08, 0.36, 0.22), leaf);
  }
  return col;
}
vec3 render(vec2 p, float asp, float hz) {
  float up = p.y - hz;
  vec3 col = mix(vec3(0.93, 0.97, 0.92), vec3(0.36, 0.72, 0.93), smoothstep(0.0, 0.5, up));
  float sunx = asp * 0.2 + uLook.x * 0.09;
  vec2 s = p - vec2(sunx, hz + 0.3 + uLook.y * 0.035);
  col = mix(col, vec3(1.0, 0.93, 0.6), uGlow * 0.7 * glow(s, 0.16));
  col = mix(col, vec3(1.0, 0.99, 0.82), fill(length(s) - 0.055));
  float cloud = smoothstep(0.55, 0.78, fbm(part(p, 0.16, 0.5) * vec2(3.0, 9.0) - vec2(uTime * 0.015, 0.0)));
  col = mix(col, vec3(1.0), cloud * 0.85 * smoothstep(0.03, 0.14, up));
  if (up < 0.0) {
    float d = -up;
    float wave = noise(vec2(p.x * 14.0, 9.0 / (d + 0.08) + uTime * 1.2));
    col = mix(vec3(0.45, 0.8, 0.83), vec3(0.05, 0.55, 0.66), smoothstep(0.0, 0.16, d)) + (wave - 0.5) * 0.1;
    col += vec3(1.0, 0.98, 0.85) * step(0.72, noise(vec2(p.x * 90.0, p.y * 260.0) + uTime * 1.4)) * exp(-abs(p.x - sunx) * 7.0) * uGlow * 0.8;
    float shore = hz - 0.2 + 0.025 * sin(p.x * 7.0 + uTime * 0.7) + 0.012 * noise(vec2(p.x * 30.0, uTime * 0.4));
    col = mix(col, vec3(1.0), fill(abs(p.y - shore) - 0.009) * (0.6 + 0.4 * noise(p * 120.0)));
    if (p.y < shore) col = mix(vec3(0.95, 0.84, 0.62), vec3(0.99, 0.91, 0.72), smoothstep(shore, shore - 0.15, p.y)) * (0.95 + 0.09 * noise(p * 300.0));
  }
  col = palm(col, p, vec2(-asp * 0.46, hz - 0.2), 0.46, 0.09);
  col = palm(col, p, vec2(asp * 0.47, hz - 0.24), 0.38, -0.08);
  return col;
}`},halloween:{name:`Halloween Hill`,hz:.46,scrim:.5,...n,soft:`#ffdcb8`,halo:`18, 6, 26`,chip:`rgba(24, 10, 34, 0.9)`,accent:`#ff9d1f`,on:`#231000`,edge:`#ff9d1f`,base:`#140a22`,body:`
vec3 pumpkin(vec3 col, vec2 p, vec2 at, float s, float seed) {
  vec2 q = (p - at) / s;
  float flick = 0.85 + 0.15 * sin(uTime * 8.0 + seed) * sin(uTime * 3.0 + seed);
  col += vec3(1.0, 0.45, 0.05) * uGlow * flick * (0.45 + near(at - uM, 0.16)) * glow(q, 1.7 + near(at - uM, 0.16));
  float body = min(length(q * vec2(1.05, 1.2)) - 0.85, min(length((q - vec2(0.45, 0.0)) * vec2(1.3, 1.15)) - 0.75, length((q + vec2(0.45, 0.0)) * vec2(1.3, 1.15)) - 0.75));
  col = mix(col, vec3(0.93, 0.42, 0.05) * (0.75 + 0.25 * abs(sin(q.x * 5.0))), fill(body * s));
  col = mix(col, vec3(0.2, 0.35, 0.12), fill(box(q - vec2(0.05, 0.85), vec2(0.09, 0.18)) * s));
  vec2 eye = vec2(abs(q.x) - 0.33, q.y - 0.18);
  float face = max(abs(eye.x) + eye.y * 0.7 - 0.13, -eye.y - 0.1);
  float mouth = max(abs(q.y + 0.28 - q.x * q.x * 0.35) - 0.09 - 0.07 * step(0.5, fract(q.x * 3.5)), abs(q.x) - 0.55);
  return mix(col, vec3(1.0, 0.87, 0.35) * flick, fill(min(face, mouth) * s));
}
vec3 render(vec2 p, float asp, float hz) {
  float up = p.y - hz;
  vec3 col = mix(vec3(0.42, 0.16, 0.38), vec3(0.045, 0.02, 0.1), smoothstep(0.0, 0.45, up));
  col += twinkle(p, 70.0, 0.05) * smoothstep(0.1, 0.4, up) * 0.8;
  vec2 m = p - vec2(asp * 0.04, hz + 0.34);
  col += vec3(1.0, 0.55, 0.15) * uGlow * 0.4 * glow(m, 0.2);
  col = mix(col, vec3(1.0, 0.72, 0.32) - 0.14 * noise(p * 40.0), fill(length(m) - 0.11));
  for (int i = 0; i < 9; i++) {
    float n = float(i);
    vec2 at = vec2((fract(hash(vec2(n, 1.0)) + uTime * (0.012 + 0.014 * hash(vec2(n, 2.0)))) - 0.5) * (asp + 0.2), hz + 0.12 + 0.34 * hash(vec2(n, 3.0)) + sin(uTime * 1.5 + n) * 0.015);
    vec2 q = (p - flee(at, 0.18, 0.14)) / (0.014 + 0.012 * hash(vec2(n, 4.0)));
    float flap = sin(uTime * 11.0 + n * 3.0) * 0.45;
    float x = abs(q.x);
    float wing = max(abs(q.y - x * flap + 0.12 * x * x * 0.3) - 0.32 * (1.0 - x / 1.6) - 0.12 * abs(sin(x * 6.0)) * step(q.y, x * flap), x - 1.6);
    col = mix(col, vec3(0.025, 0.008, 0.04), (1.0 - smoothstep(-0.08, 0.08, min(wing, length(q) - 0.3))) * step(n, 9.0 * uAmount));
  }
  // The hill and its crooked house
  float hill = 0.02 + 0.14 * glow(vec2(p.x - asp * 0.29, 0.0), 0.2) + 0.02 * noise(vec2(p.x * 12.0, 0.0));
  if (up < hill) col = vec3(0.035, 0.012, 0.055);
  vec2 h = p - vec2(asp * 0.29, hz + 0.205);
  h.x -= h.y * 0.1;
  float house = min(box(h, vec2(0.055, 0.05)), box(h - vec2(-0.052, 0.035), vec2(0.022, 0.075)));
  house = min(house, max(abs(h.y - 0.08) - 0.032, abs(h.x) - (0.075 - (h.y - 0.048) * 1.2)));
  house = min(house, max(abs(h.y - 0.14) - 0.032, abs(h.x + 0.052) - (0.035 - (h.y - 0.108) * 0.55)));
  col = mix(col, vec3(0.022, 0.006, 0.035), fill(house));
  float win = min(box(vec2(abs(h.x - 0.008) - 0.022, h.y), vec2(0.009, 0.014)), box(h - vec2(-0.052, 0.06), vec2(0.007, 0.012)));
  col = mix(col, vec3(1.0, 0.78, 0.25), fill(win));
  if (up < 0.0) col = mix(vec3(0.075, 0.03, 0.11), vec3(0.02, 0.008, 0.035), smoothstep(0.0, -0.4, up));
  col = mix(col, vec3(0.45, 0.32, 0.55), 0.45 * smoothstep(0.4, 0.8, fbm(p * vec2(3.0, 11.0) - vec2(uTime * 0.04, 0.0))) * exp(-abs(up + 0.02) * 13.0));
  col = pumpkin(col, p, vec2(-asp * 0.43, hz - 0.3), 0.06, 1.0);
  col = pumpkin(col, p, vec2(-asp * 0.34, hz - 0.36), 0.04, 2.0);
  col = pumpkin(col, p, vec2(asp * 0.44, hz - 0.32), 0.055, 3.0);
  col = pumpkin(col, p, vec2(asp * 0.14, hz - 0.01), 0.022, 4.0);
  return col + col * near(p - uM, 0.14) * 1.4 + vec3(0.5, 0.3, 0.7) * near(p - uM, 0.11) * 0.1;
}`},christmas:{name:`Christmas Night`,hz:.46,scrim:.65,...n,soft:`#d9ecff`,halo:`4, 14, 36`,chip:`rgba(6, 20, 48, 0.9)`,accent:`#ff6b5e`,on:`#240503`,edge:`#ff6b5e`,base:`#08152e`,body:`
float fir(vec2 q) {
  float tier = (1.0 - q.y) * (0.34 + 0.24 * fract(1.0 - q.y * 4.0));
  return step(abs(q.x), tier) * step(0.0, q.y) * step(q.y, 1.0);
}
vec3 render(vec2 p, float asp, float hz) {
  float up = p.y - hz;
  vec3 col = mix(vec3(0.16, 0.34, 0.56), vec3(0.016, 0.035, 0.11), smoothstep(0.0, 0.45, up));
  col += twinkle(p, 70.0, 0.07) * smoothstep(0.08, 0.35, up);
  vec2 m = p - vec2(-asp * 0.3, hz + 0.3);
  col += vec3(0.7, 0.85, 1.0) * uGlow * 0.3 * glow(m, 0.14);
  col = mix(col, vec3(0.95, 0.97, 1.0), fill(length(m) - 0.045));
  col = mix(col, vec3(0.3, 0.46, 0.67), step(up, 0.05 + 0.08 * noise(vec2(p.x * 3.0, 1.0))));
  float cell = floor(p.x * 22.0);
  col = mix(col, vec3(0.06, 0.15, 0.24), fir(vec2(fract(p.x * 22.0) - 0.5, (up - 0.01) / (0.05 + 0.06 * hash(vec2(cell, 2.0))))) * step(0.3, hash(vec2(cell, 5.0))));
  float snow = hz + 0.02 + 0.03 * noise(vec2(p.x * 5.0, 3.0));
  if (p.y < snow) col = mix(vec3(0.7, 0.8, 0.95), vec3(0.14, 0.23, 0.42), smoothstep(0.0, 0.45, snow - p.y)) * (0.96 + 0.07 * noise(p * vec2(30.0, 90.0)));
  // Cabin
  vec2 h = p - vec2(-asp * 0.3, hz + 0.07);
  col += vec3(1.0, 0.62, 0.22) * uGlow * 0.35 * glow(h * vec2(0.8, 1.5), 0.13);
  col = mix(col, vec3(0.2, 0.1, 0.07) * (0.85 + 0.3 * step(0.5, fract(h.y * 80.0))), fill(box(h, vec2(0.07, 0.04))));
  float roof = max(abs(h.y - 0.075) - 0.035, abs(h.x) - (0.095 - (h.y - 0.04) * 1.3));
  col = mix(col, vec3(0.9, 0.94, 1.0), fill(roof));
  col = mix(col, vec3(1.0, 0.78, 0.35), fill(box(vec2(abs(h.x) - 0.038, h.y), vec2(0.014, 0.017))));
  // The big tree with its lights
  vec2 t = vec2(p.x - asp * 0.32, p.y - hz - 0.02);
  float h_ = 0.34;
  if (fir(vec2(t.x / 0.22, t.y / h_)) > 0.5) col = vec3(0.04, 0.24, 0.17) * (0.8 + 0.4 * noise(p * 90.0));
  for (int i = 0; i < 24; i++) {
    float n = float(i), k = n / 24.0;
    vec2 at = vec2(sin(n * 2.4) * 0.09 * (1.0 - k) * (0.5 + 0.5 * hash(vec2(n, 1.0))), 0.02 + k * h_ * 0.9);
    vec3 tint = mod(n, 3.0) == 0.0 ? vec3(1.0, 0.3, 0.25) : mod(n, 3.0) == 1.0 ? vec3(1.0, 0.8, 0.3) : vec3(0.35, 0.75, 1.0);
    float on = 0.55 + 0.45 * sin(uTime * 2.2 + n * 1.9);
    col += tint * on * uGlow * (1.0 + 2.0 * near(p - uM, 0.12)) * (glow(t - at, 0.0045) + 0.22 * glow(t - at, 0.016));
  }
  vec2 star = t - vec2(0.0, h_);
  col += vec3(1.0, 0.85, 0.4) * uGlow * (glow(star, 0.012) + 0.35 * glow(star, 0.05) + exp(-abs(star.x) * 300.0 - abs(star.y) * 40.0) + exp(-abs(star.y) * 300.0 - abs(star.x) * 40.0));
  vec2 w_ = part(p, 0.16, 0.85);
  float flakes = specks(lean(w_, 0.03) + vec2(sin(uTime * 0.6 + p.y * 5.0) * 0.01, 0.0), 18.0, vec2(0.006, -0.05), 0.3, 0.1, 1.0)
    + specks(w_, 34.0, vec2(-0.004, -0.033), 0.3, 0.1, 5.0) * 0.7 + specks(lean(w_, 0.01), 60.0, vec2(0.003, -0.02), 0.25, 0.12, 9.0) * 0.5;
  return col + flakes * 0.8 + vec3(1.0, 0.75, 0.4) * near(p - uM, 0.1) * 0.12 * uGlow;
}`}},s=`attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`,c=[`uRes`,`uM`,`uTime`,`uHz`,`uGlow`,`uAmount`,`uScroll`,`uScrim`,`uOn`,`uLook`,`uShade`,`uTitle`,`uR`,`uL`,`uF`],l=[`--bg`,`--text`,`--soft`,`--key`,`--edge`,`--halo`,`--accent`,`--on`,`--chip`,`--glow`];function u(e,t){let n=document.documentElement,r=matchMedia(`(prefers-reduced-motion: reduce)`),i=document.createElement(`canvas`);i.className=`rp-scene`,i.setAttribute(`aria-hidden`,`true`);let u=i.getContext(`webgl`,{antialias:!1,alpha:!1,powerPreference:`low-power`});if(!u)return n.dataset.rpLook=`mat`,()=>{};e.append(i),u.bindBuffer(u.ARRAY_BUFFER,u.createBuffer()),u.bufferData(u.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),u.STATIC_DRAW),u.enableVertexAttribArray(0),u.vertexAttribPointer(0,2,u.FLOAT,!1,0,0);let d=e.querySelector(`h1`),f=d&&document.createRange();f?.selectNodeContents(d);let p=new Map,m=e=>{let t=u.createProgram(),n=e.light?`0.08`:`0.3`;for(let[r,i]of[[u.VERTEX_SHADER,s],[u.FRAGMENT_SHADER,`#define VIGNETTE ${n}\n
precision highp float;
uniform vec2 uRes, uM, uLook;
uniform float uTime, uHz, uGlow, uAmount, uScroll, uScrim, uOn;
uniform vec3 uShade;
uniform vec4 uTitle;
uniform vec4 uR[5];

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}
float fbm(vec2 p) { return 0.55 * noise(p) + 0.3 * noise(p * 2.1 + 7.0) + 0.15 * noise(p * 4.3 + 3.0); }
float box(vec2 p, vec2 half_) { vec2 d = abs(p) - half_; return max(d.x, d.y); }
float fill(float d) { return 1.0 - smoothstep(-0.0015, 0.0015, d); }
float glow(vec2 d, float r) { return exp(-dot(d, d) / (r * r)); }
// One dot per grid cell, drifting by vel: snow, embers, stars, dust
float specks(vec2 p, float scale, vec2 vel, float density, float size, float seed) {
  vec2 q = (p - vel * uTime) * scale, cell = floor(q);
  float r = hash(cell + seed);
  if (r > density * uAmount) return 0.0;
  vec2 c = 0.25 + 0.5 * vec2(hash(cell + seed + 1.3), hash(cell + seed + 2.7));
  return 1.0 - smoothstep(0.0, size, length(fract(q) - c));
}
float twinkle(vec2 p, float scale, float density) {
  float phase = hash(floor(p * scale) + 9.0);
  return specks(p, scale, vec2(0.0), density, 0.13, 5.0) * (0.55 + 0.45 * sin(uTime * (1.0 + phase * 3.0) + phase * 40.0));
}
// The cursor or finger: uM where it is, uOn how present it is (0 to 1), uLook its lean from the middle
float near(vec2 d, float r) { return uOn * glow(d, r); }
// Sample here to draw things pushed away from the cursor
vec2 part(vec2 p, float r, float amount) { return p - (p - uM) * amount * near(p - uM, r); }
// Move one thing away from the cursor
vec2 flee(vec2 at, float r, float amount) { vec2 d = at - uM; return at + d / (length(d) + 0.001) * amount * near(d, r); }
// Nearer layers lean further
vec2 lean(vec2 p, float depth) { return p + uLook * vec2(depth, depth * 0.35); }
${e.body}
void main() {
  float asp = uRes.x / uRes.y;
  vec2 p = vec2((gl_FragCoord.x - 0.5 * uRes.x) / uRes.y, gl_FragCoord.y / uRes.y);
  vec3 col = render(p, asp, uHz);
  vec2 t = (p - uTitle.xy) / max(uTitle.zw, vec2(0.001));
  t *= t;
  col = mix(col, uShade, uScrim * exp(-dot(t, t)));
  col *= 1.0 - VIGNETTE * pow(abs(p.x / asp) * 2.0, 3.0);
  gl_FragColor = vec4(col + (hash(gl_FragCoord.xy) - 0.5) / 255.0, 1.0);
}`]]){let n=u.createShader(r);u.shaderSource(n,i),u.compileShader(n),u.getShaderParameter(n,u.COMPILE_STATUS)||console.warn(e.name,u.getShaderInfoLog(n)),u.attachShader(t,n)}return u.bindAttribLocation(t,0,`a`),u.linkProgram(t),u.getProgramParameter(t,u.LINK_STATUS)?{program:t,at:Object.fromEntries(c.map(e=>[e,u.getUniformLocation(t,e)]))}:null},h=()=>{let e=n.dataset.rpScene;return o[e]&&!a(e)?e:n.dataset.rpSeason},g=h(),_=new Float32Array(20),v=[],y={x:0,y:.7,until:0},b={x:0,y:.7,on:0},x={x:0,y:0},S=1,C=1,w=0,T=()=>{if(n.dataset.rpLook!==`scene`)return;let e=o[g];p.has(g)||p.set(g,m(e));let a=p.get(g);if(!a)return;let s=Math.min(devicePixelRatio,1.5)*t.sceneSharp;S=i.clientWidth||1,C=i.clientHeight||1,(i.width!==Math.round(S*s)||i.height!==Math.round(C*s))&&(i.width=Math.round(S*s),i.height=Math.round(C*s),u.viewport(0,0,i.width,i.height));let c=performance.now(),l=(r.matches?12:c/1e3)%600,d=Math.min(scrollY/C,1),h=e.hz+t.sceneHorizon+d*.1;v=v.filter(e=>c-e.t<2600),_.fill(0),v.slice(-5).forEach((e,t)=>{let n=(c-e.t)/1e3;_.set([e.x,e.y,n,e.power*(1-n/2.6)],t*4)});let T=Math.min(Math.max(c-w,0),100)/1e3;w=c;let E=+(!r.matches&&c<y.until),D=1-Math.exp(-T*8),O=1-Math.exp(-T*3);b.x+=(y.x-b.x)*D,b.y+=(y.y-b.y)*D,b.on+=(E-b.on)*O,x.x+=((E?y.x/(S/C)*2:0)-x.x)*O,x.y+=((E?(y.y-.5)*2:0)-x.y)*O,u.useProgram(a.program),u.uniform2f(a.at.uRes,i.width,i.height),u.uniform2f(a.at.uM,b.x,b.y),u.uniform1f(a.at.uOn,b.on),u.uniform2f(a.at.uLook,x.x,x.y),u.uniform1f(a.at.uTime,l),u.uniform1f(a.at.uHz,h),u.uniform1f(a.at.uGlow,t.sceneGlow),u.uniform1f(a.at.uAmount,t.sceneAmount),u.uniform1f(a.at.uScroll,d),u.uniform4fv(a.at.uR,_);let k=f?.getBoundingClientRect();k&&u.uniform4f(a.at.uTitle,(k.left+k.width/2-S/2)/C,1-(k.top+k.height/2)/C,k.width/2/C*1.2,k.height/C*1.1);let[A,j,M]=e.halo.split(`,`).map(e=>Number(e)/255);u.uniform3f(a.at.uShade,A,j,M),u.uniform1f(a.at.uScrim,k?e.scrim??.3:0);for(let[n,r]of Object.entries(e.data?.(l,S/C,h,t.sceneAmount,b)??{}))u.uniform4fv(a.at[n],r);u.drawArrays(u.TRIANGLES,0,3)},E=()=>{if(n.dataset.rpLook!==`scene`)return l.forEach(t=>e.style.removeProperty(t));let t=o[g],r=[t.base,t.text,t.soft,t.light?t.accent:`#6dff8f`,t.edge,t.halo,t.accent,t.on,t.chip,`${t.edge}${t.light?`40`:`66`}`];l.forEach((t,n)=>e.style.setProperty(t,r[n]))},D=!1,O=0,k=()=>n.dataset.rpLook===`scene`&&!r.matches,A=e=>{k()?(e-O>=31&&!document.querySelector(`dialog[open]`)&&(O=e,T()),requestAnimationFrame(A)):D=!1},j=()=>{E(),T(),!D&&k()&&(D=!0,requestAnimationFrame(A))},M=e=>{let t={x:(e.clientX-S/2)/C,y:1-e.clientY/C};return b.on<.05&&Object.assign(b,t),Object.assign(y,t,{until:e.pointerType===`mouse`?1/0:performance.now()+1600}),t};return addEventListener(`pointerdown`,e=>{let t=M(e);t&&k()&&v.push({...t,t:performance.now(),power:1})}),addEventListener(`pointermove`,M,{passive:!0}),n.addEventListener(`pointerleave`,()=>y.until=0),addEventListener(`resize`,T),addEventListener(`scroll`,()=>r.matches&&T(),{passive:!0}),new MutationObserver(()=>{g!==h()&&(v=[]),g=h(),j()}).observe(n,{attributeFilter:[`data-rp-look`,`data-rp-scene`]}),j(),T}export{u as mountScenery};