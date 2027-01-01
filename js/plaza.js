// Units are meters. Every piece carries aB = (delay, drop height, tumble, seed) and the vertex shader moves it.
import * as THREE from './vendor/three.min.js';

const { PI, sin, cos, min, max, abs, floor } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const ramp = (v, a, b) => clamp((v - a) / (b - a));
const smooth = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

let seed = 20261203;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rr = (a, b) => a + (b - a) * rnd();
const pick = a => a[floor(rnd() * a.length)];

const R = {
  tan: 2.86,
  tanEdge: 3.08,
  band: 3.42,
  red: 7.12,
  redEdge: 7.44,
  wallIn: 7.48,
  wallOut: 7.98,
  curbIn: 9.9,
  curbOut: 10.2
};
const TOP = 0.07;

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.7;a*=.5;}return s;}
`;

const FLY_HEAD = `
attribute vec4 aB; uniform float uP,uOut,uSpan,uGrow; varying vec3 vFin; varying vec3 vLoc; varying float vSeed;
mat3 rotAx(vec3 a,float g){float s=sin(g),c=cos(g),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}
`;
const FLY_CALC = `
float bT=clamp((uP*(1.+uSpan)-aB.x)/uSpan,0.,1.);
float bE=1.-pow(1.-bT,3.);
float bBack=1.+2.4*pow(bT-1.,3.)+1.4*pow(bT-1.,2.);
float bS=mix(smoothstep(0.,.1,bT),bT<=0.?0.:max(bBack,0.),uGrow)*(1.-smoothstep(0.,1.,uOut*1.4-aB.w*.4));
vec3 bAx=normalize(vec3(sin(aB.w*61.),.35,cos(aB.w*47.)));
mat3 bM=rotAx(bAx,aB.z*(1.-bE));
vec3 bO=vec3(cos(aB.w*6.283)*aB.y*.22,aB.y,sin(aB.w*6.283)*aB.y*.22)*(1.-bE);
`;
const PLACE =
  'vec4 bW=instanceMatrix*vec4(transformed*bS,1.);vec3 bC=instanceMatrix[3].xyz;bW.xyz=bC+bM*(bW.xyz-bC)+bO;';

function flying(mat, u, frag = '') {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\n' + FLY_HEAD)
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n' + FLY_CALC)
      .replace(
        '#include <defaultnormal_vertex>',
        'mat3 bI=mat3(instanceMatrix);vec3 transformedNormal=objectNormal/vec3(dot(bI[0],bI[0]),dot(bI[1],bI[1]),dot(bI[2],bI[2]));transformedNormal=normalMatrix*(bM*(bI*transformedNormal));'
      )
      .replace(
        '#include <project_vertex>',
        PLACE +
          'vec4 mvPosition=viewMatrix*bW;gl_Position=projectionMatrix*mvPosition;vFin=(instanceMatrix*vec4(position,1.)).xyz;vLoc=position;vSeed=aB.w;'
      )
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition=bW;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vFin;varying vec3 vLoc;varying float vSeed;uniform vec2 uClip;' +
          NOISE
      )
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + frag);
  };
  mat.customProgramCacheKey = () => 'fly' + frag;
  return mat;
}
function flyingDepth(u) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\n' + FLY_HEAD)
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n' + FLY_CALC)
      .replace(
        '#include <project_vertex>',
        PLACE + 'vec4 mvPosition=viewMatrix*bW;gl_Position=projectionMatrix*mvPosition;'
      );
  };
  m.customProgramCacheKey = () => 'flydepth';
  return m;
}

const M4 = new THREE.Matrix4(),
  Q = new THREE.Quaternion(),
  E = new THREE.Euler(),
  V = new THREE.Vector3(),
  S = new THREE.Vector3(),
  C = new THREE.Color();

function kit(scene, geo, items, matOpts = {}, o = {}) {
  const u = {
    uP: { value: 0 },
    uOut: { value: 0 },
    uSpan: { value: o.span ?? 0.35 },
    uGrow: { value: o.grow ? 1 : 0 },
    uClip: { value: new THREE.Vector2(...(o.clip || [0, 1e5])) }
  };
  const g = geo.clone();
  const aB = new Float32Array(items.length * 4);
  const mesh = new THREE.InstancedMesh(
    g,
    flying(new THREE.MeshStandardMaterial({ roughness: 0.9, ...matOpts }), u, o.frag),
    items.length
  );
  items.forEach((it, i) => {
    E.set(it.rx || 0, it.ry || 0, it.rz || 0, 'YXZ');
    Q.setFromEuler(E);
    M4.compose(V.set(it.x, it.y, it.z), Q, S.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1));
    mesh.setMatrixAt(i, M4);
    mesh.setColorAt(i, C.set(it.c ?? '#ffffff'));
    aB.set([clamp(it.d ?? rnd()), it.h ?? 0, it.t ?? 0, rnd()], i * 4);
  });
  g.setAttribute('aB', new THREE.InstancedBufferAttribute(aB, 4));
  mesh.frustumCulled = false;
  mesh.castShadow = o.cast ?? true;
  mesh.receiveShadow = true;
  if (mesh.castShadow) mesh.customDepthMaterial = flyingDepth(u);
  scene.add(mesh);
  const set = (p, out = 0) => {
    u.uP.value = p;
    u.uOut.value = out;
    mesh.visible = p > 0 && out < 1;
  };
  set(0);
  return { set };
}

const shade = (hex, amt) => {
  C.set(hex);
  const k = 1 + amt;
  return '#' + C.clone().multiplyScalar(k).getHexString();
};

function rock(k, rough = 0.06) {
  const g = new THREE.BoxGeometry(1, 1, 1, 5, 4, 4),
    p = g.attributes.position;
  const hash = (x, y, z) => {
    const s = sin(x * 127.1 + y * 311.7 + z * 74.7 + k * 19.19) * 43758.5453;
    return s - floor(s);
  };
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const key = [x, y, z].map(v => Math.round(v * 20));
    const e = [x, y, z].filter(v => abs(v) > 0.49).length;
    const n = (hash(...key) - 0.35) * rough,
      pull = e > 1 ? 1 - 0.035 * e : 1 + n;
    p.setXYZ(
      i,
      x * pull + (hash(key[1], key[2], key[0]) - 0.5) * 0.02,
      y * pull + (hash(key[2], key[0], key[1]) - 0.5) * 0.02,
      z * pull + (hash(key[0], key[2], key[1]) - 0.5) * 0.02
    );
  }
  const f = g.toNonIndexed();
  f.computeVertexNormals();
  return f;
}

function herringbone(r0, r1, W, palette, y) {
  const out = [],
    n = Math.ceil(r1 / W) + 3,
    a = PI / 4,
    ca = cos(a),
    sa = sin(a);
  for (let i = -n; i <= n; i++)
    for (let j = -n; j <= n; j++) {
      const s = (((i - j) % 4) + 4) % 4;
      if (s !== 0 && s !== 3) continue;
      const vert = s === 3;
      const u = (i + (vert ? 0.5 : 1)) * W,
        v = (j + (vert ? 1 : 0.5)) * W;
      const x = u * ca - v * sa,
        z = u * sa + v * ca,
        r = Math.hypot(x, z);
      if (r > r1 + W || r < r0 - W) continue;
      out.push({
        x,
        y: y + rr(-0.004, 0.004),
        z,
        ry: -a + (vert ? PI / 2 : 0),
        rx: rr(-0.008, 0.008),
        c: shade(pick(palette), rr(-0.1, 0.1)),
        d: clamp(((r - r0) / (r1 - r0)) * 0.82 + rr(0, 0.18)),
        h: rr(2.2, 5.5),
        t: rr(-4, 4)
      });
    }
  return out;
}
function soldiers(r, w, palette, y) {
  const n = floor((2 * PI * r) / w),
    out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * PI;
    out.push({
      x: cos(a) * r,
      y,
      z: sin(a) * r,
      ry: -a,
      c: shade(pick(palette), rr(-0.1, 0.1)),
      d: clamp((i / n) * 0.85 + rr(0, 0.15)),
      h: rr(1.5, 3.5),
      t: rr(-3, 3)
    });
  }
  return out;
}

function sweep(scene, r0, r1, h, a0, a1, mat) {
  const n = Math.ceil(abs(a1 - a0) * 26),
    pos = [],
    idx = [];
  const prof = [
    [r0, 0],
    [r0, h - 0.015],
    [r0 + 0.015, h],
    [r1 - 0.015, h],
    [r1, h - 0.015],
    [r1, 0]
  ];
  for (let i = 0; i <= n; i++) {
    const a = mix(a0, a1, i / n);
    for (const [r, yy] of prof) pos.push(cos(a) * r, yy, sin(a) * r);
  }
  const k = prof.length;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < k - 1; j++) {
      const a = i * k + j,
        b = a + k;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  const gg = g.toNonIndexed();
  gg.computeVertexNormals();
  const m = new THREE.Mesh(gg, mat);
  m.receiveShadow = m.castShadow = true;
  scene.add(m);
  const per = (k - 1) * 6;
  return p => {
    gg.setDrawRange(0, floor(n * p) * per);
    m.visible = p > 0;
  };
}

function concrete(color) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.92, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW0;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvW0=(modelMatrix*vec4(position,1.)).xyz;'
      );
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW0;' + NOISE)
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.rgb*=.84+.22*fbm(vW0.xz*3.)+.08*vn(vW0.xz*42.);float jt=atan(vW0.z,vW0.x)*11.459;diffuseColor.rgb*=1.-.35*smoothstep(.03,.0,abs(fract(jt)-.5)*.6);'
      );
  };
  return m;
}

function buildGround(scene) {
  const snap = v => (abs(v) < 1e-4 ? 0 : v);
  const rs = [];
  let r = 0;
  while (r < 12.5) {
    rs.push(r);
    r += 0.125;
  }
  while (r < 120) {
    rs.push(r);
    r *= 1.12;
  }
  const A = 176,
    pos = [],
    idx = [];
  for (const q of rs)
    for (let i = 0; i < A; i++) {
      const a = (i / A) * 2 * PI;
      pos.push(snap(cos(a) * q), 0, snap(sin(a) * q));
    }
  for (let j = 0; j < rs.length - 1; j++)
    for (let i = 0; i < A; i++) {
      const n = (i + 1) % A,
        a = j * A + i,
        a2 = j * A + n,
        b = a + A,
        b2 = a2 + A;
      idx.push(a, a2, b, b, a2, b2);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.setAttribute(
    'normal',
    new THREE.Float32BufferAttribute(
      new Float32Array(pos.length).map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3
    )
  );
  const u = {};
  for (const k of ['Grade', 'Trench', 'Layout', 'Base', 'Trail', 'Mulch', 'Sod', 'Draw'])
    u['u' + k] = { value: 0 };
  const m = new THREE.MeshStandardMaterial({ roughness: 1 });
  const HEIGHT =
    NOISE +
    `
  uniform float uGrade,uTrench,uBase,uTrail,uSod,uMulch;
  float trailX(float z){return z>0.? sin((z-7.)*.055)*max(z-9.,0.)*.42 : sin((z+7.)*.05)*max(-z-9.,0.)*.38;}
  float H(vec2 p){
    float r=length(p);
    float far=smoothstep(12.,40.,r);
    float rough=(fbm(p*.55)-.47)*.85+(vn(p*2.6)-.5)*.14+(vn(p*7.)-.5)*.05;
    float inner=mix(rough*.55,rough*.05,uGrade);
    float sodded=smoothstep(uSod*46.-6.,uSod*46.-9.,r)*step(10.05,r);
    float outer=mix(rough*mix(1.,.45,uGrade),(fbm(p*.12)-.45)*.5*smoothstep(11.,20.,r)+.03,sodded);
    float h=mix(inner,outer,smoothstep(9.,11.5,r));
    float tr=(1.-smoothstep(.26,.4,abs(r-7.73)))*step(1.45,abs(p.x));
    float ct=(1.-smoothstep(.0,.12,max(abs(p.x)-1.9,abs(p.y)-.55)));
    h-=max(tr,ct)*.34*uTrench*(1.-uBase);
    float berm=(1.-smoothstep(.0,.42,abs(r-8.45)))*(.16+.16*vn(p*3.1));
    h+=berm*uTrench*(1.-uBase);
    h=mix(h,0.,uBase*(1.-smoothstep(9.7,10.,r)));
    float t=abs(p.x-trailX(p.y));
    float on=(1.-smoothstep(1.45,1.95,t))*step(7.,abs(p.y))*(1.-smoothstep(15.,22.,abs(p.y)));
    h=mix(h,.035,on*max(uGrade*.8,uTrail));
    h+=uMulch*.05*(1.-smoothstep(.0,.9,abs(r-8.95)))*step(1.5,t);
    return h+far*(fbm(p*.045+3.)-.42)*1.3;
  }`;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vP;varying float vH;' + HEIGHT)
      .replace(
        '#include <beginnormal_vertex>',
        'float e_=.07;float h0=H(position.xz);vec3 objectNormal=normalize(vec3(h0-H(position.xz+vec2(e_,0.)),e_,h0-H(position.xz+vec2(0.,e_))));'
      )
      .replace(
        '#include <begin_vertex>',
        'vec3 transformed=vec3(position.x,h0,position.z);vP=position.xz;vH=h0;'
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
      varying vec2 vP;varying float vH;uniform float uGrade,uTrench,uLayout,uBase,uTrail,uMulch,uSod,uDraw;` +
          NOISE +
          `
      float trailX(float z){return z>0.? sin((z-7.)*.055)*max(z-9.,0.)*.42 : sin((z+7.)*.05)*max(-z-9.,0.)*.38;}
      float ln(float d,float w){return 1.-smoothstep(w,w+fwidth(d)*1.4,abs(d));}`
      )
      .replace(
        '#include <color_fragment>',
        `
      vec2 p=vP;float r=length(p),n=fbm(p*1.3),f=vn(p*18.),ff=vn(p*47.);
      vec3 clay=mix(vec3(.21,.052,.021),vec3(.36,.105,.043),n*1.25);
      clay=mix(clay,vec3(.42,.185,.092),smoothstep(.5,.8,fbm(p*.42+9.))*.7);
      clay*=.74+.34*f+.2*ff;
      vec2 kq=mat2(-.42,.9,-.9,-.42)*(p-vec2(4.6,-9.9));kq=vec2(-kq.x,kq.y);float kd=abs(kq.y);
      float trk=(1.-smoothstep(.2,.26,abs(kd-.78)))*step(-3.5,kq.x)*uGrade*(1.-smoothstep(12.,17.,kq.x));
      clay*=1.-trk*(.18+.24*step(.5,fract(kq.x*5.)));
      clay*=mix(1.,.6,smoothstep(-.04,-.3,vH)*uTrench);
      vec3 col=clay;
      float br=uBase*11.2+ (fbm(p*1.7)-.5)*1.3*step(.001,uBase)-.6;
      vec3 stone=vec3(.27,.258,.232)*(.62+.42*f+.38*ff);
      float bm=smoothstep(br+.12,br-.12,r)*step(r,9.95)*step(.001,uBase);
      col=mix(col,stone,bm);
      float t=abs(p.x-trailX(p.y)),az=abs(p.y);
      float inT=step(t,1.45)*step(7.2,az);
      float tg=inT*smoothstep(uTrail*60.+6.4,uTrail*60.+6.,az)*step(.001,uTrail);
      vec3 asph=vec3(.034,.033,.033)*(.7+.5*f+.75*ff)+vec3(.05,.018,.008)*smoothstep(.55,.75,n)*.5;
      float ma=(atan(p.x,p.y)+3.14159)/6.28318;
      float mm=step(7.7,r)*step(r,10.05)*step(1.45,t)*step(ma,uMulch*1.02)*step(.001,uMulch);
      col=mix(col,vec3(.022,.016,.012)*(.45+1.1*f+.9*ff),mm);
      float sr=uSod*110.*uSod+10.05;float roll=vn(vec2(floor(p.x/.62)*3.7,1.))*5.*step(.001,1.-uSod);
      float sm=step(10.05,r)*step(r,sr-roll*uSod*2.)*step(1.45,t)*step(.001,uSod);
      vec3 gr=mix(vec3(.135,.125,.036),vec3(.235,.19,.075),fbm(p*.9+4.));gr=mix(gr,vec3(.095,.115,.03),smoothstep(.45,.7,fbm(p*.33))*.75);
      gr*=.66+.38*f+.42*ff;
      gr*=1.-.22*(1.-smoothstep(.0,.05,abs(fract(p.x/.62+.02*n)-.5)*.62))*(1.-smoothstep(14.,30.,r));
      col=mix(col,gr,sm);
      col=mix(col,asph,tg);
      float w=.035;float L=max(max(ln(r-3.24,w),ln(r-7.44,w)),ln(r-10.05,w));
      vec2 q=abs(p)-vec2(1.8,.42);float bx=max(q.x,q.y);L=max(L,ln(bx,w));
      L=max(L,ln(t-1.45,w)*step(7.44,az)*(1.-smoothstep(16.,24.,az)));
      L=max(L,max(ln(p.x,.02)*step(az,10.),ln(p.y,.02)*step(abs(p.x),10.))*step(.5,fract((abs(p.x)+az)*1.6))*.8);
      L*=smoothstep(.2,.42,n+f*.25+.1)*uLayout*(1.-bm);
      float turn=fract(atan(p.y,p.x)/6.28318+.12);L*=1.-smoothstep(uDraw-.05,uDraw,turn);
      col=mix(col,vec3(1.,.54,.0),L*.94);
      diffuseColor.rgb=col;`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `
      { vec2 pp=vP; float bh=(vn(pp*19.)*.5+vn(pp*43.)*.3)*.03;
        vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
        vec3 gd=sign(det)*(dFdx(bh)*r1+dFdy(bh)*r2);float fade=1.-smoothstep(18.,46.,length(vViewPosition));
        normal=normalize(abs(det)*normal-gd*fade*(1.1-.7*uSod)); }`
      );
  };
  const mesh = new THREE.Mesh(g, m);
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  scene.add(mesh);
  return u;
}

