// Shared GLSL (WebGL2, GLSL 300 es). Fog and palette live here so every mesh sinks into the same haze.
const HEAD = /* glsl */ `#version 300 es
precision highp float;
`;

const COMMON = /* glsl */ `
uniform float uTime;
uniform vec3 cameraPosition;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float hash1(float n) { return fract(sin(n) * 43758.5453); }
vec3 accent(float i) {
  return i < .5 ? vec3(1., .2, .62) : i < 1.5 ? vec3(.25, .88, 1.) : i < 2.5 ? vec3(1., .72, .25) : vec3(.62, .38, 1.);
}
// Violet street haze at the bottom, night blue above.
vec3 fogColor(float y) {
  return mix(mix(vec3(.17, .1, .24), vec3(.1, .085, .2), smoothstep(0., 90., y)), vec3(.025, .03, .08), smoothstep(90., 420., y));
}
float fogAmount(vec3 w) {
  float d = length(w - cameraPosition);
  return clamp(max(1. - exp(-d * .0017), smoothstep(22., 0., w.y) * (1. - exp(-d * .008)) * .7), 0., 1.);
}
vec3 applyFog(vec3 col, vec3 w) { return mix(col, fogColor(w.y), fogAmount(w)); }
`;

export const BUILDING_VERT = HEAD + /* glsl */ `
in vec3 position;
in vec3 normal;
in vec3 aOffset;
in vec3 aScale;
in vec4 aSeed; // x seed, y accent (-1 none), z lit ratio, w floors between neon bands
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
out vec3 vWorld;
out vec3 vLocal;
out vec3 vNormal;
flat out vec3 vScale;
flat out vec4 vSeed;
void main() {
  vLocal = position;
  vNormal = normal;
  vScale = aScale;
  vSeed = aSeed;
  vWorld = position * aScale + aOffset;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.);
}
`;

export const BUILDING_FRAG = HEAD + COMMON + /* glsl */ `
in vec3 vWorld;
in vec3 vLocal;
in vec3 vNormal;
flat in vec3 vScale;
flat in vec4 vSeed;
uniform sampler2D tOld;   // painted facades: rgb = wall, alpha below 1 = window glass
uniform sampler2D tGlass;
out vec4 outColor;
void main() {
  vec3 n = normalize(vNormal);
  float seed = vSeed.x;
  vec3 wall = vec3(.028, .026, .065) * (.75 + .25 * n.x + .1 * n.z);
  wall += vec3(.12, .06, .18) * smoothstep(120., -260., vWorld.y) * .45; // uplight from the smog
  vec3 col = wall;
  float shopSide = abs(n.x) > .5 ? vLocal.z * vScale.z : vLocal.x * vScale.x;
  if (abs(n.y) < .5 && vWorld.y < 5.4) {
    // Street level: lit shopfronts, some behind roller shutters.
    vec3 fn0 = floor(n + .5);
    float sid = floor(shopSide / 6.);
    float sh = hash(vec2(sid + fn0.x * 13. + fn0.z * 29., fract(vSeed.x * .31) * 53.));
    float fx = fract(shopSide / 6.);
    float glass = step(.06, fx) * step(fx, .94) * step(.15, vWorld.y) * step(vWorld.y, 4.4);
    vec3 shop = (sh < .5 ? vec3(1., .66, .36) : sh < .72 ? vec3(.5, .8, .95) : vec3(.95, .4, .75)) * (.22 + .75 * smoothstep(.6, 4.4, vWorld.y));
    // Shelves full of goods behind the glass, a door frame every third.
    vec2 item = vec2(floor(shopSide * 4.), floor(vWorld.y * 1.8));
    float goods = step(.3, fract(vWorld.y * 1.8)) * step(vWorld.y, 3.3);
    shop *= 1. - goods * (.25 + .6 * hash(item + seed));
    shop = mix(shop, shop * vec3(hash(item + 1.), hash(item + 2.), hash(item + 3.)) * 2., goods * .5);
    shop *= .15 + .85 * step(.04, abs(fract(fx * 3.) - .5) * -1. + .5);
    if (sh > .82) shop = vec3(.09, .085, .1) * (.6 + .4 * step(.5, fract(vWorld.y * 6.)));
    vec3 c = mix(vec3(.03, .025, .05), shop, glass);
    c += accent(floor(sh * 4.)) * smoothstep(.12, 0., abs(vWorld.y - 4.75)) * 1.4 * step(.3, sh);
    outColor = vec4(applyFog(c, vWorld), 1.);
    return;
  }
  if (abs(n.y) < .5) {
    float side = shopSide;
    float faceW = abs(n.x) > .5 ? vScale.z : vScale.x;
    vec3 fn = floor(n + .5);
    // Old concrete blocks and glass towers; both pictures are cut so that one floor is 3.7 m.
    float old = step(fract(seed * .37), .55);
    vec2 tile = mix(vec2(67., 59.2), vec2(35., 33.3), old);
    vec2 uv = vec2(side, vWorld.y) / tile + vec2(floor(seed * 7.) * .25, 0.);
    vec4 pic = old > .5 ? texture(tOld, uv) : texture(tGlass, uv);
    // Which window is this? The old block has eight uneven columns, the glass tower even panes.
    float u = fract(uv.x) * 1024.;
    float column = old > .5
      ? dot(step(vec4(80., 250., 432., 512.), vec4(u)), vec4(1.)) + dot(step(vec3(592., 760., 943.), vec3(u)), vec3(1.))
      : floor(u / 50.6);
    vec2 key = vec2(column + floor(uv.x) * 31. + fract(seed * .173) * 97. + fn.x * 13. + fn.z * 29., floor(vWorld.y / 3.7) + fract(seed * .31) * 53.);
    float h = hash(key);
    float tone = hash(key.yx + 7.1);
    vec3 wc = tone < .68 ? vec3(1., .68, .36) : tone < .93 ? vec3(.5, .78, 1.) : vec3(1., .36, .75);
    float flick = hash(key * 1.7 + 3.) > .985 ? step(.35, fract(uTime * (1.3 + h * 3.) + h * 40.)) : 1.;
    float on = step(h, vSeed.z * .8) * flick * (.45 + .75 * hash(key + 3.3)) * (.65 + .35 * step(.5, sin(uTime * .07 + hash(key.yx) * 60.)));
    float glass = clamp((1. - pic.a) * 2., 0., 1.);
    // Lamps and signs light the wall from below, the sky a little from above.
    vec3 light = vec3(.36, .36, .56) + vec3(1., .62, .55) * exp(-vWorld.y * .07) + accent(max(vSeed.y, 0.)) * exp(-vWorld.y * .03) * .22;
    vec3 near = pic.rgb * light * (.75 + .25 * abs(n.x)) + wc * on * glass * (.3 + .8 * fract(vWorld.y / 3.7)) * mix(.5, 1., old);
    vec2 fw = fwidth(vec2(side, vWorld.y) / vec2(3.1, 3.7));
    float lod = smoothstep(.3, .9, max(fw.x, fw.y));
    col = mix(near, wall + wc * vSeed.z * .22, lod);
    if (vSeed.y >= 0.) {
      vec3 a = accent(vSeed.y);
      float by = mod(vWorld.y + seed * 40., vSeed.w * 3.7);
      float band = smoothstep(.9, .45, by) * (1. - lod * .5);
      band *= .55 + .45 * sin(side * .35 - uTime * 3. + seed * 9.);
      float edge = smoothstep(faceW * .5 - .5, faceW * .5 - .15, abs(side)) * step(.45, hash1(seed * 7.));
      col += a * (band * 1.7 + edge * 1.4);
    }
  } else {
    col = vec3(.02, .018, .05);
  }
  outColor = vec4(applyFog(col, vWorld), 1.);
}
`;

