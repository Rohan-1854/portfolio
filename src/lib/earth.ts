// Photoreal Earth drawn by one WebGL2 fragment shader (no 3D library).
// Imagery in public/earth is NASA Blue Marble / Black Marble (public domain),
// taken from the MIT-licensed three-globe package and resized.

import { quality, reportFrame } from './quality';

export type EarthFrame = {
  /** centre and radius in CSS px, y down */
  cx: number; cy: number; r: number;
  /** longitude facing the camera and camera latitude, in radians */
  lon: number; lat: number;
  /** direction to the sun: x right, y up, z towards the viewer */
  sun: [number, number, number];
  time: number;
  alpha?: number;
  /** color grade (0-1 rgb) and strength */
  tint?: [number, number, number]; tintAmount?: number;
  /** soft shadow on the backdrop, for light pages */
  shadow?: number;
  /** black sky with stars instead of a transparent background */
  space?: boolean;
  /** visible sun disc in CSS px, with brightness */
  flare?: { x: number; y: number; power: number };
};

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uC; uniform float uDpr, uW, uFilm, uR, uH, uTime, uAlpha, uTintAmt, uShadow, uSpace, uPower;
uniform vec3 uSun, uTint; uniform vec2 uFlare; uniform mat3 uM;
uniform sampler2D uDay, uNight, uClouds, uRelief;
out vec4 o;
const float PI = 3.14159265;
float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
vec3 grade(vec3 c){ float l = dot(c,vec3(.3,.59,.11)); return mix(c, uTint*l*1.7, uTintAmt); }
float stars(vec2 p, float s, float d){
  vec2 g = floor(p/s), f = fract(p/s)-.5; float h = hash(g);
  vec2 off = (vec2(hash(g+7.1),hash(g+3.7))-.5)*.7;
  return step(d,h)*smoothstep(1.1/s,0.,length(f-off))*(.35+.65*hash(g+1.9));
}
// out-of-focus specks close to the camera, lit by the sun
float dust(vec2 p, float s, float d){
  vec2 g = floor(p/s), f = fract(p/s)-.5; float h = hash(g+11.3);
  vec2 off = (vec2(hash(g+5.1),hash(g+8.7))-.5)*.6;
  float r = mix(.012,.035,hash(g+2.2));
  return step(d,h)*smoothstep(r,r*.25,length(f-off));
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uH-gl_FragCoord.y);
  vec2 p = (px-uC)/uR; p.y = -p.y;
  float r = length(p), edge = 1.2/uR;
  float cover = 1.-smoothstep(1.-edge, 1.+edge, r);
  vec3 L = normalize(uSun);
  vec3 airBlue = mix(vec3(.42,.66,1.), uTint, uTintAmt);
  vec3 col = vec3(0.); float a = 0.;

  if (uSpace > .5) {
    a = 1.;
    col = vec3(.006,.008,.014);
    col += vec3(1.,.95,.88)*(stars(px/uDpr,34.,.72)+.6*stars(px/uDpr+91.,19.,.8))*(1.-cover);
  } else if (uShadow > 0.) {
    float s = smoothstep(1.4,.72,length(p+L.xy*.26));
    a = s*s*uShadow; col = vec3(.24,.16,.09)*a;
  }

  // atmosphere outside the disc
  if (r > 1.-edge) {
    float d = max(r-1.,0.);
    float lit = smoothstep(-.35,.75,dot(p/r,L.xy)+L.z*.35);
    float g = (exp(-d*46.)*.7+exp(-d*15.)*.13+exp(-d*6.)*.05*uFilm)*lit;
    vec3 gc = mix(vec3(1.,.55,.28),airBlue,smoothstep(-.1,.5,dot(p/r,L.xy)+L.z));
    if (uSpace > .5) col += gc*g*1.1; else { col = mix(col, gc, g*.6); a = a+(1.-a)*g*.6; }
  }

  if (cover > 0.) {
    float z = sqrt(max(1.-r*r,0.));
    vec3 V = vec3(p,z);
    if (r > 1.) V = vec3(p/r,0.);
    vec3 N = V*uM, S = L*uM, E = vec3(0.,0.,1.)*uM;   // everything in Earth space
    float u = atan(N.x,N.z)/(2.*PI), v = asin(clamp(N.y,-1.,1.))/PI+.5;
    float u1 = u+.5, u2 = fract(u+1.)+.5;              // pick the copy without the date-line seam
    vec2 uv = vec2(fwidth(u1) <= fwidth(u2)+1e-5 ? u1 : u2, v);

    vec3 east = normalize(vec3(N.z,0.,-N.x)+vec3(1e-5,0.,0.)), north = cross(N,east);
    vec2 t = vec2(1./2048.,1./1024.);
    float h = texture(uRelief,uv).r;
    float hx = texture(uRelief,uv+vec2(t.x,0.)).r-texture(uRelief,uv-vec2(t.x,0.)).r;
    float hy = texture(uRelief,uv+vec2(0.,t.y)).r-texture(uRelief,uv-vec2(0.,t.y)).r;
    vec3 B = normalize(N-(east*hx+north*hy)*2.6);
    float sun = dot(N,S), rough = dot(B,S);

    vec3 land = pow(texture(uDay,uv).rgb,vec3(2.2));
    float water = smoothstep(.0,.06,land.b-land.r*1.05)*(1.-smoothstep(.02,.08,h));
    vec2 drift = vec2(uTime*.0009,0.);
    float cl = smoothstep(.06,.8,texture(uClouds,uv+drift).r);
    vec2 toSun = vec2(dot(S,east),dot(S,north))*.0045;
    float sh = smoothstep(.06,.8,texture(uClouds,uv+drift+toSun).r);

    float day = smoothstep(-.08,.22,sun);
    vec3 warm = mix(vec3(1.,.42,.16),vec3(1.,.97,.92),smoothstep(0.,.38,sun));
    vec3 c = land*2.1*max(rough,0.)*(1.-.6*sh)*warm;
    vec3 Hh = normalize(S+E);
    float nh = max(dot(N,Hh),0.);
    c += water*(pow(nh,180.)*1.5+pow(nh,22.)*.16)*warm*(1.-cl)*day;
    c = mix(c, vec3(1.)*(max(sun,0.)*1.05+.015*day)*warm, cl*.9);
    // the night photo has blue land; its red channel holds just the city lights
    float city = smoothstep(.16,.85,texture(uNight,uv).r);
    c += city*vec3(1.,.62,.28)*2.4*(1.-day)*(1.-cl*.6);
    c += (land*vec3(.05,.07,.12)+cl*vec3(.010,.013,.020)+vec3(.004,.007,.014))*(1.-day);
    // air: haze thickens towards the limb, orange along the terminator
    float f = pow(1.-z,3.2);
    vec3 air = mix(vec3(1.,.42,.18),airBlue,smoothstep(-.02,.32,sun));
    c += air*(f*.85+.018)*smoothstep(-.22,.35,sun);
    c = pow(aces(c),vec3(1./2.2));
    c = grade(c);
    col = mix(col,c,cover); a = mix(a,1.,cover);
  }

  // sun disc with an anamorphic streak; hidden while behind the planet
  if (uPower > 0.) {
    vec2 q = (px-uFlare)/uH;
    float d = length(q), occ = 1.-cover;
    vec3 w = vec3(1.,.86,.66);
    col += w*uPower*occ*(smoothstep(.022,.008,d)*1.6+.0045/(d*d*9.+.006));
    col += w*uPower*(exp(-d*5.5)*.3+exp(-abs(q.y)*150.)*exp(-abs(q.x)*2.6)*.5);
  }
  if (uFilm > 0.) {
    vec2 mid = vec2(uW,uH)*.5, c = px/uDpr;
    float near = uPower*exp(-length((px-uFlare)/uH)*2.2);
    // dust drifting past the lens
    float d1 = dust(c+vec2(uTime*7.,uTime*-3.),150.,.55), d2 = dust(c*.8+vec2(uTime*-4.,uTime*5.)+40.,240.,.5);
    col += vec3(1.,.86,.68)*(d1+d2)*(.05+near*.5)*uFilm;
    // lens reflections on the line from the sun through the centre of the frame
    vec2 axis = mid-uFlare; float vis = uPower*(1.-smoothstep(.9,1.02,length((uFlare-uC)/uR)*-1.+1.9));
    float g1 = length(px-(uFlare+axis*.7))/uH, g2 = length(px-(uFlare+axis*1.45))/uH, g3 = length(px-(uFlare+axis*2.1))/uH;
    col += (vec3(.9,.55,.3)*smoothstep(.035,.02,g1)*.05
          + vec3(smoothstep(.012,.0,abs(g2-.074)),smoothstep(.012,.0,abs(g2-.078)),smoothstep(.012,.0,abs(g2-.082)))*.045
          + vec3(.35,.55,.9)*smoothstep(.055,.04,g3)*.03)*vis*uFilm;
  }
  // dithering stops banding in the dark gradients
  col += (hash(gl_FragCoord.xy+fract(uTime))-.5)/200.*a;
  o = vec4(max(col,0.),a)*uAlpha;
}`;

const files = (big: boolean) => [
  `/earth/day-${big ? 4 : 2}k.webp`, `/earth/night-${big ? 4 : 2}k.webp`, `/earth/clouds-${big ? 4 : 2}k.webp`, '/earth/relief-2k.webp',
];

const cache = new Map<string, Promise<HTMLImageElement>>();
function load(src: string) {
  let p = cache.get(src);
  if (!p) {
    p = new Promise((ok, fail) => {
      const img = new Image();
      img.onload = () => img.decode().then(() => ok(img), () => ok(img));
      img.onerror = () => { cache.delete(src); fail(new Error(`Could not load ${src}`)); };
      img.src = src;
    });
    cache.set(src, p);
  }
  return p;
}

const norm = (lon: number, lat: number) => {
  const cl = Math.cos(lon), sl = Math.sin(lon), ct = Math.cos(lat), st = Math.sin(lat);
  // rows of the Earth-space -> view-space rotation
  return [[cl, 0, -sl], [-st * sl, ct, -st * cl], [ct * sl, st, ct * cl]];
};

/** Projects a [longitude, latitude] unit vector with the same camera as the shader. */
export function toView(v: [number, number, number], lon: number, lat: number): [number, number, number] {
  return norm(lon, lat).map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]) as [number, number, number];
}

/** Returns null when WebGL2 is unavailable. `ready` turns true once there is imagery to draw,
 *  `sharp` once the best imagery is in (with `big`, 2k is shown first and then replaced by 4k). */
export function createEarth(canvas: HTMLCanvasElement, { big = false } = {}) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src); gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  const fs = shader(gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('Earth shader failed:', gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog));
    return null;
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const u = Object.fromEntries(['uDpr', 'uW', 'uFilm', 'uC', 'uR', 'uH', 'uTime', 'uAlpha', 'uTintAmt', 'uShadow', 'uSpace', 'uPower', 'uSun', 'uTint', 'uFlare', 'uM'].map((n) => [n, U(n)]));
  ['uDay', 'uNight', 'uClouds', 'uRelief'].forEach((n, i) => gl.uniform1i(U(n), i));

  const state = { ready: false, sharp: false, dead: false };
  const textures: WebGLTexture[] = [];
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const upload = (imgs: HTMLImageElement[]) => {
    if (state.dead) return;
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    imgs.forEach((img, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.deleteTexture(textures[i] ?? null);
      textures[i] = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, textures[i]);
      const gray = i > 1;
      gl.texImage2D(gl.TEXTURE_2D, 0, gray ? gl.R8 : gl.RGB8, gray ? gl.RED : gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    });
    state.ready = true;
  };
  const fetchSet = (large: boolean) => Promise.all(files(large).map(load)).then(upload);
  fetchSet(false)
    .then(() => (big && quality() > 0 && !state.dead && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096 ? fetchSet(true) : undefined))
    .catch((e) => console.warn(e.message))
    .finally(() => { state.sharp = true; });

  // draws at the full resolution of the screen (1.5x on standard monitors, for finer edges), stepping down only if the device can't keep up
  let last = 0;
  const pixelRatio = () => {
    const now = performance.now(), dt = now - last;
    last = now;
    if (state.sharp) reportFrame(dt);
    const level = quality();
    const area = Math.max(canvas.clientWidth * canvas.clientHeight, 1);
    const native = window.devicePixelRatio || 1, cap = Math.sqrt(5e6 / area);
    const best = Math.min(Math.max(native, 1.5), 3, cap);
    // never softer than the screen itself (2x on phones, where 3x is hard to tell apart);
    // only the lowest level goes down to 1.5x
    return Math.max(best * [0.5, 0.67, 0.82, 1][level], Math.min(native, level ? 2 : 1.5, cap));
  };

  return {
    get ready() { return state.ready; },
    get sharp() { return state.sharp; },
    render(f: EarthFrame) {
      const dpr = pixelRatio();
      const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!state.ready) return;
      const [a, b, c] = norm(f.lon, f.lat);
      gl.uniformMatrix3fv(u.uM, false, [a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2]]);
      gl.uniform1f(u.uDpr, dpr);
      gl.uniform2f(u.uC, f.cx * dpr, f.cy * dpr);
      gl.uniform1f(u.uR, f.r * dpr);
      gl.uniform1f(u.uH, h);
      gl.uniform1f(u.uW, w);
      gl.uniform1f(u.uFilm, f.space && quality() >= 2 ? 1 : 0);
      gl.uniform1f(u.uTime, f.time % 10000);
      gl.uniform1f(u.uAlpha, f.alpha ?? 1);
      gl.uniform3fv(u.uSun, f.sun);
      gl.uniform3fv(u.uTint, f.tint ?? [1, 1, 1]);
      gl.uniform1f(u.uTintAmt, f.tintAmount ?? 0);
      gl.uniform1f(u.uShadow, f.shadow ?? 0);
      gl.uniform1f(u.uSpace, f.space ? 1 : 0);
      gl.uniform2f(u.uFlare, (f.flare?.x ?? 0) * dpr, (f.flare?.y ?? 0) * dpr);
      gl.uniform1f(u.uPower, f.flare?.power ?? 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      state.dead = true;
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteProgram(prog);
    },
  };
}