function buildSky(scene) {
  const u = { d: { value: 0 }, sun: { value: new THREE.Vector3(1, 0.22, 0).normalize() } };
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    uniforms: u,
    vertexShader:
      'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      `varying vec3 v;uniform float d;uniform vec3 sun;` +
      NOISE +
      `
      void main(){vec3 n=normalize(v);float y=max(n.y,0.);
      vec2 cu=n.xz/(n.y+.18);float cl=fbm(cu*vec2(.9,2.4)+3.)*.6+fbm(cu*vec2(2.2,6.))*.4;cl=smoothstep(.36,.78,cl)*smoothstep(.0,.16,n.y);
      vec3 day=mix(vec3(.925,.93,.925),vec3(.70,.755,.79),pow(y,.6));day=mix(day,vec3(.965),cl*.7);
      float g=max(dot(n,sun),0.);
      vec3 dk=mix(vec3(.50,.47,.43),vec3(.17,.185,.21),pow(y,.45));
      dk+=vec3(.62,.40,.13)*pow(g,7.)*.75+vec3(.9,.72,.38)*pow(g,60.)*.55+vec3(1.,.95,.8)*smoothstep(.9988,.9995,g);
      dk+=cl*(vec3(.13,.12,.11)+vec3(.5,.36,.16)*pow(g,5.));
      gl_FragColor=vec4(mix(day,dk,d),1.);}`
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(150, 40, 24), m);
  mesh.frustumCulled = false;
  scene.add(mesh);
  return u;
}