export const SKY_VERT = HEAD + /* glsl */ `
in vec2 position;
out vec2 vP;
void main() { vP = position; gl_Position = vec4(position, 0.9999, 1.); }
`;

export const SKY_FRAG = HEAD + COMMON + /* glsl */ `
in vec2 vP;
uniform vec3 uFwd;
uniform vec3 uRight;
uniform vec3 uUp;
uniform vec2 uTan;
out vec4 outColor;
void main() {
  vec3 d = normalize(uFwd + uRight * vP.x * uTan.x + uUp * vP.y * uTan.y);
  float y = d.y;
  vec3 col = mix(fogColor(cameraPosition.y - 40.), vec3(.03, .025, .1), smoothstep(-.02, .45, y));
  col = mix(col, fogColor(-200.), smoothstep(-.02, -.35, y));
  col += vec3(.45, .25, .6) * .16 * exp(-abs(y) * 9.); // horizon glow
  vec2 s = vec2(atan(d.x, d.z) * 180., y * 260.);
  float star = step(.997, hash(floor(s))) * smoothstep(.05, .3, y);
  col += vec3(.8, .85, 1.) * star * (.4 + .6 * sin(uTime * 2. + hash(floor(s)) * 30.));
  outColor = vec4(col, 1.);
}
`;

// Sky lanes: every car is an instanced streak, moving purely on the GPU. Tail lights when it drives away from you.
export const TRAFFIC_VERT = HEAD + /* glsl */ `
in vec2 corner;
in vec3 aOrigin;
in vec3 aDir;
in vec4 aParam; // x speed, y phase, z lane length, w kind
uniform float uTime;
uniform vec3 cameraPosition;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
out vec2 vC;
out vec3 vCol;
out float vFade;
void main() {
  float s = mod(aParam.y + uTime * aParam.x, aParam.z) - aParam.z * .5;
  vec3 p = aOrigin + aDir * s;
  vec3 toCam = normalize(cameraPosition - p);
  vec3 side = normalize(cross(aDir, toCam));
  float d = length(cameraPosition - p);
  float wid = .7 + d * .0035;
  vec3 w = p + aDir * corner.x * (4. + d * .006) + side * corner.y * wid;
  vCol = dot(aDir, toCam) < 0. ? vec3(1., .16, .22) : vec3(1., .93, .82);
  if (aParam.w > .5) vCol = aParam.w > 1.5 ? vec3(1., .3, .8) : vec3(.3, .9, 1.);
  vC = corner;
  vFade = exp(-d * .0011) * smoothstep(-.5, -.42, -abs(s / aParam.z));
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
}
`;

export const GLOW_FRAG = HEAD + /* glsl */ `
in vec2 vC;
in vec3 vCol;
in float vFade;
out vec4 outColor;
void main() {
  float r = length(vC);
  float a = (exp(-r * r * 5.) + .25 * exp(-r * r * 1.4)) * smoothstep(1., .6, r);
  outColor = vec4(vCol * a * vFade * 1.3, 1.);
}
`;

export const STREAK_FRAG = HEAD + /* glsl */ `
in vec2 vC;
in vec3 vCol;
in float vFade;
out vec4 outColor;
void main() {
  float a = exp(-vC.y * vC.y * 7.) * smoothstep(1., .15, abs(vC.x)) * (.55 + .45 * (vC.x * .5 + .5));
  outColor = vec4(vCol * a * vFade * 1.5, 1.);
}
`;

