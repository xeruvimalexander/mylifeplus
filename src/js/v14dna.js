// ===== v14: модель ДНК в блоке «Всё нужное в одном месте» — свой WebGL2, без библиотек =====
// Сферы и капсулы рисуются лучом в пикселе (точная форма при любой плотности экрана), края сглаживает MSAA с alpha-to-coverage.
// Дальше: глубина резкости и свечение в половинном и четвертном разрешении, тонкомпрессия, виньетка, шум против полос.
// Широкий экран: холст-сцена под содержимым «услуг» и «пути», окно (clip-path) раскрывается из панели в фон «пути», бусины ДНК сворачиваются в кольцо вокруг заголовка.
// Без WebGL2, без движения или без JS остаётся статичный кадр той же модели (img под холстом).
(() => {
  const html = document.documentElement, body = document.body;
  if (!html.classList.contains('v13-move') || !body || !body.classList.contains('v14')) return;
  const sec = document.querySelector('.v14-pillars'), side = sec && sec.querySelector('.v14-pillars__side');
  const box = side && side.querySelector('.v14-dna'), pcv = box && box.querySelector('.v14-dna__c');
  if (!pcv) return;
  // широкий экран: один холст-сцена под содержимым «услуг» и «пути»; ДНК видна в окне (clip-path), окно уходит из панели в следующую секцию
  const flow = sec.closest('.v14-flow'), scv = flow && flow.querySelector('.v14-stage__c');
  const pth = flow && flow.querySelector('.v14-path'), glass = pth && pth.querySelector('.v14-glass'), pin = pth && pth.querySelector('.v14-path__in');
  const stageOk = !!(scv && glass && pin);
  let gl = null, cv = pcv;

  // ---- цвета берём из токенов страницы (линейное пространство) ----
  const css = getComputedStyle(html);
  const hex = (n, d) => { const v = css.getPropertyValue(n).trim(); return /^#[0-9a-f]{6}$/i.test(v) ? v : d; };
  const lin = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
  const C = {
    night: lin(hex('--night', '#041f1e')), deep: lin(hex('--deep', '#06302f')), deep2: lin(hex('--deep-2', '#0b4744')),
    teal: lin(hex('--teal', '#0c9c92')), ink: lin(hex('--teal-ink', '#08766f')), mint: lin(hex('--mint', '#7fdcd3')),
    on: lin(hex('--on', '#eaf6f4')), leaf: lin(hex('--leaf', '#b9e3a0')), dawn: lin(hex('--dawn', '#f6b48c')),
  };
  const mixc = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

  // ---- модель: правая двойная спираль; 40 пар оснований по 10 на группу услуг (сверху вниз: врачи, тесты, лечение, реабилитация) и запас по краям ----
  let seed = 20261220;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const unit = () => { const z = rnd() * 2 - 1, a = rnd() * Math.PI * 2, s = Math.sqrt(1 - z * z); return [s * Math.cos(a), z, s * Math.sin(a)]; };
  const PER = 10, PAD = 14, N = 4 * PER + 2 * PAD, TW = Math.PI * 2 / PER, RISE = 0.34, R = 1, OFF = 2.3, SUB = 7;
  const Y0 = -(N - 1) * RISE / 2, K = RISE / TW;
  const at = (t, o, r) => [r * Math.cos(t + o), Y0 + K * t, -r * Math.sin(t + o)];
  const grp = i => { const k = Math.floor((i - PAD) / PER); return k < 0 || k > 3 ? 9 : 3 - k; };   // 9 — запас, не подсвечивается
  const focusY = g => Y0 + ((3 - g) * PER + PAD + (PER - 1) / 2) * RISE;
  const S = [], P = [], Q = [];   // сферы: x y z r | r g b | бугры блеск свечение группа; капсулы: ax ay az r | bx by bz | r g b | …; частицы
  const ball = (p, r, c, m) => S.push(p[0], p[1], p[2], r, c[0], c[1], c[2], m[0], m[1], m[2], m[3]);
  for (const o of [0, OFF]) {
    for (let s = -SUB; s <= (N - 1) * SUB + SUB; s++) {
      const t = s * TW / SUB, g = grp(Math.round(s / SUB)), k = 0.72 + rnd() * 0.3;
      const r0 = 0.125 + rnd() * 0.04, p = at(t, o, R + (rnd() - 0.5) * 0.04);
      p[1] += (rnd() - 0.5) * 0.025;
      ball(p, r0, mixc(C.teal, C.ink, 0.25 + rnd() * 0.5).map(x => x * k), [1, 0.4, 0, g]);
      for (let j = 0; j < 2; j++) {
        const u = unit(), br = 0.038 + rnd() * 0.045;
        ball([p[0] + u[0] * r0 * 0.92, p[1] + u[1] * r0 * 0.92, p[2] + u[2] * r0 * 0.92], br, mixc(C.teal, C.mint, 0.1 + rnd() * 0.3).map(x => x * k), [1, 0.5, 0, g]);
      }
      if ((s % SUB + SUB) % SUB === 3) ball(at(t, o, R * 1.06), 0.15 + rnd() * 0.02, mixc(C.teal, C.mint, 0.3), [0.6, 0.65, 0.15, g]);
    }
  }
  const PAIRS = [[C.mint, C.on], [C.on, C.mint], [C.leaf, C.dawn], [C.dawn, C.leaf]];
  for (let i = 0; i < N; i++) {
    const t = i * TW, a = at(t, 0, R * 0.88), b = at(t, OFF, R * 0.88), g = grp(i);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], gap = 0.05 / L;
    const [ca, cb] = PAIRS[Math.floor(rnd() * 4)];
    Q.push(a[0], a[1], a[2], 0.07, m[0] - d[0] * gap, m[1] - d[1] * gap, m[2] - d[2] * gap, ca[0], ca[1], ca[2], 0, 0.95, 1, g);
    Q.push(b[0], b[1], b[2], 0.07, m[0] + d[0] * gap, m[1] + d[1] * gap, m[2] + d[2] * gap, cb[0], cb[1], cb[2], 0, 0.95, 1, g);
  }
  const SPARK = [C.mint, C.on, C.mint, C.leaf, C.dawn];
  for (let i = 0; i < 220; i++) {
    let p;
    if (i < 130) { const a = rnd() * Math.PI * 2, rr = 1.45 + rnd() * 1.9; p = [rr * Math.cos(a), Y0 - 1 + rnd() * (N * RISE + 2), rr * Math.sin(a)]; }
    else p = [(rnd() - 0.5) * 12, Y0 - 2 + rnd() * (N * RISE + 4), -7 + rnd() * 10];
    const c = SPARK[Math.floor(rnd() * SPARK.length)];
    P.push(p[0], p[1], p[2], 0.6 + rnd() * 1.1, c[0], c[1], c[2], rnd(), 0.35 + rnd() * 0.65);
  }

  // ---- шейдеры (без layout-квалификаторов: входы привязываются из JS, выходы — массивом) ----
  const HEAD = '#version 300 es\nprecision highp float;\n';
  const SHADE = `
uniform mat4 u_p, u_inv; uniform mat3 u_rot, u_nm; uniform vec4 u_act; uniform vec3 u_bg, u_sky, u_key, u_rim; uniform vec2 u_fog; uniform float u_px, u_far, u_morph;
out vec4 o[2];
vec3 shade(vec3 p, vec3 n, vec3 rd, vec3 base, vec4 m) {
  vec3 op = (u_inv * vec4(p, 1.0)).xyz;
  if (m.x > 0.0) {
    vec3 q = op * 10.0;
    vec3 g = vec3(sin(q.y * 1.7 + q.z * 0.6) + 0.5 * sin(q.z * 3.3 + q.x), sin(q.z * 1.3 + q.x * 1.1) + 0.5 * sin(q.x * 2.9 - q.y), sin(q.x * 1.9 + q.y * 0.7) + 0.5 * sin(q.y * 3.1 + q.z));
    g = u_rot * g;
    n = normalize(n + m.x * 0.2 * (g - n * dot(g, n)));
  }
  float act = m.w < 0.5 ? u_act.x : m.w < 1.5 ? u_act.y : m.w < 2.5 ? u_act.z : m.w < 3.5 ? u_act.w : 0.0;
  vec3 on = u_nm * n;
  vec2 rad = op.xz / max(length(op.xz), 1e-4);
  float ao = m.z > 0.9 ? mix(0.55, 1.0, smoothstep(0.0, 0.9, length(op.xz))) : mix(0.38, 1.0, smoothstep(-0.9, 0.55, dot(on.xz, rad)));
  ao = mix(ao, 0.9, u_morph);
  vec3 alb = m.z > 0.9 ? mix(mix(base, vec3(dot(base, vec3(0.3, 0.55, 0.15))) * vec3(0.8, 1.0, 0.97), 0.55) * 0.72, base, act) : base * (0.8 + 0.28 * act);
  vec3 v = -rd;
  vec3 L1 = normalize(vec3(-0.55, 0.75, 0.55)), L2 = normalize(vec3(0.8, -0.3, 0.3));
  float nv = max(dot(n, v), 0.0), fr = pow(1.0 - nv, 3.0);
  vec3 col = alb * (u_key * max((dot(n, L1) + 0.3) / 1.3, 0.0) + u_rim * 0.32 * max((dot(n, L2) + 0.3) / 1.3, 0.0) + u_bg * 1.6) * ao;
  float sh = mix(30.0, 180.0, m.y);
  col += u_key * pow(max(dot(n, normalize(L1 + v)), 0.0), sh) * mix(0.2, 1.4, m.y) * mix(0.5, 1.0, ao);
  vec3 r = reflect(rd, n);
  vec3 env = mix(u_bg * 0.5, u_sky, smoothstep(-0.25, 0.95, r.y)) + u_key * 2.2 * smoothstep(0.9, 0.985, dot(r, normalize(vec3(-0.4, 0.62, 0.68))));
  col += env * (0.04 + 0.96 * pow(1.0 - nv, 5.0)) * mix(0.3, 1.0, m.y) * ao;
  col += u_rim * fr * (0.5 + 0.9 * act) * mix(0.6, 1.0, ao);
  col += alb * m.z * act * act * 0.8;
  return mix(col, u_bg, smoothstep(u_fog.x, u_fog.y, -p.z) * 0.8);
}
void put(vec3 p, vec3 col, float cov) {
  vec4 c = u_p * vec4(p, 1.0);
  gl_FragDepth = clamp(c.z / c.w * 0.5 + 0.5, 0.0, 1.0);
  o[0] = vec4(col, cov);
  o[1] = vec4(-p.z / u_far, 0.0, 0.0, 1.0);
}`;
  const V_SPH = HEAD + `
in vec2 a_q; in vec4 a_s; in vec3 a_c; in vec4 a_m;
uniform mat4 u_mv, u_p; uniform float u_px, u_morph, u_rt, u_nb; uniform vec4 u_ring;
out vec3 v_p, v_c, v_col; out float v_r; out vec4 v_m;
void main() {
  vec3 c = (u_mv * vec4(a_s.xyz, 1.0)).xyz; float r = a_s.w;
  if (u_morph > 0.0) {
    float id = float(gl_InstanceID), h1 = fract(sin(id * 12.9898) * 43758.5453), h2 = fract(sin(id * 78.233) * 43758.5453);
    float k = smoothstep(h1 * 0.45, h1 * 0.45 + 0.55, u_morph); k = k * k * (3.0 - 2.0 * k);
    float an = id / u_nb * 12.56637 + u_rt, rr = u_ring.w * (1.0 + (h2 - 0.5) * 0.07);
    vec3 tg = u_ring.xyz + vec3(cos(an) * rr, sin(an) * rr, (h1 - 0.5) * 0.35 + sin(an * 3.0 + u_rt) * 0.1);
    c = mix(c, tg, k); r *= mix(1.0, 0.55, k);
  }
  float d = length(c);
  vec3 w = c / d, u = normalize(cross(w, abs(w.y) > 0.99 ? vec3(1, 0, 0) : vec3(0, 1, 0))), v = cross(u, w);
  float s = r * d / sqrt(max(d * d - r * r, 1e-4)) + 2.0 * u_px * d;
  v_p = c + (u * a_q.x + v * a_q.y) * s; v_c = c; v_r = r; v_col = a_c; v_m = a_m;
  gl_Position = u_p * vec4(v_p, 1.0);
}`;
  const F_SPH = HEAD + SHADE + `
in vec3 v_p, v_c, v_col; in float v_r; in vec4 v_m;
void main() {
  vec3 rd = normalize(v_p);
  float B = dot(rd, v_c), d2 = max(dot(v_c, v_c) - B * B, 0.0);
  float cov = clamp((v_r - sqrt(d2)) / (u_px * B) + 0.5, 0.0, 1.0);
  if (cov <= 0.0 || B <= 0.0) discard;
  float h = v_r * v_r - d2, t = h > 0.0 ? B - sqrt(h) : B;
  vec3 p = rd * t;
  put(p, shade(p, normalize(p - v_c), rd, v_col, v_m), cov);
}`;
  const V_CAP = HEAD + `
in vec2 a_q; in vec4 a_a; in vec3 a_b; in vec3 a_c; in vec4 a_m;
uniform mat4 u_mv, u_p; uniform float u_px, u_morph;
out vec3 v_p, v_a, v_b, v_col; out float v_r; out vec4 v_m;
void main() {
  vec3 A = (u_mv * vec4(a_a.xyz, 1.0)).xyz, B = (u_mv * vec4(a_b, 1.0)).xyz; float r = a_a.w * (1.0 - smoothstep(0.0, 0.45, u_morph));
  if (r < 0.002) { v_p = vec3(0.0); v_a = A; v_b = B; v_r = 0.0; v_col = a_c; v_m = a_m; gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
  float zm = -(A.z + B.z) * 0.5;
  vec3 A2 = A * (zm / -A.z), B2 = B * (zm / -B.z);
  vec2 ax = B2.xy - A2.xy; float len = length(ax); vec2 al = len > 1e-5 ? ax / len : vec2(1, 0), pe = vec2(-al.y, al.x);
  float hw = r * zm / min(-A.z, -B.z) * 1.25 + 2.0 * u_px * zm;
  vec2 c = (A2.xy + B2.xy) * 0.5 + al * a_q.x * (len * 0.5 + hw) + pe * a_q.y * hw;
  v_p = vec3(c, -zm); v_a = A; v_b = B; v_r = r; v_col = a_c; v_m = a_m;
  gl_Position = u_p * vec4(v_p, 1.0);
}`;
  const F_CAP = HEAD + SHADE + `
in vec3 v_p, v_a, v_b, v_col; in float v_r; in vec4 v_m;
void main() {
  vec3 rd = normalize(v_p), ba = v_b - v_a, oa = -v_a;
  float baba = dot(ba, ba), bard = dot(ba, rd), baoa = dot(ba, oa), rdoa = dot(rd, oa), oaoa = dot(oa, oa);
  float a = baba - bard * bard, b = baba * rdoa - baoa * bard, c = baba * oaoa - baoa * baoa - v_r * v_r * baba, h = b * b - a * c, t = -1.0;
  if (h >= 0.0) {
    t = (-b - sqrt(h)) / a; float y = baoa + t * bard;
    if (y <= 0.0 || y >= baba) { vec3 oc = y <= 0.0 ? oa : -v_b; float bb = dot(rd, oc), cc = dot(oc, oc) - v_r * v_r, hh = bb * bb - cc; t = hh > 0.0 ? -bb - sqrt(hh) : -1.0; }
  }
  float den = max(baba - bard * bard, 1e-6), s = clamp((baoa - rdoa * bard) / den, 0.0, 1.0);
  vec3 sp = v_a + ba * s; float tr = max(dot(sp, rd), 0.0); vec3 rp = rd * tr;
  float dist = length(rp - sp), cov = clamp((v_r - dist) / (u_px * max(tr, 1e-3)) + 0.5, 0.0, 1.0);
  if (cov <= 0.0) discard;
  vec3 p, n;
  if (t > 0.0) { p = rd * t; float k = clamp(dot(p - v_a, ba) / baba, 0.0, 1.0); n = normalize(p - v_a - ba * k); }
  else { n = normalize(rp - sp); p = sp + n * v_r; }
  put(p, shade(p, n, rd, v_col, v_m), cov);
}`;
  const V_PRT = HEAD + `
in vec2 a_q; in vec4 a_s; in vec3 a_c; in vec2 a_k;
uniform mat4 u_pm, u_p; uniform float u_px, u_t, u_focus, u_ap;
out vec2 v_q; out vec3 v_col; out float v_coc, v_a;
void main() {
  float ph = a_k.x * 6.2832;
  vec3 q = a_s.xyz + vec3(sin(u_t * 0.21 + ph), sin(u_t * 0.16 + ph * 1.7), cos(u_t * 0.19 + ph * 0.6)) * 0.22;
  vec3 c = (u_pm * vec4(q, 1.0)).xyz; float z = max(-c.z, 0.2);
  float coc = clamp(abs(z - u_focus) * u_ap, 0.0, 1.0);
  float px = 1.2 + a_s.w * 1.3 + coc * 26.0;
  v_q = a_q; v_col = a_c; v_coc = coc;
  v_a = a_k.y * (0.55 + 0.45 * sin(u_t * 0.9 + ph * 3.0)) * mix(1.0, 0.16, sqrt(coc)) * smoothstep(0.3, 1.2, z);
  gl_Position = u_p * vec4(c + vec3(a_q * px * u_px * z, 0.0), 1.0);
}`;
  const F_PRT = HEAD + `
in vec2 v_q; in vec3 v_col; in float v_coc, v_a;
out vec4 o[2];
void main() {
  float d = length(v_q);
  float disc = mix(exp(-d * d * 5.0), smoothstep(1.0, 0.86, d) * (0.7 + 0.5 * smoothstep(0.5, 0.95, d)), smoothstep(0.15, 0.6, v_coc));
  if (disc < 0.004) discard;
  o[0] = vec4(v_col * disc * v_a * 2.2, 0.0);
  o[1] = vec4(0.0);
}`;
  const V_FULL = HEAD + `
in vec2 a_q; out vec2 v_uv;
void main() { v_uv = a_q * 0.5 + 0.5; gl_Position = vec4(a_q, 0.0, 1.0); }`;
  const F_BG = HEAD + `
in vec2 v_uv; uniform vec3 u_bg, u_bg2, u_glow; uniform vec4 u_win;
out vec4 o[2];
void main() {
  vec2 d = ((gl_FragCoord.xy - u_win.xy) / u_win.zw - vec2(0.56, 0.5)) * vec2(u_win.z / u_win.w, 1.0);
  vec3 c = mix(u_bg2, u_bg, smoothstep(0.0, 0.95, length(d)));
  c += u_glow * 0.022 * exp(-dot(d, d) * 2.6);
  o[0] = vec4(c, 1.0); o[1] = vec4(1.0);
}`;
  const F_DOWN = HEAD + `
in vec2 v_uv; uniform sampler2D u_s, u_z; uniform vec2 u_ts; uniform float u_far, u_focus, u_ap;
out vec4 o;
void main() {
  vec3 c = texture(u_s, v_uv + u_ts * vec2(-0.5, -0.5)).rgb + texture(u_s, v_uv + u_ts * vec2(0.5, -0.5)).rgb + texture(u_s, v_uv + u_ts * vec2(-0.5, 0.5)).rgb + texture(u_s, v_uv + u_ts * vec2(0.5, 0.5)).rgb;
  float z = texture(u_z, v_uv).r * u_far;
  float w = max(clamp(abs(z - u_focus) * u_ap, 0.0, 1.0), 0.002);
  o = vec4(min(c * 0.25, vec3(24.0)) * w, w);
}`;
  const F_BRIGHT = HEAD + `
in vec2 v_uv; uniform sampler2D u_s; uniform vec2 u_ts;
out vec4 o;
void main() {
  vec3 c = vec3(0.0);
  for (int i = 0; i < 4; i++) { vec2 k = vec2(float(i & 1), float(i >> 1)) * 2.0 - 1.0; c += max(texture(u_s, v_uv + u_ts * k * 1.5).rgb - 0.9, 0.0); }
  o = vec4(min(c * 0.25, vec3(16.0)), 1.0);
}`;
  const F_BLUR = HEAD + `
in vec2 v_uv; uniform sampler2D u_s; uniform vec2 u_d;
out vec4 o;
void main() {
  o = texture(u_s, v_uv) * 0.2270270270
    + (texture(u_s, v_uv + u_d * 1.3846153846) + texture(u_s, v_uv - u_d * 1.3846153846)) * 0.3162162162
    + (texture(u_s, v_uv + u_d * 3.2307692308) + texture(u_s, v_uv - u_d * 3.2307692308)) * 0.0702702703;
}`;
  const F_COMP = HEAD + `
in vec2 v_uv; uniform sampler2D u_s, u_z, u_h, u_q, u_g; uniform float u_far, u_focus, u_ap, u_t, u_glow, u_dim; uniform vec4 u_win;
out vec4 o;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 sharp = texture(u_s, v_uv).rgb; float z = texture(u_z, v_uv).r * u_far;
  vec4 h4 = texture(u_h, v_uv), q4 = texture(u_q, v_uv);
  vec3 h = h4.rgb / max(h4.a, 0.004), q = q4.rgb / max(q4.a, 0.004);
  float coc = clamp(abs(z - u_focus) * u_ap, 0.0, 1.0);
  vec3 c = coc < 0.5 ? mix(sharp, h, smoothstep(0.02, 0.5, coc) * smoothstep(0.0, 0.08, h4.a)) : mix(h, q, smoothstep(0.5, 1.0, coc) * smoothstep(0.0, 0.08, q4.a));
  c += texture(u_g, v_uv).rgb * u_glow;
  vec2 d = ((gl_FragCoord.xy - u_win.xy) / u_win.zw - 0.5) * vec2(u_win.z / u_win.w, 1.0);
  c *= (1.0 - 0.38 * smoothstep(0.3, 1.05, length(d))) * (1.0 - 0.62 * u_dim);
  c = clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0);
  c = pow(c, vec3(1.0 / 2.2)) + (hash(gl_FragCoord.xy + fract(u_t) * 91.0) - 0.5) / 255.0;
  o = vec4(c, 1.0);
}`;

  // ---- матрицы (по столбцам) ----
  const mul = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; } return r; };
  const id = () => { const r = new Float32Array(16); r[0] = r[5] = r[10] = r[15] = 1; return r; };
  const tr = (x, y, z) => { const r = id(); r[12] = x; r[13] = y; r[14] = z; return r; };
  const rot = (ax, t) => { const r = id(), c = Math.cos(t), s = Math.sin(t), [i, j] = ax === 0 ? [5, 10] : ax === 1 ? [0, 10] : [0, 5];
    r[i] = c; r[j] = c; if (ax === 0) { r[6] = s; r[9] = -s; } else if (ax === 1) { r[2] = -s; r[8] = s; } else { r[1] = s; r[4] = -s; } return r; };
  const persp = (f, a, n, fa) => { const t = 1 / Math.tan(f / 2), r = new Float32Array(16); r[0] = t / a; r[5] = t; r[10] = (fa + n) / (n - fa); r[11] = -1; r[14] = 2 * fa * n / (n - fa); return r; };
  const m3 = m => new Float32Array([m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]);
  const m3t = m => new Float32Array([m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]]);
  const rigidInv = m => { const r = id(); r[0] = m[0]; r[1] = m[4]; r[2] = m[8]; r[4] = m[1]; r[5] = m[5]; r[6] = m[9]; r[8] = m[2]; r[9] = m[6]; r[10] = m[10];
    r[12] = -(m[0] * m[12] + m[1] * m[13] + m[2] * m[14]); r[13] = -(m[4] * m[12] + m[5] * m[13] + m[6] * m[14]); r[14] = -(m[8] * m[12] + m[9] * m[13] + m[10] * m[14]); return r; };

  // ---- состояние GL ----
  const ATTR = ['a_q', 'a_s', 'a_c', 'a_m', 'a_a', 'a_b', 'a_k'];
  let G = null, dead = false, lost = false, raf = 0, vis = false, last = 0, T = 0, W = 0, H = 0, CW = 1, CH = 1, scale = 1, slow = 0, frames = 0, dirty = true, shown = false;
  const st = { spin: 0, prog: -1, y: null, act: [0.6, 0, 0, 0] };
  const FAR = 40, FOV = 0.52;

  function program(vs, fs) {
    const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
    ATTR.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), k = a.name.replace(/\[0\]$/, ''); u[k] = gl.getUniformLocation(p, k); }
    return { p, u };
  }
  function vao(quad, data, stride, layout) {
    const v = gl.createVertexArray(); gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    if (data) {
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      let off = 0; for (const [i, n] of layout) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, off * 4); gl.vertexAttribDivisor(i, 1); off += n; }
    }
    gl.bindVertexArray(null); return v;
  }
  function init() {
    const fl = !!gl.getExtension('EXT_color_buffer_float');
    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    G = {
      fl, fmt: fl ? gl.RGBA16F : gl.RGBA8, type: fl ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
      samples: Math.min(4, gl.getParameter(gl.MAX_SAMPLES) || 0),
      sph: program(V_SPH, F_SPH), cap: program(V_CAP, F_CAP), prt: program(V_PRT, F_PRT), bg: program(V_FULL, F_BG),
      down: program(V_FULL, F_DOWN), bright: program(V_FULL, F_BRIGHT), blur: program(V_FULL, F_BLUR), comp: program(V_FULL, F_COMP),
      vSph: vao(quad, S, 11, [[1, 4], [2, 3], [3, 4]]), nSph: S.length / 11,
      vCap: vao(quad, Q, 14, [[4, 4], [5, 3], [2, 3], [3, 4]]), nCap: Q.length / 14,
      vPrt: vao(quad, P, 9, [[1, 4], [2, 3], [6, 2]]), nPrt: P.length / 9,
      vFull: vao(quad, null), fb: null,
    };
    dirty = true;
  }
  function tex(w, h, f, type, filter) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, f, w, h, 0, gl.RGBA, type, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function target(t) { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { f, t }; }
  function free() {
    const b = G && G.fb; if (!b) return;
    [b.ms, b.r0, b.r1].forEach(f => f && f.f && gl.deleteFramebuffer(f.f));
    [b.c0, b.c1, b.dz].forEach(r => r && gl.deleteRenderbuffer(r));
    [b.r0, b.r1, b.h0, b.h1, b.q0, b.q1, b.g0, b.g1].forEach(x => { if (x) { gl.deleteTexture(x.t); if (x !== b.r0 && x !== b.r1) gl.deleteFramebuffer(x.f); } });
    G.fb = null;
  }
  function size() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2) * scale;
    CW = Math.max(1, r.width); CH = Math.max(1, r.height);
    let w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
    const k = Math.sqrt(Math.min(1, 2.6e6 / (w * h))); w = Math.round(w * k); h = Math.round(h * k);
    if (w === W && h === H && G.fb) return;
    W = w; H = h; cv.width = w; cv.height = h; free();
    const { fmt, type, samples } = G, fb = {};
    const rb = f => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, f, w, h); return r; };
    fb.c0 = rb(fmt); fb.c1 = rb(fmt); fb.dz = rb(gl.DEPTH_COMPONENT24);
    fb.ms = { f: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, fb.ms.f);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, fb.c0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.RENDERBUFFER, fb.c1);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, fb.dz);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('fbo');
    fb.r0 = target(tex(w, h, fmt, type, gl.LINEAR)); fb.r1 = target(tex(w, h, fmt, type, gl.NEAREST));
    const hw = Math.max(1, w >> 1), hh = Math.max(1, h >> 1), qw = Math.max(1, w >> 2), qh = Math.max(1, h >> 2);
    fb.h0 = target(tex(hw, hh, fmt, type, gl.LINEAR)); fb.h1 = target(tex(hw, hh, fmt, type, gl.LINEAR));
    fb.q0 = target(tex(qw, qh, fmt, type, gl.LINEAR)); fb.q1 = target(tex(qw, qh, fmt, type, gl.LINEAR));
    fb.g0 = target(tex(qw, qh, fmt, type, gl.LINEAR)); fb.g1 = target(tex(qw, qh, fmt, type, gl.LINEAR));
    Object.assign(fb, { hw, hh, qw, qh }); G.fb = fb; gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  // ---- кадр ----
  const ease = (a, b, k) => a + (b - a) * k;
  const cl = x => Math.min(1, Math.max(0, x));
  const eio = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const lr = (A, B, k) => ({ x: ease(A.x, B.x, k), y: ease(A.y, B.y, k), w: ease(A.w, B.w, k), h: ease(A.h, B.h, k) });
  const CAM0 = { D: 11.5, lean: 0.4, tilt: -0.42, x: -0.32, fov: FOV, fo: -0.6, ap: 0.34, ya: 0 };
  const V = { frame: null, shapes: null, cam: CAM0, dim: 0, op: 1, mix: 0, morph: 0, ring: [0, 0, -11.5, 2] };
  let RP = 36;
  const rel = (el, sr) => { const r = el.getBoundingClientRect(); return { x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height }; };
  // окно на сцене: панель раскрывается в фон тёмной секции «путь», бусины спирали сворачиваются в кольцо вокруг стеклянного квадрата с заголовком
  function stage() {
    const sr = cv.getBoundingClientRect(), Hs = Math.max(1, sr.height), Ws = sr.width;
    const P = rel(box, sr), GR = rel(glass, sr), pr = pth.getBoundingClientRect(), I = pin.getBoundingClientRect();
    const a = cl((sr.bottom - pr.top) / Hs), y1 = Math.max(0, sr.top - pr.top) / Hs, out = cl((sr.bottom - I.top) / (Hs * 0.7)), e = cl((y1 - 1) / 0.5);
    const k = eio(a), top = Math.max(0, pr.top - sr.top);
    const AREA = { x: 0, y: top, w: Ws, h: Math.max(1, Hs - top) }, F = lr(P, { x: 0, y: 0, w: Ws, h: Hs }, k);
    V.shapes = [Object.assign(lr(P, AREA, k), { rt: RP, rb: ease(RP, 0, k) })];
    V.frame = F; V.mix = k;
    V.cam = Object.assign({}, CAM0, { x: ease(CAM0.x, 0, k) });
    V.morph = eio(cl((a - 0.25) / 0.75));
    const t2 = 2 * Math.tan(CAM0.fov / 2) * CAM0.D;
    V.ring = [(GR.x + GR.w / 2 - F.x - F.w / 2) / F.h * t2, -(GR.y + GR.h / 2 - F.y - F.h / 2) / F.h * t2, -CAM0.D, 0.455 * GR.w / F.h * t2];
    V.dim = 0.15 * V.morph; V.op = (1 - out) * (1 - e);
    const n = x => Math.round(x * 10) / 10;
    cv.style.clipPath = 'path(\'' + V.shapes.map(o => {
      const { x, y, w, h } = o, t = Math.min(o.rt, w / 2, h / 2), b = Math.min(o.rb, w / 2, h / 2);
      return `M${n(x + t)} ${n(y)}H${n(x + w - t)}A${n(t)} ${n(t)} 0 0 1 ${n(x + w)} ${n(y + t)}V${n(y + h - b)}A${n(b)} ${n(b)} 0 0 1 ${n(x + w - b)} ${n(y + h)}H${n(x + b)}A${n(b)} ${n(b)} 0 0 1 ${n(x)} ${n(y + h - b)}V${n(y + t)}A${n(t)} ${n(t)} 0 0 1 ${n(x + t)} ${n(y)}Z`;
    }).join('') + '\')';
    cv.style.opacity = String(Math.round(cl(V.op) * 1000) / 1000);
    const bb = V.shapes.reduce((m, o) => [Math.min(m[0], o.x), Math.min(m[1], o.y), Math.max(m[2], o.x + o.w), Math.max(m[3], o.y + o.h)], [1e9, 1e9, -1e9, -1e9]);
    return V.op > 0.004 && bb[2] > 0 && bb[0] < Ws && bb[3] > 0 && bb[1] < Hs ? bb : null;
  }
  function update(dt) {
    const r = sec.getBoundingClientRect(), vh = window.innerHeight || 1;
    const prog = Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh)));
    st.prog = st.prog < 0 ? prog : ease(st.prog, prog, 1 - Math.exp(-dt * 6));
    const cls = ['k-doc', 'k-lab', 'k-care', 'k-reh'], k = cls.findIndex(c => side.classList.contains(c));
    const g = Math.max(0, k), yt = focusY(g);
    st.y = st.y === null ? yt : ease(st.y, yt, 1 - Math.exp(-dt * 2.6));
    for (let i = 0; i < 4; i++) st.act[i] = ease(st.act[i], ease(i === g ? (k < 0 ? 0.7 : 1) : 0, 0.5, V.mix), 1 - Math.exp(-dt * 3.2));
    st.spin += dt * 0.11;
  }
  function draw(bb) {
    size();
    const fb = G.fb, kx = W / CW, ky = H / CH, F = V.frame || { x: 0, y: 0, w: CW, h: CH }, cam = V.cam;
    const fw = F.w * kx, fh = F.h * ky, fx = F.x * kx, fy = H - (F.y + F.h) * ky;
    const spin = st.spin + st.prog * Math.PI * 2.2, D = cam.D;
    const off = id(); off[0] = fw / W; off[5] = fh / H; off[12] = 2 * (fx + fw / 2) / W - 1; off[13] = 2 * (fy + fh / 2) / H - 1;
    const proj = mul(off, persp(cam.fov, fw / fh, 0.1, FAR)), px = 2 * Math.tan(cam.fov / 2) / fh;
    const sway = Math.sin(T * 0.23) * 0.06, bob = Math.cos(T * 0.19) * 0.05, yy = st.y + cam.ya;
    const base = mul(tr(cam.x + sway, bob, -D), mul(rot(0, cam.lean), rot(2, cam.tilt)));
    const mv = mul(base, mul(rot(1, spin), tr(0, -yy, 0)));
    const pm = mul(base, mul(rot(1, spin * 0.3), tr(0, -yy * 0.55, 0)));
    const inv = rigidInv(mv), focus = D + cam.fo, ap = cam.ap, win = [fx, fy, fw, fh];
    const bg = C.deep, sky = mixc(C.mint, C.on, 0.35).map(x => x * 1.1), key = [1.05, 1.02, 0.96], rimc = C.mint.map(x => x * 1.05);
    const sc = bb ? [Math.max(0, Math.floor((bb[0] - 24) * kx)), Math.max(0, Math.floor(H - (bb[3] + 24) * ky)), Math.ceil((bb[2] - bb[0] + 48) * kx), Math.ceil((bb[3] - bb[1] + 48) * ky)] : null;
    const scis = on => { if (sc && on) { gl.enable(gl.SCISSOR_TEST); gl.scissor(sc[0], sc[1], sc[2], sc[3]); } else gl.disable(gl.SCISSOR_TEST); };

    scis(true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.ms.f); gl.viewport(0, 0, W, H);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    gl.useProgram(G.bg.p); gl.uniform3fv(G.bg.u.u_bg, C.night); gl.uniform3fv(G.bg.u.u_bg2, mixc(C.deep2, C.deep, 0.25)); gl.uniform3fv(G.bg.u.u_glow, C.mint); gl.uniform4fv(G.bg.u.u_win, win);
    gl.bindVertexArray(G.vFull); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.depthMask(true); gl.clearBufferfv(gl.DEPTH, 0, [1]);   // маска глубины должна быть открыта до очистки
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    for (const [pg, va, n] of [[G.sph, G.vSph, G.nSph], [G.cap, G.vCap, G.nCap]]) {
      const u = pg.u; gl.useProgram(pg.p);
      gl.uniformMatrix4fv(u.u_mv, false, mv); gl.uniformMatrix4fv(u.u_p, false, proj); gl.uniformMatrix4fv(u.u_inv, false, inv);
      gl.uniformMatrix3fv(u.u_rot, false, m3(mv)); gl.uniformMatrix3fv(u.u_nm, false, m3t(mv));
      gl.uniform1f(u.u_px, px); gl.uniform1f(u.u_far, FAR); gl.uniform4fv(u.u_act, st.act);
      gl.uniform3fv(u.u_bg, bg); gl.uniform3fv(u.u_sky, sky); gl.uniform3fv(u.u_key, key); gl.uniform3fv(u.u_rim, rimc); gl.uniform2f(u.u_fog, D + 0.6, D + 9);
      gl.uniform1f(u.u_morph, V.morph); if (u.u_rt) { gl.uniform1f(u.u_rt, T * 0.12); gl.uniform1f(u.u_nb, G.nSph); gl.uniform4fv(u.u_ring, V.ring); }
      gl.bindVertexArray(va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    }
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    { const u = G.prt.u; gl.useProgram(G.prt.p); gl.uniformMatrix4fv(u.u_pm, false, pm); gl.uniformMatrix4fv(u.u_p, false, proj);
      gl.uniform1f(u.u_px, px); gl.uniform1f(u.u_t, T); gl.uniform1f(u.u_focus, focus); gl.uniform1f(u.u_ap, ap);
      gl.bindVertexArray(G.vPrt); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, G.nPrt); }
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);

    // сведение MSAA в текстуры
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb.ms.f);
    for (const [i, r] of [[0, fb.r0], [1, fb.r1]]) {
      gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, r.f); gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
      gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    }
    scis(false);
    gl.bindVertexArray(G.vFull);
    const pass = (pg, to, w, h, set) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, w, h); gl.useProgram(pg.p); set(pg.u); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const bind = (u, name, unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u[name], unit); };
    pass(G.down, fb.h0, fb.hw, fb.hh, u => { bind(u, 'u_s', 0, fb.r0.t); bind(u, 'u_z', 1, fb.r1.t); gl.uniform2f(u.u_ts, 1 / W, 1 / H); gl.uniform1f(u.u_far, FAR); gl.uniform1f(u.u_focus, focus); gl.uniform1f(u.u_ap, ap); });
    const blur = (a, b, w, h, k) => {
      pass(G.blur, b, w, h, u => { bind(u, 'u_s', 0, a.t); gl.uniform2f(u.u_d, k / w, 0); });
      pass(G.blur, a, w, h, u => { bind(u, 'u_s', 0, b.t); gl.uniform2f(u.u_d, 0, k / h); });
    };
    blur(fb.h0, fb.h1, fb.hw, fb.hh, 1.5);
    pass(G.blur, fb.q0, fb.qw, fb.qh, u => { bind(u, 'u_s', 0, fb.h0.t); gl.uniform2f(u.u_d, 0, 0); });
    blur(fb.q0, fb.q1, fb.qw, fb.qh, 1.6); blur(fb.q0, fb.q1, fb.qw, fb.qh, 2.4);
    pass(G.bright, fb.g0, fb.qw, fb.qh, u => { bind(u, 'u_s', 0, fb.r0.t); gl.uniform2f(u.u_ts, 1 / W, 1 / H); });
    blur(fb.g0, fb.g1, fb.qw, fb.qh, 1.4); blur(fb.g0, fb.g1, fb.qw, fb.qh, 2.6);
    scis(true);
    pass(G.comp, null, W, H, u => {
      bind(u, 'u_s', 0, fb.r0.t); bind(u, 'u_z', 1, fb.r1.t); bind(u, 'u_h', 2, fb.h0.t); bind(u, 'u_q', 3, fb.q0.t); bind(u, 'u_g', 4, fb.g0.t);
      gl.uniform1f(u.u_far, FAR); gl.uniform1f(u.u_focus, focus); gl.uniform1f(u.u_ap, ap); gl.uniform1f(u.u_t, T); gl.uniform1f(u.u_glow, 0.6); gl.uniform4fv(u.u_win, win); gl.uniform1f(u.u_dim, V.dim);
    });
    scis(false);
    gl.bindVertexArray(null);
  }

  // ---- цикл: только пока блок на экране и вкладка видна; медленный компьютер — меньше пикселей ----
  const seen = new Set();
  const wide = () => stageOk && html.classList.contains('v14-wide');
  const isVis = () => seen.has(box) || (wide() && seen.has(pth));
  const drop = () => {
    if (raf) cancelAnimationFrame(raf); raf = 0; G = null; gl = null; W = H = 0; shown = false;
    html.classList.remove('v14-stage-on'); box.classList.remove('is-on'); cv.style.opacity = ''; cv.style.clipPath = '';
  };
  const loop = now => {
    raf = 0; vis = isVis(); if (!vis || document.hidden || lost || dead) return;
    const want = wide() ? scv : pcv;
    if (want !== cv) { drop(); cv = want; boot(); if (!G) return; }
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now; T += dt;
    try {
      update(dt);
      if (cv === scv) { const bb = stage(); if (bb) draw(bb); }
      else { V.frame = null; V.shapes = null; V.cam = CAM0; V.dim = 0; V.mix = 0; V.morph = 0; draw(null); }
    } catch (e) { stop(); return; }
    if (!shown) { shown = true; if (cv === scv) html.classList.add('v14-stage-on'); else box.classList.add('is-on'); }
    if (dt > 0.026) slow++; if (++frames % 45 === 0) { if (slow > 30 && scale > 0.55) { scale *= 0.8; } slow = 0; }
    raf = requestAnimationFrame(loop);
  };
  const go = () => { if (!raf && isVis() && !document.hidden && !lost && !dead && G) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; lost = true; dead = true; html.classList.remove('v14-stage-on'); box.classList.remove('is-on'); cv.style.display = 'none'; };
  for (const c of stageOk ? [pcv, scv] : [pcv]) {
    c.addEventListener('webglcontextlost', e => { if (e.target !== cv) return; e.preventDefault(); if (raf) cancelAnimationFrame(raf); raf = 0; lost = true; G = null; W = H = 0; });
    c.addEventListener('webglcontextrestored', e => { if (e.target !== cv) return; if (++tries > 1) { stop(); return; } try { init(); lost = false; go(); } catch (x) { stop(); } });
  }
  // WebGL поднимаем при первом показе блока, а не при загрузке страницы; после второй потери контекста — только картинка
  let tries = 0;
  const boot = () => {
    if (G || dead) return;
    if (!gl) { cv = wide() ? scv : pcv; RP = parseFloat(getComputedStyle(box).borderTopLeftRadius) || 36; }
    try {
      gl = gl || cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: true });
      if (!gl) { dead = true; return; }
      init();
    } catch (e) { stop(); }
  };
  const io = new IntersectionObserver(es => { es.forEach(x => x.isIntersecting ? seen.add(x.target) : seen.delete(x.target)); vis = isVis(); if (vis) boot(); go(); }, { rootMargin: '160px 0px' });
  io.observe(box); if (stageOk) io.observe(pth);
  document.addEventListener('visibilitychange', go);
})();