function cyl(r0, r1, h, x, y, z, seg = 10) {
  const g = new THREE.CylinderGeometry(r1, r0, h, seg);
  g.translate(x, y + h / 2, z);
  return g;
}
function box(w, h, d, x, y, z, rad = 0.02) {
  const g = new THREE.RoundedBoxGeometry(w, h, d, 2, min(rad, w / 2.01, h / 2.01, d / 2.01));
  g.translate(x, y, z);
  return g;
}
const merge = gs =>
  THREE.mergeGeometries(
    gs.map(g => {
      const q = g.index ? g.toNonIndexed() : g;
      q.deleteAttribute('uv');
      return q;
    })
  );

function crossedCards(k) {
  const pos = [],
    uv = [],
    nor = [];
  for (const [ax, az] of [
    [0.25, 0],
    [0, 0.25]
  ])
    for (const [a, b] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 0],
      [1, 1],
      [-1, 1]
    ]) {
      pos.push(a * ax, b, a * az);
      uv.push((k + ((a + 1) / 2) * 0.98 + 0.01) / 4, b);
      nor.push(0, 1, 0);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}

function branchTree() {
  const parts = [];
  const go = (p, dir, len, rad, lvl) => {
    const q = p.clone().addScaledVector(dir, len);
    const g = new THREE.CylinderGeometry(rad * 0.62, rad, len, lvl > 2 ? 3 : 5, 1, true);
    g.translate(0, len / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir));
    g.translate(p.x, p.y, p.z);
    parts.push(g);
    if (lvl >= 4) return;
    const n = lvl === 0 ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const a = ((i + rnd() * 0.7) / n) * 2 * PI,
        tilt = lvl === 0 ? rr(0.22, 0.4) : rr(0.15, 0.5);
      const d = dir
        .clone()
        .multiplyScalar(cos(tilt))
        .add(new THREE.Vector3(cos(a), 0.25, sin(a)).multiplyScalar(sin(tilt)))
        .normalize();
      go(p.clone().lerp(q, i === 0 ? 1 : rr(0.62, 1)), d, len * rr(0.55, 0.74), rad * 0.52, lvl + 1);
    }
  };
  go(new THREE.Vector3(), new THREE.Vector3(0, 1, 0), 1.5, 0.055, 0);
  return merge(parts);
}