// The bar: procedural materials under nine local lamps (neon tubes, bottle shelves, pendants).
export const ROOM_FRAG = HEAD + COMMON + /* glsl */ `
in vec3 vWorld;
in vec3 vNormal;
in vec2 vUv;
uniform vec3 uRoom;
uniform vec3 uBase;
uniform float uKind; // 0 matt, 1 brick, 2 polished floor, 3 glossy, 4 metal, 5 planks, 6 glowing
out vec4 outColor;
const vec3 LP[9] = vec3[9](vec3(-2.7, 2.4, -2.1), vec3(-2.7, 2.3, -5.8), vec3(-2.7, 2.3, -9.2), vec3(4.6, 2., -5.2), vec3(4.6, 2., -8.1), vec3(4.6, 2., -11.), vec3(2.3, 2.3, -4.2), vec3(2.3, 2.3, -7.4), vec3(2.3, 2.3, -10.2));
const vec3 LC[9] = vec3[9](vec3(.1, .75, .9), vec3(.1, .75, .9), vec3(.75, .15, .7), vec3(1., .18, .72), vec3(1., .18, .72), vec3(1., .18, .72), vec3(1., .55, .24), vec3(1., .55, .24), vec3(1., .55, .24));
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec3 p = vWorld - uRoom;
  // One tube on the left stutters now and then.
  float stutter = 1. - .75 * step(.985, hash(vec2(floor(uTime * 11.), 4.)));
  if (uKind > 5.5) {
    float cyan = step(uBase.r, .4) * step(-4., -p.z) * step(p.x, -2.);
    outColor = vec4(uBase * (.94 + .06 * sin(uTime * 7. + p.z)) * mix(1., stutter, cyan * step(p.z, -4.)), 1.);
    return;
  }
  vec3 n = normalize(vNormal);
  vec3 v = normalize(cameraPosition - vWorld);
  if (dot(n, v) < 0.) n = -n;
  vec3 base = uBase;
  float gloss = uKind > 2.5 && uKind < 4.5 ? 1. : .12;
  if (uKind > .5 && uKind < 1.5) {
    vec2 q = vec2(p.z / .26, p.y / .085);
    float row = floor(q.y);
    q.x += .5 * mod(row, 2.);
    vec2 id = vec2(floor(q.x), row), f = fract(q);
    vec2 e = min(f, 1. - f) * vec2(.26, .085);
    float fw = fwidth(p.y) + fwidth(p.z);
    float mortar = smoothstep(.009 + fw, .003, min(e.x, e.y)) * smoothstep(.06, .01, fw);
    base *= .55 + .8 * hash(id) + .25 * noise(p.zy * 30.);
    base = mix(base, vec3(.055, .05, .055), mortar * .8);
    // Each brick leans a little, so grazing neon picks them out one by one.
    n = normalize(n + vec3(0., (f.y - .5) * .5 + (hash(id + 3.) - .5) * .25, (f.x - .5) * .2 + (hash(id + 7.) - .5) * .25) * smoothstep(.08, .01, fw));
  } else if (uKind > 1.5 && uKind < 2.5) {
    base *= .6 + .5 * noise(p.xz * 1.7) + .25 * noise(p.xz * 9.);
  } else if (uKind > 4.5) {
    float plank = floor(p.x / .32);
    base *= (.6 + .6 * hash(vec2(plank, 2.))) * (.8 + .3 * noise(vec2(p.x * 40., p.z * 1.5))) * smoothstep(0., .03, abs(fract(p.x / .32) - .5) * -1. + .5);
  } else if (uKind > 3.5) {
    base *= .8 + .35 * noise(p.zy * vec2(3., 14.) + p.x * 5.);
  }
  vec3 col = base * vec3(.3, .27, .4);
  // The light strip under the counter's edge washes down its front.
  float front = step(2.3, p.x) * step(p.x, 5.2) * step(p.y, 1.02) * step(p.z, -3.3) * step(abs(n.y), .5);
  if (uKind > 3.5 && uKind < 4.5) col += (base + .05) * vec3(1.5, .82, .34) * front * exp((p.y - 1.02) * 3.2) * 2.2;
  if (uKind > 1.5 && uKind < 2.5) col += vec3(1., .5, .2) * .05 * exp(-abs(p.x - 2.1) * 2.) * step(p.z, -3.);
  vec3 r = reflect(-v, n);
  float polish = .35 + .65 * noise(p.xz * 1.1 + 4.);
  for (int i = 0; i < 9; i++) {
    vec3 c = LC[i] * (i == 1 ? stutter : 1.);
    vec3 l = LP[i] - p;
    float d2 = dot(l, l);
    l = normalize(l);
    float spec = pow(max(dot(r, l), 0.), uKind > 3.5 ? 14. : 28.);
    col += base * c * (max(dot(n, l), 0.) * .8 + .2) * 6. / (1. + d2 * .7);
    col += c * spec * gloss * (uKind > 3.5 ? base * 2.4 + .04 : vec3(.3)) * 2. / (1. + d2 * .12);
    if (uKind > 1.5 && uKind < 2.5) {
      // Long soft reflections of every lamp on the polished concrete.
      vec3 m = normalize(vec3(LP[i].x, -LP[i].y, LP[i].z) + uRoom - cameraPosition);
      float dx = -v.x * m.z + v.z * m.x, dy = -v.y - m.y;
      col += c * (exp(-dx * dx * 420. - dy * dy * 16.) + .35 * exp(-dx * dx * 60. - dy * dy * 9.)) * polish * .8;
    }
  }
  float fres = pow(1. - max(dot(n, v), 0.), 4.);
  col += mix(vec3(.1, .4, .5), vec3(.5, .12, .38), smoothstep(-2., 3.5, p.x)) * fres * (gloss * .16 + (uKind > 1.5 && uKind < 2.5 ? .12 : 0.));
  col = mix(col, vec3(.05, .025, .07), 1. - exp(-max(0., -p.z - 2.) * .035)); // a little smoke towards the back
  outColor = vec4(col / (1. + col * .35), 1.);
}
`;

