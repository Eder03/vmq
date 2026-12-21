// Shared GLSL (WebGL2, GLSL 300 es). Fog and palette live here so every mesh sinks into the same haze.
export const HEAD = /* glsl */ `#version 300 es
precision highp float;
`;

export const COMMON = /* glsl */ `
uniform float uTime;
uniform vec3 cameraPosition;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float hash1(float n) { return fract(sin(n) * 43758.5453); }
vec3 accent(float i) {
  return i < .5 ? vec3(1., .2, .62) : i < 1.5 ? vec3(.25, .88, 1.) : i < 2.5 ? vec3(1., .72, .25) : vec3(.62, .38, 1.);
}
// Magenta smog in the abyss, indigo up high: the city has no ground, it sinks into light.
vec3 fogColor(float y) {
  return mix(mix(vec3(.62, .08, .46), vec3(.3, .07, .38), smoothstep(-260., 40., y)), vec3(.05, .04, .15), smoothstep(40., 420., y));
}
float fogAmount(vec3 w) {
  float d = length(w - cameraPosition);
  return clamp(max(1. - exp(-d * .0017), smoothstep(30., -330., w.y) * .92), 0., 1.);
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
out vec4 outColor;
void main() {
  vec3 n = normalize(vNormal);
  float seed = vSeed.x;
  vec3 wall = vec3(.028, .026, .065) * (.75 + .25 * n.x + .1 * n.z);
  wall += vec3(.32, .04, .26) * smoothstep(120., -260., vWorld.y) * .45; // uplight from the smog
  vec3 col = wall;
  if (abs(n.y) < .5) {
    float side = abs(n.x) > .5 ? vLocal.z * vScale.z : vLocal.x * vScale.x;
    float faceW = abs(n.x) > .5 ? vScale.z : vScale.x;
    vec2 g = vec2(side, vWorld.y) / vec2(3.1, 3.7);
    vec2 id = floor(g);
    vec2 f = fract(g);
    // Rounded face id: interpolated normals wobble in the last bits and would turn the hash into noise.
    vec3 fn = floor(n + .5);
    vec2 key = id + vec2(fract(seed * .173) * 97. + fn.x * 13. + fn.z * 29., fract(seed * .31) * 53.);
    float h = hash(key);
    float lit = step(h, vSeed.z);
    float win = step(.14, f.x) * step(f.x, .86) * step(.2, f.y) * step(f.y, .8);
    float tone = hash(key.yx + 7.1);
    vec3 wc = tone < .5 ? vec3(1., .7, .42) : tone < .88 ? vec3(.42, .78, 1.) : vec3(1., .32, .78);
    float flick = hash(key * 1.7 + 3.) > .985 ? step(.35, fract(uTime * (1.3 + h * 3.) + h * 40.)) : 1.;
    vec3 lw = wc * lit * flick * (.55 + .9 * hash(key + 3.3));
    // Whole floors switch on and off slowly, so the towers feel inhabited.
    lw *= .65 + .35 * step(.5, sin(uTime * .07 + hash(vec2(id.y, key.x)) * 60.));
    // Close up: mullions, blinds on some windows, light falling off towards the sill.
    float kind = hash(key + 11.);
    lw *= mix(1., .35 + .65 * step(.45, fract(f.y * 7.)), step(.6, kind)) * (.75 + .5 * f.y);
    lw *= 1. - smoothstep(.02, 0., abs(f.x - .5)) * .8 * step(.3, kind);
    vec3 glass = vec3(.05, .06, .15) + vec3(.2, .05, .2) * smoothstep(80., -200., vWorld.y) * .3;
    vec2 fw = fwidth(g);
    float lod = smoothstep(.22, .75, max(fw.x, fw.y));
    vec3 near = mix(wall, glass + lw, win);
    vec3 far = mix(wall, glass, .4) + wc * vSeed.z * .4;
    col = mix(near, far, lod);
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
  col += vec3(.9, .2, .6) * .18 * exp(-abs(y) * 9.); // horizon glow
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
uniform mat3 normalMatrix;
out vec3 vWorld;
out vec3 vNormal;
out vec2 vUv;
out vec3 vLocal;
void main() {
  vUv = uv;
  vLocal = position;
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
in vec3 vLocal;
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
  if (uMode > 6.5) {
    float on = step(.5, fract(uTime * uBlink.x + uBlink.y));
    outColor = vec4(uEmissive * (.15 + on * 2.), 1.);
    return;
  }
  vec3 n = normalize(vNormal);
  vec3 v = normalize(cameraPosition - vWorld);
  float key1 = max(dot(n, normalize(vec3(-.6, .4, .5))), 0.);
  float key2 = max(dot(n, normalize(vec3(.7, .2, .4))), 0.);
  float rim = pow(1. - max(dot(n, v), 0.), 3.);
  vec3 col = uBase * (.25 + key1 * vec3(1., .35, .8) * .8 + key2 * vec3(.35, .85, 1.) * .7) + rim * vec3(.9, .3, .9) * .35;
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
  } else if (uMode < 4.5 && uMode > 3.5) {
    col = vec3(.04, .08, .16) + rim * uEmissive * .8;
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
in vec3 vLocal;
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

// Backlit people: one signed-distance silhouette with rim light, eyes that follow uLook, an arm that waves.
export const FIGURE_FRAG = HEAD + COMMON + /* glsl */ `
in vec3 vWorld;
in vec3 vNormal;
in vec2 vUv;
in vec3 vLocal;
uniform vec2 uSize;
uniform vec2 uLook;
uniform float uWave;
uniform float uWindow;
uniform float uSeed;
uniform vec3 uRim;
out vec4 outColor;
float seg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)); }
float smin(float a, float b, float k) { float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
void main() {
  vec2 p = (vUv - vec2(.5, 0.)) * uSize;
  float t = uTime + uSeed * 10.;
  float breath = sin(t * 1.3) * .008;
  vec2 look = clamp(uLook, -1., 1.);
  vec2 head = vec2(look.x * .035 + sin(t * .4) * .01, 1.6 + breath * 1.5);
  float d = length((p - head) / vec2(.1, .125)) - 1.;
  d *= .1;
  vec2 hood = head + vec2(-look.x * .01, .02);
  d = smin(d, (length((p - hood) / vec2(.125, .14)) - 1.) * .12, .02);
  d = smin(d, seg(p, vec2(0., 1.45), head - vec2(0., .1)) - .05, .03);
  float wY = clamp(p.y, .7, 1.43);
  float halfW = mix(.15, .23, smoothstep(.75, 1.38, wY)) + breath;
  float torso = max(abs(p.x) - halfW, abs(p.y - 1.07) - .37);
  d = smin(d, torso - .03, .06);
  vec2 shL = vec2(-.22, 1.38), shR = vec2(.22, 1.38);
  d = smin(d, seg(p, shL, vec2(-.27, .95)) - .055, .04);
  d = min(d, seg(p, vec2(-.27, .95), vec2(-.25, .72)) - .045);
  float w = smoothstep(0., .35, uWave) * smoothstep(2.4, 1.8, uWave);
  float a1 = mix(.12, 2.5, w);
  float a2 = a1 + mix(.1, .35 + .45 * sin(uWave * 11.), w);
  vec2 el = shR + vec2(sin(a1), -cos(a1)) * .3;
  vec2 hd = el + vec2(sin(a2), -cos(a2)) * .27;
  d = smin(d, seg(p, shR, el) - .055, .04);
  d = min(d, seg(p, el, hd) - .045);
  d = min(d, length(p - hd) - .05);
  float inside = smoothstep(.004, -.004, d);
  vec3 body = vec3(.018, .014, .03) + vec3(.05, .03, .08) * smoothstep(.7, 1.6, p.y);
  float rimL = exp(-abs(d) * 70.) * smoothstep(.2, -.2, p.x - head.x);
  float rimR = exp(-abs(d) * 70.) * smoothstep(-.2, .2, p.x - head.x);
  vec3 rim = uRim * rimL + vec3(.3, .85, 1.) * rimR;
  vec2 eye = head + vec2(look.x * .022, -.005 + look.y * .012);
  float eyes = exp(-pow(length((p - eye - vec2(.035, 0.)) / vec2(1., 1.6)), 2.) * 9000.) + exp(-pow(length((p - eye + vec2(.035, 0.)) / vec2(1., 1.6)), 2.) * 9000.);
  float visor = smoothstep(.012, .0, abs(p.y - eye.y)) * step(abs(p.x - eye.x), .07) * .5;
  vec3 fig = body + (eyes * 3. + visor) * vec3(.35, .95, 1.);
  vec3 bg = vec3(0.);
  float alpha = inside;
  if (uWindow > .5) {
    vec2 q = vUv;
    bg = mix(vec3(1., .62, .32), vec3(.55, .2, .35), q.y) * (.75 + .25 * step(.5, fract(q.y * 18.)));
    bg *= .8 + .4 * exp(-pow(length(q - vec2(.75, .8)), 2.) * 8.);
    bg += vec3(.2, .6, 1.) * smoothstep(.3, 0., abs(q.x - .15)) * .15;
    vec2 e = min(q, 1. - q);
    float frame = smoothstep(.025, .0, min(e.x, e.y));
    bg = mix(bg, vec3(.3, .9, 1.) * 1.6, frame);
    alpha = 1.;
  }
  vec3 c = mix(bg, fig, inside) + rim * (uWindow > .5 ? 1.2 : 1.6);
  if (uWindow < .5) alpha = max(alpha, clamp(max(rimL, rimR) * 1.5, 0., 1.));
  outColor = vec4(c, alpha);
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
in vec3 vLocal;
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
in vec3 vLocal;
uniform float uKind; // 0 windscreen, 1 table rings
out vec4 outColor;
void main() {
  vec2 uv = vUv;
  vec3 cy = vec3(.3, .9, 1.);
  vec3 c = vec3(0.);
  if (uKind < .5) {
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
  } else {
    vec2 q = uv - .5;
    float r = length(q);
    float a = atan(q.y, q.x);
    for (int i = 0; i < 4; i++) {
      float rr = .12 + float(i) * .09;
      float seg = step(.35, fract(a / 6.2832 * (3. + float(i)) + uTime * (.1 + float(i) * .05) * (mod(float(i), 2.) * 2. - 1.)));
      c += mix(cy, vec3(1., .3, .8), float(i) / 3.) * smoothstep(.008, 0., abs(r - rr)) * seg;
    }
    c += cy * smoothstep(.1, 0., r) * .4;
  }
  outColor = vec4(c, 1.);
}
`;