function excavator() {
  const Y = new THREE.MeshStandardMaterial({ color: '#ffc400', roughness: 0.5 }),
    K = new THREE.MeshStandardMaterial({ color: '#232323', roughness: 0.75 }),
    Gs = new THREE.MeshStandardMaterial({ color: '#59636a', roughness: 0.15, metalness: 0.4 }),
    T = new THREE.MeshStandardMaterial({ color: '#8a8a8a', roughness: 0.5, metalness: 0.5 });
  const add = (p, g, m) => {
    const q = new THREE.Mesh(g, m);
    q.castShadow = q.receiveShadow = true;
    p.add(q);
    return q;
  };
  const root = new THREE.Group(),
    house = new THREE.Group(),
    boom = new THREE.Group(),
    stick = new THREE.Group(),
    bucket = new THREE.Group();
  for (const z of [-0.78, 0.78]) {
    add(root, box(2.7, 0.56, 0.44, 0, 0.34, z, 0.27), K);
    for (let i = 0; i < 13; i++)
      for (const y of [0.055, 0.625]) add(root, box(0.1, 0.05, 0.5, -1.08 + i * 0.18, y, z, 0.01), K);
    for (let i = 0; i < 5; i++) {
      const w = add(root, new THREE.CylinderGeometry(0.16, 0.16, 0.48, 12).rotateX(PI / 2), T);
      w.position.set(-0.95 + i * 0.475, 0.3, z);
    }
  }
  add(root, box(1.5, 0.2, 1.2, 0, 0.5, 0), K);
  house.position.y = 0.72;
  root.add(house);
  add(house, box(2.35, 0.5, 1.66, -0.22, 0.3, 0, 0.08), Y);
  add(house, box(0.62, 0.72, 1.68, -1.16, 0.5, 0, 0.14), K);
  add(house, box(1.0, 0.42, 0.8, -0.42, 0.74, -0.4, 0.08), Y);
  add(house, box(0.98, 1.18, 0.78, 0.3, 1.05, 0.42, 0.07), K);
  add(house, box(0.8, 0.82, 0.8, 0.33, 1.2, 0.42, 0.03), Gs);
  add(house, box(1.04, 0.08, 0.84, 0.3, 1.68, 0.42, 0.03), Y);
  const limb = (len, w0, w1, wz) => {
    const s = new THREE.Shape(
      [
        [0, -w0 / 2],
        [len, -w1 / 2],
        [len, w1 / 2],
        [len * 0.5, w0 * 0.95],
        [0, w0 / 2]
      ].map(a => new THREE.Vector2(...a))
    );
    const g = new THREE.ExtrudeGeometry(s, {
      depth: wz,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      bevelSegments: 1
    });
    g.translate(0, 0, -wz / 2);
    return g;
  };
  boom.position.set(0.72, 0.42, -0.12);
  house.add(boom);
  add(boom, limb(2.55, 0.34, 0.24, 0.26), Y);
  const ram = add(boom, new THREE.CylinderGeometry(0.05, 0.05, 1.3, 10).rotateZ(PI / 2), T);
  ram.position.set(1.05, -0.2, 0);
  ram.rotation.z = 0.12;
  stick.position.set(2.5, 0, 0);
  boom.add(stick);
  add(stick, limb(1.55, 0.26, 0.16, 0.2), Y);
  bucket.position.set(1.52, 0, 0);
  stick.add(bucket);
  const bs = new THREE.Shape();
  bs.moveTo(-0.12, 0.12);
  bs.lineTo(0.2, 0.16);
  bs.quadraticCurveTo(0.62, 0.02, 0.5, -0.44);
  bs.lineTo(0.1, -0.5);
  bs.lineTo(-0.02, -0.1);
  bs.closePath();
  const bg = new THREE.ExtrudeGeometry(bs, { depth: 0.72, bevelEnabled: false });
  bg.translate(0, 0, -0.36);
  add(bucket, bg, K);
  for (let i = 0; i < 5; i++) {
    const t = add(bucket, new THREE.ConeGeometry(0.045, 0.17, 4), T);
    t.position.set(0.1, -0.56, -0.3 + i * 0.15);
    t.rotation.z = PI;
  }
  return { root, house, boom, stick, bucket };
}