// Free glow points (car lights, sparks, roof beacons). aBlink.x = frequency (0 = steady).
export const GLOW_VERT = HEAD + /* glsl */ `
in vec2 corner;
in vec3 aPos;
in vec3 aCol;
in float aSize;
in vec2 aBlink;
uniform float uTime;
uniform vec3 cameraPosition;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
out vec2 vC;
out vec3 vCol;
out float vFade;
void main() {
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float d = length(cameraPosition - aPos);
  float size = aSize * (1. + d * .002);
  vC = corner;
  vCol = aCol;
  float blink = aBlink.x > 0. ? step(.55, fract(uTime * aBlink.x + aBlink.y)) : 1.;
  vFade = blink * exp(-d * .0009);
  gl_Position = projectionMatrix * viewMatrix * vec4(aPos + (right * corner.x + up * corner.y) * size, 1.);
}
`;

// Lit meshes (cars, interiors, ramps): two coloured neon key lights + rim, plus optional emissive.
export const LIT_VERT = HEAD + /* glsl */ `
in vec3 position;
in vec3 normal;
in vec2 uv;
uniform mat4 modelMatrix;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
out vec3 vWorld;
out vec3 vNormal;
out vec2 vUv;
void main() {
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.);
  vWorld = w.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const LIT_FRAG = HEAD + COMMON + /* glsl */ `
in vec3 vWorld;
in vec3 vNormal;
in vec2 vUv;
uniform vec3 uBase;
uniform vec3 uEmissive;
uniform float uMode; // 0 plain, 1 edge glow, 2 LED panel, 3 light strip, 4 glass, 5 road, 6 dial, 7 blinker
uniform float uFog;
uniform vec2 uBlink; // x frequency, y phase
out vec4 outColor;
void main() {
  if (uMode > 5.5 && uMode < 6.5) {
    vec2 q = vUv - .5;
    float r = length(q);
    float ang = atan(q.x, -q.y) / 6.2832 + .5;
    float lvl = .55 + .3 * sin(uTime * .8 + uBlink.y * 5.) + .08 * sin(uTime * 7.3);
    float ring = smoothstep(.02, .0, abs(r - .4)) * step(ang, lvl);
    float ticks = smoothstep(.015, .0, abs(r - .46)) * step(.6, fract(ang * 24.));
    float core = smoothstep(.2, .0, r) * .25;
    vec3 c = uEmissive * (ring * 2. + ticks * .8 + core) + vec3(1., .3, .5) * ring * step(.85, ang);
    outColor = vec4(c + vec3(.01, .01, .03), 1.);
    return;
  }
  if (uMode > 6.5 && uMode < 7.5) {
    float on = step(.5, fract(uTime * uBlink.x + uBlink.y));
    outColor = vec4(uEmissive * (.15 + on * 2.), 1.);
    return;
  }
  vec3 n = normalize(vNormal);
  vec3 v = normalize(cameraPosition - vWorld);
  if (dot(n, v) < 0.) n = -n; // undersides are not all rim light
  float key1 = max(dot(n, normalize(vec3(-.6, .4, .5))), 0.);
  float key2 = max(dot(n, normalize(vec3(.7, .2, .4))), 0.);
  float rim = pow(1. - max(dot(n, v), 0.), 3.);
  vec3 col = uBase * (.25 + key1 * vec3(1., .35, .8) * .8 + key2 * vec3(.35, .85, 1.) * .7) + rim * vec3(.55, .4, .9) * .35;
  if (uMode > .5 && uMode < 1.5) {
    float e = max(smoothstep(.42, .5, abs(vUv.x - .5)), smoothstep(.4, .5, abs(vUv.y - .5)));
    col += uEmissive * e * 1.6;
  } else if (uMode < 2.5 && uMode > 1.5) {
    vec2 g = vUv * vec2(28., 6.);
    vec2 id = floor(g);
    float led = smoothstep(.32, .18, length(fract(g) - .5));
    float on = step(.55, fract(uTime * (.3 + hash(id) * 2.) + hash(id.yx) * 9.));
    vec3 c = hash(id + 1.) < .5 ? uEmissive : vec3(1., .25, .3);
    col += c * led * on * 1.8;
  } else if (uMode < 3.5 && uMode > 2.5) {
    float run = .5 + .5 * sin(vUv.x * 30. - uTime * 5.);
    col += uEmissive * (.6 + run * .9);
  } else if (uMode > 7.5 || (uMode < 4.5 && uMode > 3.5)) {
    // Paint and car glass mirror the street: pink signs left, cyan right, a warm lamp line, dark above.
    vec3 r = reflect(-v, n);
    float low = exp(-abs(r.y - .12) * 5.);
    vec3 street = vec3(1., .3, .7) * smoothstep(.1, .9, -r.x) + vec3(.25, .75, 1.) * smoothstep(.1, .9, r.x) + vec3(.8, .55, .6) * smoothstep(.8, 1., abs(r.z)) * .3;
    float shine = uMode > 7.5 ? .16 : .28;
    col = (uMode > 7.5 ? uBase * (.5 + .5 * n.y) : vec3(.012, .016, .03)) + street * low * (shine + .5 * rim) + vec3(.1, .1, .2) * smoothstep(.3, 1., r.y) * .5;
  } else if (uMode > 4.5) {
    float edge = smoothstep(.44, .48, abs(vUv.y - .5));
    float dash = step(.5, fract(vUv.x * 40.)) * smoothstep(.03, .0, abs(vUv.y - .5));
    float flow = pow(fract(vUv.x * 6. - uTime * .35), 18.) + pow(fract(vUv.x * 9. + uTime * .27 + .5), 18.);
    col = vec3(.03, .025, .06) + uEmissive * (edge * 1.4 + dash * .5) + vec3(1., .9, .8) * flow * smoothstep(.45, .2, abs(vUv.y - .3)) + vec3(1., .2, .25) * flow * smoothstep(.45, .2, abs(vUv.y - .7));
  }
  outColor = vec4(uFog > .5 ? applyFog(col, vWorld) : col, 1.);
}
`;

// Neon signs from a canvas atlas: instanced quads on facades, stutter flicker, glitch after a click.
export const SIGN_VERT = HEAD + /* glsl */ `
in vec2 corner;
in vec3 aPos;
in vec3 aAxis;
in vec2 aSize;
in vec4 aCell;
in vec3 aCol;
in vec2 aSeed; // x seed, y glitch start time
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
out vec2 vUv;
out vec2 vCorner;
out vec3 vCol;
out vec2 vSeed;
out vec3 vWorld;
void main() {
  vec3 w = aPos + aAxis * corner.x * aSize.x * .5 + vec3(0., 1., 0.) * corner.y * aSize.y * .5;
  vCorner = corner;
  vUv = aCell.xy + (corner * .5 + .5) * aCell.zw;
  vCol = aCol;
  vSeed = aSeed;
  vWorld = w;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
}
`;

export const SIGN_FRAG = HEAD + COMMON + /* glsl */ `
in vec2 vUv;
in vec2 vCorner;
in vec3 vCol;
in vec2 vSeed;
in vec3 vWorld;
uniform sampler2D tAtlas;
out vec4 outColor;
void main() {
  float g = uTime - vSeed.y;
  float glitch = step(0., g) * step(g, .6);
  vec2 uv = vUv;
  uv.x += glitch * (hash(vec2(floor(vCorner.y * 14.), floor(uTime * 30.))) - .5) * .06;
  vec3 t = texture(tAtlas, uv).rgb;
  float stutter = step(.992, hash(vec2(floor(uTime * 9.), vSeed.x * 31.)));
  float breathe = .85 + .15 * sin(uTime * 2.1 + vSeed.x * 20.);
  vec3 c = vCol * t.r * 1.9 + vec3(1.) * t.g * .9; // r = glow, g = white-hot core
  if (glitch > 0.) c = mix(c, c.brg * 1.4, step(.5, fract(uTime * 14.)));
  c *= breathe * (1. - stutter * .85);
  float plate = smoothstep(1., .9, max(abs(vCorner.x), abs(vCorner.y)));
  c += vCol * .04 * plate;
  outColor = vec4(c * (1. - fogAmount(vWorld) * .75), 1.);
}
`;

export const BILLBOARD_VERT = LIT_VERT;

export const BILLBOARD_FRAG = HEAD + COMMON + /* glsl */ `
in vec3 vWorld;
in vec3 vNormal;
in vec2 vUv;
uniform sampler2D tMap;
uniform vec2 uPins[4];
uniform float uSel;
out vec4 outColor;
void main() {
  vec2 uv = vUv;
  float tear = step(.94, hash(vec2(floor(uTime * 4.), 3.)));
  uv.x += tear * step(.5, hash(vec2(floor(uv.y * 30.), floor(uTime * 4.)))) * .015;
  vec3 m = texture(tMap, uv).rgb;
  m.r = texture(tMap, uv + vec2(.002, 0.)).r;
  float scan = .78 + .22 * sin(uv.y * 520. - uTime * 6.);
  float sweep = smoothstep(.03, 0., abs(fract(uv.y - uTime * .12) - .5)) * .6;
  vec3 c = m * scan + vec3(.2, .85, 1.) * sweep * .35;
  for (int i = 0; i < 4; i++) {
    vec2 d = (uv - uPins[i]) * vec2(1.6, 1.);
    float r = length(d);
    float sel = 1. - step(.5, abs(float(i) - uSel));
    vec3 pc = mix(vec3(.3, .9, 1.), vec3(1., .25, .7), sel);
    float ring = smoothstep(.006, 0., abs(r - fract(uTime * .7 + float(i) * .25) * (.05 + sel * .05)));
    c += pc * (smoothstep(.012, .006, r) * 2. + ring * (1. - fract(uTime * .7 + float(i) * .25)));
  }
  vec2 e = min(vUv, 1. - vUv);
  float frame = smoothstep(.012, .0, min(e.x, e.y * 1.6));
  c += vec3(1., .25, .7) * frame * 1.5;
  c *= .92 + .08 * hash(vec2(floor(uTime * 20.), 1.));
  outColor = vec4(c * (1. - fogAmount(vWorld) * .6), 1.);
}
`;

// People: one signed-distance silhouette (feet at y = 0, metres). pose 0 idle, 1 smoking, 2 phone.
const PERSON = /* glsl */ `
float seg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)); }
float smin(float a, float b, float k) { float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
float person(vec2 p, vec2 look, float wave, float pose, float t, out vec3 glow) {
  float breath = sin(t * 1.3) * .008;
  look = clamp(look, -1., 1.);
  vec2 head = vec2(look.x * .035 + sin(t * .4) * .01, 1.6 + breath * 1.5);
  float d = (length((p - head) / vec2(.1, .125)) - 1.) * .1;
  d = smin(d, (length((p - head - vec2(-look.x * .01, .02)) / vec2(.125, .14)) - 1.) * .12, .02);
  d = smin(d, seg(p, vec2(0., 1.45), head - vec2(0., .1)) - .05, .03);
  float wY = clamp(p.y, .78, 1.43);
  float halfW = mix(.15, .23, smoothstep(.8, 1.38, wY)) + breath;
  d = smin(d, max(abs(p.x) - halfW, abs(p.y - 1.1) - .34) - .03, .06);
  d = smin(d, max(abs(p.x) - mix(.21, .17, smoothstep(.5, .8, p.y)), abs(p.y - .68) - .14) - .02, .05);
  d = min(d, seg(p, vec2(-.09, .6), vec2(-.11, .07)) - .062);
  d = min(d, seg(p, vec2(.09, .6), vec2(.11, .07)) - .062);
  d = min(d, seg(p, vec2(-.11, .03), vec2(-.2, .03)) - .035);
  d = min(d, seg(p, vec2(.11, .03), vec2(.2, .03)) - .035);
  vec2 shL = vec2(-.22, 1.38), shR = vec2(.22, 1.38);
  vec2 hdL = pose > 1.5 ? head + vec2(-.11, -.01) : pose > .5 ? head + vec2(-.06, -.09 + .03 * sin(t * .5)) : vec2(-.25, .72);
  vec2 elL = pose > .5 ? vec2(-.3, 1.1) : vec2(-.27, .95);
  d = smin(d, seg(p, shL, elL) - .055, .04);
  d = min(d, seg(p, elL, hdL) - .045);
  float w = smoothstep(0., .35, wave) * smoothstep(2.4, 1.8, wave);
  float a1 = mix(.12, 2.5, w);
  float a2 = a1 + mix(.1, .35 + .45 * sin(wave * 11.), w);
  vec2 el = shR + vec2(sin(a1), -cos(a1)) * .3;
  vec2 hd = el + vec2(sin(a2), -cos(a2)) * .27;
  d = smin(d, seg(p, shR, el) - .055, .04);
  d = min(d, seg(p, el, hd) - .045);
  d = min(d, length(p - hd) - .05);
  glow = vec3(0.);
  if (pose > .5 && pose < 1.5) {
    float ember = .6 + .4 * sin(t * 3.) * sin(t * 1.7);
    glow += vec3(1., .45, .1) * exp(-dot(p - hdL - vec2(-.03, .02), p - hdL - vec2(-.03, .02)) * 4000.) * 4. * ember;
  }
  if (pose > 1.5) glow += vec3(.3, .7, 1.) * exp(-dot(p - hdL, p - hdL) * 300.) * 1.2;
  return d;
}
`;

// A real window: a room behind the glass by interior mapping (one ray-box hit), with a resident in it.
export const WINDOW_VERT = HEAD + /* glsl */ `
in vec3 position;
uniform mat4 modelMatrix;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
uniform vec3 cameraPosition;
out vec3 vPosL;
out vec3 vCamL;
out vec3 vWorld;
void main() {
  vPosL = position;
  vCamL = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;
  vec4 w = modelMatrix * vec4(position, 1.);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const WINDOW_FRAG = HEAD + COMMON + PERSON + /* glsl */ `
in vec3 vPosL;
in vec3 vCamL;
in vec3 vWorld;
uniform vec2 uHalf;
uniform vec3 uLight;
uniform vec2 uLook;
uniform float uFigX;
uniform float uFigOn;
uniform float uPose;
uniform float uWave;
uniform float uSeed;
out vec4 outColor;
void main() {
  vec3 ro = vPosL;
  vec3 rd = normalize(vPosL - vCamL);
  // Wide flat, person close to the glass: from the street you look in at a steep angle.
  float W = uHalf.x + 2.6, D = 4., yF = -uHalf.y - .75, yC = uHalf.y + .45;
  float tx = ((rd.x > 0. ? W : -W) - ro.x) / rd.x;
  float ty = ((rd.y > 0. ? yC : yF) - ro.y) / rd.y;
  float tz = (-D - ro.z) / min(rd.z, -.001);
  float t = min(min(tx, ty), tz);
  vec3 h = ro + rd * t;
  vec3 lamp = vec3(sin(uSeed * 7.) * .5, yC - .3, -D * .55);
  float fall = 1. / (1. + dot(h - lamp, h - lamp) * .4);
  vec3 base;
  if (t == tz) {
    base = vec3(.5, .36, .32);
    vec2 q = h.xy - vec2(cos(uSeed * 3.) * .7, .25);
    vec3 poster = .3 + .7 * vec3(hash1(uSeed), hash1(uSeed + 1.), hash1(uSeed + 2.));
    base = mix(base, poster, step(max(abs(q.x) - .3, abs(q.y) - .42), 0.));
    base = mix(base, vec3(.12, .5, .9) * 2., step(max(abs(h.x + cos(uSeed * 3.) * .9) - .35, abs(h.y - yF - .9) - .22), 0.) * step(.5, hash1(uSeed * 3.)));
  } else if (t == tx) base = vec3(.36, .26, .24);
  else if (rd.y < 0.) base = vec3(.16, .1, .08) * (.8 + .2 * step(.5, fract(h.z * 2.5)));
  else base = vec3(.42, .38, .36);
  vec3 col = base * uLight * (.22 + 1.7 * fall);
  float zf = .45;
  float tf = (-zf - ro.z) / min(rd.z, -.001);
  vec3 fh = ro + rd * tf;
  if (uFigOn > .5 && tf < t && abs(fh.x) < W) {
    vec3 g;
    float d = person(vec2(fh.x - uFigX, fh.y - yF), uLook, uWave, uPose, uTime + uSeed * 10., g);
    col = mix(col, vec3(.022, .016, .02) + g, smoothstep(.02, -.02, d));
  }
  if (hash1(uSeed * 13.) > .5) {
    float cx = hash1(uSeed * 5.) > .5 ? 1. : -1.;
    float cw = .25 + .3 * hash1(uSeed * 9.);
    float k = smoothstep(uHalf.x * (1. - cw * 2.) - .02, uHalf.x * (1. - cw * 2.), ro.x * cx);
    col = mix(col, uLight * vec3(.32, .22, .28) * (.65 + .35 * sin(ro.x * 38.)), k * .9);
  }
  float fres = pow(1. - abs(rd.z), 3.);
  col = col * .88 + vec3(.05, .04, .1) * (.3 + fres) + vec3(.2, .14, .26) * smoothstep(.05, 0., abs(fract((ro.x + ro.y) * .35 + .15) - .5)) * .25;
  vec2 e = uHalf - abs(ro.xy);
  float frame = clamp(step(min(e.x, e.y), .05) + step(abs(ro.x), .025), 0., 1.);
  col = mix(col, vec3(.02, .02, .035), frame);
  outColor = vec4(applyFog(col, vWorld), 1.);
}
`;

// Wet street: asphalt, markings, tiles, puddles with stretched neon reflections and rain ripples.
export const GROUND_FRAG = HEAD + COMMON + /* glsl */ `
in vec3 vWorld;
in vec3 vNormal;
in vec2 vUv;
uniform vec3 uLP[16];
uniform vec3 uLC[16];
out vec4 outColor;
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return vnoise(p) * .55 + vnoise(p * 2.1 + 7.) * .3 + vnoise(p * 4.3 + 3.) * .15; }
void main() {
  vec3 w = vWorld;
  float ax = abs(w.x);
  float road = step(ax, 9.);
  float n = fbm(w.xz * .35);
  vec3 asphalt = vec3(.03, .028, .04) * (.75 + .5 * n);
  float dash = step(.5, fract(w.z * .1));
  float lines = smoothstep(.12, .06, abs(ax - 8.4)) + (smoothstep(.1, .05, abs(w.x)) + smoothstep(.08, .04, abs(ax - 4.2))) * dash;
  float zebra = step(abs(w.z - 27.), 2.6) * step(.5, fract(w.x * .5)) * step(ax, 8.);
  vec2 tile = fract(w.xz * .8);
  vec3 side = vec3(.055, .05, .065) * (.8 + .3 * step(.06, min(tile.x, tile.y))) * (.8 + .4 * n);
  vec3 col = mix(side, asphalt, road);
  col = mix(col, vec3(.5, .5, .46) * (.6 + .4 * n), clamp(lines * road + zebra, 0., 1.) * (1. - smoothstep(.5, .7, n) * .7));
  col += vec3(.09, .08, .11) * smoothstep(.22, 0., abs(ax - 9.));
  float puddle = smoothstep(.5, .6, fbm(w.xz * .11 + 3.));
  float wet = .3 + .7 * puddle;
  vec3 v = normalize(w - cameraPosition);
  float fres = .05 + .95 * pow(1. - abs(v.y), 5.);
  vec3 refl = fogColor(80.) * .35;
  vec3 pool = vec3(0.);
  for (int i = 0; i < 16; i++) {
    vec3 L = uLP[i];
    vec3 v2 = normalize(vec3(L.x, -L.y, L.z) - cameraPosition);
    float dx = v.x * v2.z - v.z * v2.x;
    float dy = v.y - v2.y;
    refl += uLC[i] * exp(-dx * dx * 2200. - dy * dy * 45.);
    vec2 g = w.xz - L.xz;
    pool += uLC[i] * .05 / (1. + dot(g, g) * .02);
  }
  vec2 cell = floor(w.xz * 1.5);
  vec2 rp = fract(w.xz * 1.5) - .5 - (vec2(hash(cell), hash(cell + 9.)) - .5) * .4;
  float ph = fract(uTime * .9 + hash(cell + 3.));
  float ripple = smoothstep(.03, 0., abs(length(rp) - ph * .45)) * (1. - ph) * puddle;
  col = col * (1. - wet * .45) + pool + refl * wet * (.3 + fres) + vec3(.3, .4, .6) * ripple * .25;
  outColor = vec4(applyFog(col, w), 1.);
}
`;

export const LINE_VERT = HEAD + /* glsl */ `
in vec3 position;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
out vec3 vWorld;
void main() { vWorld = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }
`;

export const LINE_FRAG = HEAD + COMMON + /* glsl */ `
in vec3 vWorld;
out vec4 outColor;
void main() { outColor = vec4(applyFog(vec3(.012, .01, .018), vWorld), 1.); }
`;

// Steam from manholes and the noodle stall, lit pink and cyan by the signs around it.
export const STEAM_VERT = HEAD + /* glsl */ `
in vec2 corner;
in vec4 aSeed; // xyz vent, w seed
uniform float uTime;
uniform vec3 cameraPosition;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
out vec2 vC;
out vec3 vCol;
out float vFade;
void main() {
  float s = aSeed.w;
  float life = fract(uTime * .2 + s);
  vec3 p = aSeed.xyz + vec3(sin(s * 31. + life * 2.) * life * 1.3, life * 6.5, cos(s * 17.) * life * 1.3);
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float size = .5 + life * 2.6;
  vC = corner;
  vCol = mix(vec3(1., .55, .85), vec3(.55, .8, 1.), fract(s * 7.));
  vFade = sin(life * 3.1416) * .09;
  gl_Position = projectionMatrix * viewMatrix * vec4(p + (right * corner.x + up * corner.y) * size, 1.);
}
`;

// Rain on the parked car's windscreen, cleared by a wiper every few seconds.
export const GLASS_FRAG = HEAD + COMMON + /* glsl */ `
in vec3 vWorld;
in vec3 vNormal;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 uv = vUv;
  float cycle = mod(uTime, 7.);
  vec3 c = vec3(0.);
  vec2 g = uv * vec2(34., 14.);
  vec2 id = floor(g);
  vec2 o = vec2(hash(id), hash(id + 5.)) * .6 + .2;
  float r = .1 + .2 * hash(id + 2.);
  float d = length((fract(g) - o) * vec2(1., 1.3));
  float on = step(hash(id + 8.) * 6.5, cycle - 1.2);
  c += vec3(.55, .65, 1.) * (smoothstep(r, r * .6, d) - smoothstep(r * .6, r * .2, d) * .6) * on * .35;
  float slide = fract(uTime * .12 + hash(id + 4.));
  c += vec3(.5, .6, 1.) * smoothstep(.06, 0., abs(fract(g.x) - o.x)) * step(fract(g.y + slide * 4.), .3) * step(.93, hash(id + 6.)) * .2;
  float sweep = cycle < 1.2 ? sin(cycle / 1.2 * 3.1416) : 0.;
  float ang = mix(-1.2, 1.2, sweep);
  vec2 piv = vec2(.5, -.1);
  vec2 q = uv - piv;
  vec2 dir = vec2(sin(ang), cos(ang));
  float along = dot(q, dir);
  float bar = smoothstep(.012, .004, abs(q.x * dir.y - q.y * dir.x)) * step(0., along) * step(along, .95) * step(.01, sweep);
  outColor = vec4(c * (1. - bar), 1.);
  if (bar > .5) outColor = vec4(0., 0., 0., 1.);
}
`;

export const RAIN_VERT = HEAD + /* glsl */ `
in vec2 corner;
in vec3 aSeed;
uniform float uTime;
uniform vec3 cameraPosition;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
out vec2 vC;
out vec3 vCol;
out float vFade;
void main() {
  vec3 l = vec3(aSeed.x * 90. - 45., mod(aSeed.y * 70. - uTime * 42., 70.) - 35., aSeed.z * 90. - 45.);
  vec3 p = cameraPosition + l;
  vec3 toCam = normalize(cameraPosition - p);
  vec3 side = normalize(cross(vec3(0., 1., 0.), toCam));
  vec3 w = p + vec3(.15, 1., 0.) * corner.y * 1.1 + side * corner.x * .025;
  vC = corner.yx;
  vCol = vec3(.55, .65, 1.);
  vFade = .32 * smoothstep(45., 6., length(l));
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
}
`;

// Giant holo ads: abstract waves, scrolling glyph bars and a pulsing logo ring.
export const AD_FRAG = HEAD + COMMON + /* glsl */ `
in vec3 vWorld;
in vec3 vNormal;
in vec2 vUv;
uniform vec3 uA;
uniform vec3 uB;
uniform float uSeed;
out vec4 outColor;
void main() {
  vec2 uv = vUv;
  float t = uTime * .6 + uSeed * 9.;
  float wave = sin(uv.x * 7. + t) * .5 + sin(uv.y * 9. - t * 1.3) * .5;
  vec3 c = mix(uA, uB, smoothstep(-.6, .6, wave + uv.y - .5)) * .5;
  vec2 g = vec2(floor(uv.x * 10.), floor(uv.y * 26. + uTime * (2. + hash1(floor(uv.x * 10.)) * 3.)));
  c += uB * step(.6, hash(g + uSeed)) * step(.15, fract(uv.y * 26.)) * smoothstep(.3, .0, uv.x - .45) * .6;
  vec2 q = uv - vec2(.72, .55);
  float ring = smoothstep(.015, 0., abs(length(q * vec2(1., 1.6)) - .17 - .02 * sin(uTime * 3.)));
  c += uA * ring * 1.6;
  c *= .85 + .15 * step(.5, fract(uv.y * 160.));
  vec2 e = min(uv, 1. - uv);
  c *= smoothstep(0., .03, min(e.x, e.y));
  c *= 1. - step(.97, hash(vec2(floor(uTime * 5.), uSeed))) * .7;
  outColor = vec4(c * (1. - fogAmount(vWorld) * .55), 1.);
}
`;

// Cockpit windscreen HUD and the holo projection above the table.
export const HUD_FRAG = HEAD + COMMON + /* glsl */ `
in vec3 vWorld;
in vec3 vNormal;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 uv = vUv;
  vec3 cy = vec3(.3, .9, 1.);
  vec3 c = vec3(0.);
  float hz = smoothstep(.006, 0., abs(uv.y - .55)) * step(.08, abs(uv.x - .5));
  float ticks = smoothstep(.004, 0., abs(fract(uv.x * 24. + uTime * .25) - .5) - .47) * step(abs(uv.y - .55), .03);
  vec2 q = abs(uv - vec2(.5, .55)) * vec2(1., 2.2);
  float br = step(max(q.x, q.y), .07) * step(.06, max(q.x, q.y)) * step(.035, min(q.x, q.y));
  float chev = 0.;
  for (int i = 0; i < 3; i++) {
    float y = .14 + float(i) * .06 - fract(uTime * .8) * .06;
    chev += smoothstep(.008, 0., abs(uv.y - y - abs(uv.x - .5) * .5)) * step(abs(uv.x - .5), .06);
  }
  float bar = step(.04, uv.x) * step(uv.x, .055) * step(.2, uv.y) * step(uv.y, .2 + .5 * (.6 + .2 * sin(uTime * .9)));
  c = cy * (hz + ticks * .7 + br * 1.4 + chev * .8 + bar * .9);
  c += vec3(1., .7, .2) * step(.92, uv.x) * step(uv.x, .935) * step(.45, uv.y) * step(uv.y, .5) * step(.5, fract(uTime * 1.5));
  outColor = vec4(c, 1.);
}
`;

// A picture on a lit white panel (the Mixue shop sign).
export const PANEL_FRAG = HEAD + COMMON + /* glsl */ `
in vec3 vWorld;
in vec3 vNormal;
in vec2 vUv;
uniform sampler2D tLogo;
out vec4 outColor;
void main() {
  vec2 uv = (vUv - .5) * vec2(1.62, 1.06) + .5;
  vec4 t = texture(tLogo, uv) * step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.);
  vec2 e = min(vUv, 1. - vUv) * vec2(8.4, 1.8);
  outColor = vec4(applyFog(mix(vec3(.93, .95, 1.), t.rgb, t.a) * (.72 + .28 * smoothstep(0., .3, min(e.x, e.y))), vWorld), 1.);
}
`;