export function createPlaza(canvas, { mobile = false, calm = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#ecedec', 26, 92);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 320);

  const hemi = new THREE.HemisphereLight('#e8eef2', '#8a6a55', 1.6);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff3df', 3.2);
  sun.castShadow = true;
  const sz = mobile ? 1024 : 2048;
  sun.shadow.mapSize.set(sz, sz);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 80 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  const sky = buildSky(scene),
    ground = buildGround(scene);
  const conc = concrete('#a09b91');

  const W = mobile ? 0.15 : 0.125,
    H = 0.08,
    gap = 0.012;
  const paver = new THREE.RoundedBoxGeometry(W * 2 - gap, H, W - gap, 1, 0.012);
  const EDGE =
    'vec2 bq=abs(vLoc.xz);float bed=.86+.14*smoothstep(0.,.02,min(' +
    (W - gap / 2).toFixed(4) +
    '-bq.x,' +
    ((W - gap) / 2).toFixed(4) +
    '-bq.y));diffuseColor.rgb*=bed*(.8+.3*vn(vFin.xz*9.+vSeed*30.)+.14*vn(vFin.xz*70.));float cr=length(vFin.xz);if(cr<uClip.x||cr>uClip.y)discard;';
  const RED = ['#a8452f', '#b04c33', '#9c3d2a', '#b85a3e', '#a34a35', '#93402f'],
    TAN = ['#c9a468', '#d2ae72', '#bf985a', '#d8b87f', '#c6a067'];
  const pv = { roughness: 0.86 };
  const tan = kit(scene, paver, herringbone(0, R.tan, W, TAN, H / 2 - 0.01), pv, {
    frag: EDGE,
    clip: [0, R.tan],
    span: 0.4
  });
  const red = kit(scene, paver, herringbone(R.band, R.red, W, RED, H / 2 - 0.01), pv, {
    frag: EDGE,
    clip: [R.band, R.red],
    span: 0.22
  });
  const sGeo = new THREE.RoundedBoxGeometry(0.21, H, 0.1, 1, 0.01);
  const sFrag = 'diffuseColor.rgb*=.8+.3*vn(vFin.xz*9.+vSeed*30.)+.14*vn(vFin.xz*70.);';
  const tanEdge = kit(scene, sGeo, soldiers((R.tan + R.tanEdge) / 2, 0.112, TAN, H / 2 - 0.008), pv, {
    frag: sFrag,
    span: 0.3
  });
  const sGeo2 = new THREE.RoundedBoxGeometry(0.31, H, 0.125, 1, 0.01);
  const redEdge = kit(scene, sGeo2, soldiers((R.red + R.redEdge) / 2, 0.137, RED, H / 2 - 0.008), pv, {
    frag: sFrag,
    span: 0.3
  });
  const band = sweep(scene, R.tanEdge, R.band, TOP + 0.002, -PI / 2, PI * 1.5, conc);
  const ca = Math.asin(1.5 / R.curbOut);
  const curb1 = sweep(scene, R.curbIn, R.curbOut, 0.14, PI / 2 + ca, PI * 1.5 - ca, conc),
    curb2 = sweep(scene, R.curbIn, R.curbOut, 0.14, PI / 2 - ca, -PI / 2 + ca, conc);

  const rocks = [rock(1), rock(2), rock(3)];
  const GRAY = ['#8f908e', '#9c9d9a', '#818283', '#a7a6a1', '#77797b', '#95938c'],
    WARM = [
      '#b3a78f',
      '#c2a67c',
      '#a59c8c',
      '#9f9d98',
      '#c9b592',
      '#8f8a82',
      '#b7946a',
      '#a9a8a3',
      '#d0c3a8'
    ];
  const stoneFrag =
    'diffuseColor.rgb*=.72+.42*fbm(vFin.xz*7.+vFin.y*9.+vSeed*20.)+.2*vn((vFin.xy+vFin.zz)*46.);';
  const split = (items, o) => {
    const parts = [[], [], []];
    items.forEach((it, i) => parts[i % 3].push(it));
    const ks = parts.map((p, i) =>
      kit(scene, rocks[i], p, { flatShading: true, roughness: 0.96 }, { frag: stoneFrag, ...o })
    );
    return { set: (...a) => ks.forEach(k => k.set(...a)) };
  };
  const deg = PI / 180,
    segs = [];
  const seat = [],
    caps = [];
  for (const side of [0, 1])
    for (let s = 0; s < 7; s++) {
      const a0 = (side ? 180 : 0) + 90 + 11.2 + s * 22.65,
        a1 = a0 + 21.3;
      segs.push([a0 * deg, a1 * deg]);
    }
  const rm = (R.wallIn + R.wallOut) / 2;
  segs.forEach(([a0, a1], si) => {
    for (let c = 0; c < 2; c++) {
      let a = a0;
      const hC = 0.205;
      while (a < a1 - 0.004) {
        let da = rr(0.045, 0.085);
        if (a + da > a1 - 0.03) da = a1 - a;
        const m = a + da / 2,
          len = da * rm;
        seat.push({
          x: cos(m) * rm,
          y: 0.1 + c * hC,
          z: sin(m) * rm,
          ry: -m,
          sx: 0.46 + rr(-0.02, 0.03),
          sy: hC - 0.012,
          sz: len - 0.012,
          c: shade(pick(GRAY), rr(-0.12, 0.1)),
          d: clamp((si / 14) * 0.6 + c * 0.22 + rr(0, 0.14)),
          h: rr(2, 4),
          t: 0
        });
        a += da;
      }
    }
    const n = 4;
    for (let i = 0; i < n; i++) {
      const da = (a1 - a0) / n,
        m = a0 + da * (i + 0.5);
      caps.push({
        x: cos(m) * rm,
        y: 0.455,
        z: sin(m) * rm,
        ry: -m,
        sx: 0.56,
        sy: 0.11,
        sz: da * (rm + 0.2) - 0.012,
        c: shade(pick(['#a3a29d', '#989895', '#adaba4']), rr(-0.05, 0.05)),
        d: clamp((si / 14) * 0.8 + rr(0, 0.2)),
        h: rr(1.5, 3),
        t: 0
      });
    }
  });
  const seatK = split(seat, { span: 0.28 }),
    capK = split(caps, { span: 0.3 });

  const hw = { x: 1.72, z: 0.36, h: 1.0 },
    cmu = [];
  for (let c = 0; c < 5; c++)
    for (let i = -4; i <= 4; i++)
      for (const z of [-0.18, 0.18]) {
        const x = i * 0.4 + (c % 2 ? 0.2 : 0);
        if (abs(x) > 1.5) continue;
        cmu.push({
          x,
          y: 0.1 + c * 0.2,
          z,
          sx: 0.385,
          sy: 0.188,
          sz: 0.3,
          c: shade('#8f8e8a', rr(-0.08, 0.08)),
          d: clamp((c / 5) * 0.8 + rr(0, 0.2)),
          h: 2.4,
          t: 0.4
        });
      }
  const cmuK = kit(
    scene,
    new THREE.RoundedBoxGeometry(1, 1, 1, 1, 0.02),
    cmu,
    {},
    { frag: sFrag, span: 0.35 }
  );
  const face = [],
    pack = (nx, ny, put) => {
      const g = Array.from({ length: ny }, () => Array(nx).fill(0));
      for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++) {
          if (g[y][x]) continue;
          let [w, h] = pick([
            [3, 2],
            [2, 2],
            [2, 1],
            [3, 1],
            [2, 3],
            [4, 2],
            [1, 1],
            [1, 2],
            [3, 3]
          ]);
          const free = (w, h) => {
            for (let j = 0; j < h; j++)
              for (let i = 0; i < w; i++) if (y + j >= ny || x + i >= nx || g[y + j][x + i]) return false;
            return true;
          };
          while (!free(w, h)) {
            if (w >= h && w > 1) w--;
            else if (h > 1) h--;
            else break;
          }
          for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g[y + j][x + i] = 1;
          put(x + w / 2, y + h / 2, w, h);
        }
    };
  const u0 = 0.118,
    uy = hw.h / 9;
  for (const s of [-1, 1]) {
    pack(29, 9, (cx, cy, w, h) =>
      face.push({
        x: (cx - 14.5) * u0,
        y: cy * uy,
        z: s * (hw.z + 0.02),
        sx: w * u0 - 0.012,
        sy: h * uy - 0.012,
        sz: 0.14 + rr(0, 0.03),
        c: shade(pick(WARM), rr(-0.14, 0.1)),
        d: clamp((cy / 9) * 0.7 + rr(0, 0.3)),
        h: rr(0.6, 1.6),
        t: 0
      })
    );
    pack(6, 9, (cx, cy, w, h) =>
      face.push({
        x: s * (hw.x + 0.02),
        y: cy * uy,
        z: (cx - 3) * 0.13,
        sx: 0.14 + rr(0, 0.03),
        sy: h * uy - 0.012,
        sz: w * 0.13 - 0.012,
        c: shade(pick(WARM), rr(-0.14, 0.1)),
        d: clamp((cy / 9) * 0.7 + rr(0, 0.3)),
        h: rr(0.6, 1.6),
        t: 0
      })
    );
  }
  const faceK = split(face, { span: 0.35 });
  const topK = split(
    [-1.35, -0.45, 0.45, 1.35].map((x, i) => ({
      x,
      y: hw.h + 0.05,
      z: 0,
      sx: 0.89,
      sy: 0.12,
      sz: 0.98,
      c: shade('#96948d', rr(-0.06, 0.06)),
      d: i * 0.2,
      h: 2.2
    })),
    { span: 0.5 }
  );

  const wood = 'diffuseColor.rgb*=.78+.4*vn(vec2(vLoc.y*3.,vLoc.x*40.+vLoc.z*40.)+vSeed*9.);';
  const stakes = [];
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * 2 * PI + 0.03,
      q = i % 2 ? 7.44 : 10.05;
    if (abs(cos(a) * q) < 1.7) continue;
    stakes.push(
      {
        x: cos(a) * q,
        y: 0.32,
        z: sin(a) * q,
        ry: rnd() * 3,
        rx: rr(-0.06, 0.06),
        sx: 0.045,
        sy: 0.8,
        sz: 0.045,
        c: '#c9a06a',
        d: i / 42
      },
      {
        x: cos(a) * q,
        y: 0.7,
        z: sin(a) * q,
        ry: rnd(),
        sx: 0.06,
        sy: 0.13,
        sz: 0.06,
        c: '#ffc400',
        d: i / 42
      }
    );
  }
  const stakeK = kit(scene, new THREE.BoxGeometry(1, 1, 1), stakes, {}, { frag: wood });
  const pileG = (() => {
    const g = new THREE.SphereGeometry(1, 40, 16, 0, 2 * PI, 0, PI / 2),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        y = p.getY(i),
        r = Math.hypot(x, z);
      p.setY(i, max(0, 1 - r) * (1 - 0.15 * r) + sin(x * 9 + z * 4) * 0.02 * y);
    }
    g.computeVertexNormals();
    return g;
  })();
  const pileFrag = 'diffuseColor.rgb*=.55+.5*vn(vFin.xz*16.)+.45*vn(vFin.xz*38.+vFin.y*30.);';
  const pileK = kit(
    scene,
    pileG,
    [
      { x: 13.4, y: -0.05, z: -7.5, sx: 3, sy: 1.7, sz: 2.7, c: '#8f4524', d: 0 },
      { x: -12.8, y: -0.05, z: -8.5, sx: 2.5, sy: 1.5, sz: 2.3, c: '#a5a199', d: 0 },
      { x: -14.6, y: -0.05, z: -6.2, sx: 1.7, sy: 1, sz: 1.8, c: '#a5a199', d: 0 }
    ],
    {},
    { frag: pileFrag }
  );
  const pal = [],
    stack = [];
  [
    [11.6, 4.4, 0.3],
    [12.6, 6.1, 0.1],
    [-4.6, 11.9, 1.2],
    [-6.5, 11.8, 1.5]
  ].forEach(([x, z, ry], k) => {
    const c = cos(ry),
      s = sin(ry),
      P = (dx, dz) => ({ x: x + dx * c + dz * s, z: z - dx * s + dz * c, ry });
    for (let i = 0; i < 6; i++)
      pal.push({ ...P(-0.5 + i * 0.2, 0), y: 0.2, sx: 0.13, sy: 0.03, sz: 1.05, c: '#b98f5c', d: 0 });
    for (const dz of [-0.45, 0, 0.45])
      pal.push({ ...P(0, dz), y: 0.12, sx: 1.12, sy: 0.12, sz: 0.09, c: '#a57d4e', d: 0 });
    for (let y = 0; y < 6; y++)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 8; j++)
          stack.push({
            ...P(-0.39 + i * 0.26, -0.44 + j * 0.126),
            y: 0.26 + y * 0.084,
            c: shade(pick(k % 2 ? TAN : RED), rr(-0.1, 0.1)),
            d: clamp(y / 8 + rr(0, 0.1)),
            h: 1.2
          });
  });
  const palK = kit(scene, new THREE.BoxGeometry(1, 1, 1), pal, {}, { frag: wood }),
    stackK = kit(scene, new THREE.RoundedBoxGeometry(0.25, 0.08, 0.12, 1, 0.01), stack, {}, { frag: sFrag });

  const off = (r, tries = 40) => {
    for (let i = 0; i < tries; i++) {
      const a = rnd() * 2 * PI;
      if (abs(cos(a) * r) > 2) return a;
    }
    return 0;
  };
  const leafG = (() => {
    const gs = [];
    for (let i = 0; i < 46; i++) {
      const y = rnd(),
        a = rnd() * 2 * PI,
        q = Math.sqrt(1 - y * y * 0.8) * rr(0.55, 1);
      const g = new THREE.IcosahedronGeometry(rr(0.13, 0.24), 0);
      g.scale(1, 0.7, 1);
      g.rotateY(rnd() * 3);
      g.translate(cos(a) * q * 0.8, y * 0.62 + 0.08, sin(a) * q * 0.8);
      gs.push(g);
    }
    return merge(gs);
  })();
  const leafFrag = 'diffuseColor.rgb*=.5+.65*clamp(vLoc.y*1.3,0.,1.)+.35*vn(vFin.xz*26.+vFin.y*20.);';
  const shrubs = [];
  for (let i = 0; i < 74; i++) {
    const r = i % 2 ? 9.35 : 8.65,
      a = ((i + 0.5) / 74) * 2 * PI;
    if (abs(cos(a) * r) < 2.1) continue;
    const s = rr(0.26, 0.38);
    shrubs.push({
      x: cos(a) * r,
      y: 0.04,
      z: sin(a) * r,
      ry: rnd() * 6,
      sx: s,
      sy: s,
      sz: s,
      c: pick(['#5f6a45', '#6c7550', '#566040', '#7b8058']),
      d: clamp((i / 74) * 0.7 + rr(0, 0.3))
    });
  }
  const shrubK = kit(scene, leafG, shrubs, { flatShading: true }, { grow: 1, span: 0.3, frag: leafFrag });
  const tuftG = (() => {
    const gs = [];
    for (let i = 0; i < 26; i++) {
      const g = new THREE.ConeGeometry(0.02, 1, 3);
      g.translate(0, 0.5, 0);
      g.rotateX(rr(0.2, 1));
      g.rotateY((i / 26) * 2 * PI + rnd());
      gs.push(g);
    }
    return merge(gs);
  })();
  const tufts = [];
  for (let i = 0; i < 150; i++) {
    const r = rr(8.3, 9.7),
      a = off(r),
      s = rr(0.2, 0.34);
    tufts.push({
      x: cos(a) * r,
      y: 0.04,
      z: sin(a) * r,
      ry: rnd() * 6,
      sx: s,
      sy: s,
      sz: s,
      c: pick(['#8f9a3e', '#7c8a38', '#a3a551']),
      d: rnd()
    });
  }
  const tuftK = kit(scene, tuftG, tufts, {}, { grow: 1, span: 0.3, frag: leafFrag, cast: false });
  const treeAt = [
    [-16.5, -12],
    [-14.5, -6.2],
    [13.5, 5.2],
    [14.2, -4.6],
    [5.2, -13.6],
    [-6.4, -14.4],
    [7.4, 13.4],
    [19, 1.5],
    [17, 11],
    [-5.5, 16.5]
  ];
  const treeK = [branchTree(), branchTree()].map((g, k) =>
    kit(
      scene,
      g,
      treeAt
        .filter((_, i) => i % 2 === k)
        .map(([x, z]) => {
          const s = rr(1.05, 1.35);
          return { x, y: 0, z, ry: rnd() * 6, sx: s, sy: s, sz: s, c: '#6b5a4c', d: rnd() };
        }),
      {},
      { grow: 1, span: 0.5, frag: '' }
    )
  );
  const bedK = kit(
    scene,
    new THREE.CylinderGeometry(0.75, 0.95, 0.1, 22),
    treeAt.map(([x, z]) => ({ x, y: 0.07, z, c: '#1c1512', d: rnd() })),
    {},
    { grow: 1, span: 0.5, frag: pileFrag }
  );

  const lampAt = [
    [-2.5, 8.85],
    [2.5, -8.85],
    [-8.0, -4.4],
    [8.0, 4.4],
    [8.2, -4.0]
  ];
  const K = '#17181a';
  const postG = merge([
    cyl(0.2, 0.2, 0.1, 0, 0, 0, 16),
    cyl(0.17, 0.11, 0.32, 0, 0.1, 0, 16),
    cyl(0.13, 0.13, 0.05, 0, 0.42, 0, 16),
    cyl(0.065, 0.05, 2.75, 0, 0.45, 0, 12),
    cyl(0.09, 0.09, 0.05, 0, 2.3, 0, 12),
    cyl(0.05, 0.12, 0.14, 0, 3.18, 0, 12),
    cyl(0.13, 0.13, 0.03, 0, 3.32, 0, 4),
    cyl(0.235, 0.03, 0.2, 0, 3.75, 0, 4),
    cyl(0.05, 0.05, 0.06, 0, 3.94, 0, 8),
    cyl(0.03, 0, 0.13, 0, 4, 0, 8),
    ...[0, 1, 2, 3].map(i => {
      const g = cyl(0.012, 0.012, 0.42, 0, 0, 0, 4);
      g.rotateZ(-0.17);
      g.translate(0.13, 3.34, 0);
      g.rotateY((i * PI) / 2);
      return g;
    })
  ]);
  const lampK = kit(
    scene,
    postG,
    lampAt.map(([x, z], i) => ({ x, y: 0.02, z, ry: PI / 4, c: K, d: i / 6, h: 0 })),
    { roughness: 0.55, metalness: 0.3 },
    { grow: 1, span: 0.5, frag: '' }
  );
  const glassM = new THREE.MeshStandardMaterial({
    color: '#dfe3e2',
    emissive: '#ffb000',
    emissiveIntensity: 0,
    roughness: 0.2,
    transparent: true,
    opacity: 0.85
  });
  const glassG = new THREE.CylinderGeometry(0.19, 0.115, 0.4, 4);
  const glasses = [],
    lights = [],
    glows = [];
  const glowT = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d'),
      g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,206,70,1)');
    g.addColorStop(0.18, 'rgba(255,190,20,.55)');
    g.addColorStop(0.5, 'rgba(255,180,40,.12)');
    g.addColorStop(1, 'rgba(255,180,40,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  lampAt.forEach(([x, z], i) => {
    const m = new THREE.Mesh(glassG, glassM);
    m.position.set(x, 3.56, z);
    m.rotation.y = PI / 4;
    scene.add(m);
    glasses.push(m);
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowT,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0,
        fog: false
      })
    );
    s.position.set(x, 3.56, z);
    s.scale.setScalar(2.6);
    scene.add(s);
    glows.push(s);
    if (i < (mobile ? 3 : 5)) {
      const l = new THREE.PointLight('#ffb84a', 0, 13, 1.7);
      l.position.set(x, 3.4, z);
      scene.add(l);
      lights.push(l);
    }
  });

  const atlas = document.createElement('canvas');
  atlas.width = 1024;
  atlas.height = 512;
  const cx = atlas.getContext('2d');
  cx.lineCap = 'round';
  for (let k = 0; k < 4; k++) {
    const X = k * 256 + 128;
    if (k < 2) {
      const base = k ? 210 : 270;
      cx.strokeStyle = '#4b3f34';
      cx.lineWidth = 7;
      cx.beginPath();
      cx.moveTo(X, 512);
      cx.quadraticCurveTo(X + rr(-8, 8), 300, X, 36);
      cx.stroke();
      for (let i = 0; i < 74; i++) {
        const t = rnd(),
          y = mix(26, base, Math.pow(t, 0.85)),
          w = (k ? 86 : 74) * Math.pow(sin(clamp(t * 0.9 + 0.07) * PI), 0.55) * rr(0.25, 1),
          sx = rnd() < 0.5 ? -1 : 1,
          ex = X + sx * w,
          ey = y - rr(-6, 20);
        cx.strokeStyle = '#4b3f34';
        cx.lineWidth = 2;
        cx.beginPath();
        cx.moveTo(X, y + 12);
        cx.lineTo(ex, ey);
        cx.stroke();
        for (let j = 0; j < 44; j++) {
          const a = rnd() * 2 * PI,
            q = rr(4, 22);
          cx.strokeStyle = pick(['#38452f', '#435238', '#2f3b28', '#516044']);
          cx.lineWidth = rr(1.5, 3.6);
          cx.beginPath();
          cx.moveTo(ex + cos(a) * q * 0.3, ey + sin(a) * q * 0.25);
          cx.lineTo(ex + cos(a) * q, ey + sin(a) * q * 0.7);
          cx.stroke();
        }
      }
    } else {
      const br = (x, y, a, l, w, n) => {
        const x2 = x + cos(a) * l,
          y2 = y + sin(a) * l;
        cx.strokeStyle = n > 3 ? '#6a5a4e' : '#54483e';
        cx.lineWidth = max(1.3, w);
        cx.beginPath();
        cx.moveTo(x, y);
        cx.lineTo(x2, y2);
        cx.stroke();
        if (n > 6 || y2 < 14) return;
        const m = n < 1 ? 3 : 2;
        for (let i = 0; i < m; i++)
          br(
            x2,
            y2,
            a + (i - (m - 1) / 2) * rr(0.45, 0.8) + rr(-0.15, 0.15),
            l * rr(0.68, 0.84),
            w * 0.66,
            n + 1
          );
      };
      br(X, 512, -PI / 2 + rr(-0.04, 0.04), 118, 9, 0);
      br(X, 440, -PI / 2 + 0.1, 90, 7, 1);
    }
  }
  const tex = new THREE.CanvasTexture(atlas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const cardM = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.32, side: THREE.DoubleSide });
  const N = mobile ? 520 : 980,
    D3 = new THREE.Object3D();
  for (let k = 0; k < 4; k++) {
    const g = crossedCards(k);
    const im = new THREE.InstancedMesh(g, cardM, floor(N / 4));
    im.frustumCulled = false;
    for (let i = 0; i < im.count; i++) {
      let x, z;
      do {
        const a = rnd() * 2 * PI,
          r = 40 + Math.pow(rnd(), 0.8) * 34;
        x = cos(a) * r;
        z = sin(a) * r;
      } while (abs(x - sin((abs(z) - 7) * 0.055) * max(abs(z) - 9, 0) * 0.4) < 4 && abs(z) > 20);
      const s = rr(5.5, 10.5) * (k > 1 ? 0.8 : 1);
      D3.position.set(x, -0.7, z);
      D3.rotation.y = rnd() * PI;
      D3.scale.set(s * rr(0.95, 1.35), s, s * rr(0.95, 1.35));
      D3.updateMatrix();
      im.setMatrixAt(i, D3.matrix);
      im.setColorAt(i, C.setScalar(rr(0.7, 1.15)));
    }
    scene.add(im);
  }

  const ex = excavator();
  scene.add(ex.root);

  const KEYS = calm
    ? [
        [0, 88, 25, 26, 0.4, 37],
        [0.3, 98, 27, 24.5, 0.3, 37],
        [0.5, 114, 24, 23, 0.3, 37],
        [0.72, 138, 28, 22.5, 0.2, 37],
        [0.82, 160, 21, 20, 0.6, 40],
        [0.9, 180, 7.86, 15.14, 1.075, 51],
        [1, 180, 7.86, 15.14, 1.075, 51]
      ]
    : [
        [0, 48, 24, 26.5, 0.4, 37],
        [0.1, 56, 23, 25, 0.3, 36],
        [0.24, 72, 30, 20.5, 0.2, 36],
        [0.38, 92, 36, 18.5, 0.2, 36],
        [0.5, 112, 15, 13, 0.5, 38],
        [0.6, 124, 27, 13.5, 0.3, 38],
        [0.72, 138, 46, 17.5, 0, 38],
        [0.82, 158, 21, 19, 0.6, 40],
        [0.9, 180, 7.86, 15.14, 1.075, 51],
        [1, 180, 7.86, 15.14, 1.075, 51]
      ];
  const track = p => {
    let i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
    const a = KEYS[max(0, i - 1)],
      b = KEYS[i],
      c = KEYS[i + 1],
      d = KEYS[min(KEYS.length - 1, i + 2)],
      h = c[0] - b[0],
      t = clamp((p - b[0]) / h);
    return [1, 2, 3, 4, 5].map(k => {
      const lim = (m, s0, s1) =>
        s0 * s1 <= 0 ? 0 : abs(m) < 3 * min(abs(s0), abs(s1)) ? m : 3 * Math.sign(s0) * min(abs(s0), abs(s1));
      const s = (c[k] - b[k]) / h,
        sa = b === a ? s : (b[k] - a[k]) / (b[0] - a[0]),
        sd = d === c ? 0 : (d[k] - c[k]) / (d[0] - c[0]);
      const m0 = lim((sa + s) / 2, sa, s),
        m1 = lim((s + sd) / 2, s, sd),
        t2 = t * t,
        t3 = t2 * t;
      return (
        (2 * t3 - 3 * t2 + 1) * b[k] +
        (t3 - 2 * t2 + t) * h * m0 +
        (-2 * t3 + 3 * t2) * c[k] +
        (t3 - t2) * h * m1
      );
    });
  };

  let W0 = 1,
    H0 = 1;
  const dayFog = new THREE.Color('#ecedec'),
    duskFog = new THREE.Color('#6d655a');
  const sunDay = new THREE.Color('#fff1dc'),
    sunDusk = new THREE.Color('#ffb765'),
    hemiDay = new THREE.Color('#e8eef2'),
    hemiDusk = new THREE.Color('#8f9bb0');
  const gDay = new THREE.Color('#8a6a55'),
    gDusk = new THREE.Color('#4a3a2c');

  const kits = [
    stakeK,
    pileK,
    cmuK,
    seatK,
    capK,
    faceK,
    topK,
    palK,
    stackK,
    tan,
    tanEdge,
    red,
    redEdge,
    shrubK,
    tuftK,
    ...treeK,
    bedK,
    lampK
  ];

  return {
    async prepare(w, h) {
      kits.forEach(k => k.set(1));
      [band, curb1, curb2].forEach(f => f(1));
      glasses.concat(glows).forEach(m => {
        m.visible = true;
      });
      camera.position.set(0, 30, 30);
      camera.lookAt(0, 0, 0);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      await renderer.compileAsync(scene, camera);
      renderer.render(scene, camera);
    },
    resize(w, h, dpr) {
      W0 = w;
      H0 = h;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
    },
    extent(p, rect) {
      const [a, e, d0, ty, fov] = track(p),
        asp = rect.w / rect.h,
        d = d0 * max(1, 1.28 / asp),
        ar = a * deg,
        er = e * deg;
      const cam = new THREE.PerspectiveCamera(fov, asp, 0.1, 320);
      cam.position.set(cos(ar) * cos(er) * d, sin(er) * d, sin(ar) * cos(er) * d);
      cam.lookAt(0, ty, 0);
      cam.updateMatrixWorld();
      cam.updateProjectionMatrix();
      const pts = [
        [4.6, 2.9, -9.9],
        [6.4, 2.2, -11.4],
        [2.4, 3, -7.2],
        [-2.6, 0, -15.5],
        [0.9, 0, -15.5]
      ];
      for (let i = 0; i < 48; i++) pts.push([cos((i / 24) * PI) * 10.3, 0, sin((i / 24) * PI) * 10.3]);
      const b = { left: 1e9, right: -1e9, top: 1e9, bottom: -1e9 };
      for (const q of pts) {
        V.set(...q).project(cam);
        const x = rect.x + ((V.x + 1) / 2) * rect.w,
          y = rect.y + ((1 - V.y) / 2) * rect.h;
        b.left = min(b.left, x);
        b.right = max(b.right, x);
        b.top = min(b.top, y);
        b.bottom = max(b.bottom, y);
      }
      return b;
    },
    render(p, rect, orbit = { az: 0, el: 0 }, enter = 1) {
      const seg = (a, b) => ramp(p, a, b);
      ground.uDraw.value = enter * 1.06;
      ground.uLayout.value = 1 - seg(0.27, 0.32);
      ground.uGrade.value = smooth(seg(0.05, 0.22));
      ground.uTrench.value = smooth(seg(0.09, 0.2));
      ground.uBase.value = seg(0.25, 0.37);
      ground.uTrail.value = Math.pow(seg(0.77, 0.845), 1.4);
      ground.uMulch.value = seg(0.77, 0.83);
      ground.uSod.value = seg(0.77, 0.865);
      stakeK.set(enter, seg(0.26, 0.33));
      pileK.set(1, seg(0.69, 0.77));
      band(smooth(seg(0.3, 0.395)));
      curb1(smooth(seg(0.13, 0.235)));
      curb2(smooth(seg(0.145, 0.25)));
      cmuK.set(seg(0.405, 0.47));
      seatK.set(seg(0.405, 0.53));
      capK.set(seg(0.49, 0.57));
      faceK.set(seg(0.45, 0.545));
      topK.set(seg(0.53, 0.578));
      palK.set(seg(0.34, 0.36), seg(0.71, 0.77));
      stackK.set(seg(0.345, 0.4), seg(0.585, 0.75));
      tan.set(seg(0.583, 0.67));
      tanEdge.set(seg(0.62, 0.69));
      red.set(seg(0.635, 0.765));
      redEdge.set(seg(0.7, 0.77));
      shrubK.set(seg(0.78, 0.86));
      tuftK.set(seg(0.79, 0.87));
      treeK.forEach(k => k.set(seg(0.77, 0.86)));
      bedK.set(seg(0.77, 0.845));
      lampK.set(seg(0.775, 0.845));
      const lampUp = clamp(seg(0.775, 0.845) * 1.02);
      glasses.forEach((m, i) => {
        m.visible = lampUp > 0.55 + i * 0.08;
      });

      const dig = seg(0, 0.245),
        go = smooth(seg(0.25, 0.33)),
        cyc = dig * PI * 7;
      ex.root.visible = go < 1;
      ex.root.position.set(mix(4.6, 14.4, go), 0.05, mix(-9.9, -31, go));
      ex.root.rotation.y = -2.0;
      ex.house.rotation.y = mix(sin(cyc * 0.5) * 0.55 - 0.15, 0.1, go);
      ex.boom.rotation.z = mix(0.62 + sin(cyc) * 0.16, 0.85, go);
      ex.stick.rotation.z = mix(-1.75 + cos(cyc) * 0.26, -2.1, go);
      ex.bucket.rotation.z = mix(-0.55 + sin(cyc + 0.8) * 0.5, -1, go);

      const k = smooth(seg(0.8, 0.9)),
        glow = smooth(seg(0.845, 0.9));
      sky.d.value = k;
      scene.fog.color.copy(dayFog).lerp(duskFog, k);
      scene.fog.near = mix(26, 34, k);
      scene.fog.far = mix(92, 190, k);
      const el = mix(48, 13, k) * deg,
        az = mix(-38, 0, k) * deg;
      sun.position.set(cos(az) * cos(el), sin(el), sin(az) * cos(el)).multiplyScalar(36);
      sun.color.copy(sunDay).lerp(sunDusk, k);
      sun.intensity = mix(2.9, 3.0, k);
      hemi.color.copy(hemiDay).lerp(hemiDusk, k);
      hemi.groundColor.copy(gDay).lerp(gDusk, k);
      hemi.intensity = mix(1.45, 1.1, k);
      renderer.toneMappingExposure = mix(1, 0.98, k);
      cardM.color.setScalar(mix(1.25, 0.13, k));
      glassM.emissiveIntensity = glow * 2.2;
      lights.forEach(l => {
        l.intensity = glow * 15;
      });
      glows.forEach(s => {
        s.material.opacity = glow * 0.85;
        s.visible = glow > 0;
      });

      let [a, e, d, ty, fov] = track(p);
      const away = calm ? 0 : 1 - enter;
      const asp = rect.w / rect.h,
        free = 1 - smooth(seg(0.86, 0.93));
      d *= max(1, 1.28 / asp);
      d *= 1 + 0.18 * away;
      a += orbit.az * free - 16 * away;
      e = clamp(e + orbit.el * free, 4, 72);
      const ar = a * deg,
        er = e * deg;
      camera.position.set(cos(ar) * cos(er) * d, sin(er) * d, sin(ar) * cos(er) * d);
      camera.lookAt(0, ty, 0);
      camera.fov = fov;
      camera.aspect = asp;
      camera.setViewOffset(rect.w, rect.h, -rect.x, -rect.y, W0, H0);
      renderer.render(scene, camera);
    }
  };
}
