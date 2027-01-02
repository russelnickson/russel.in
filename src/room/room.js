import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const { Vector3: V3, Color } = THREE;
const C = { night: "#0f1219", cream: "#ecdcc2", red: "#b9543f", clay: "#9a5142", plum: "#59353a", brass: "#b98a4e", wood: "#6b4430", dark: "#17130f", lamp: "#ffc183", moon: "#7d9fd6" };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---- surfaces: nothing in a handmade set is perfectly smooth
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function grain(size, layers, stretch = 1) {
  const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d"); g.fillStyle = "#808080"; g.fillRect(0, 0, size, size);
  for (const [n, r, a] of layers) for (let i = 0; i < n; i++) { const x = rnd() * size, y = rnd() * size, s = r * (.5 + rnd()); g.fillStyle = `rgba(${rnd() < .5 ? "0,0,0" : "255,255,255"},${a * rnd()})`; for (const [ox, oy] of [[0, 0], [size, 0], [-size, 0], [0, size], [0, -size]]) { g.beginPath(); g.ellipse(x + ox, y + oy, s * stretch, s, stretch > 1 ? 0 : rnd() * 3, 0, 7); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
// A rounded, slightly squared solid. e = 1 is a ball, nearer 0 is a box.
function pebble(a, b, c, e1 = .6, e2 = .6, n = 72) {
  const pos = [], nor = [], uv = [], ix = [], m = Math.round(n * .6), p = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
    const v = -Math.PI / 2 + Math.PI * j / m, u = -Math.PI * 1.5 + 2 * Math.PI * i / n, cv = Math.cos(v), sv = Math.sin(v), cu = Math.cos(u), su = Math.sin(u);
    pos.push(a * p(cv, e1) * p(cu, e2), b * p(sv, e1), c * p(cv, e1) * p(su, e2));
    const q = new V3(p(cv, 2 - e1) * p(cu, 2 - e2) / a, p(sv, 2 - e1) / b, p(cv, 2 - e1) * p(su, 2 - e2) / c).normalize(); nor.push(q.x, q.y, q.z); uv.push(i / n * 2, j / m);
    if (i < n && j < m) { const k = j * (n + 1) + i; ix.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
}

// A studio at night: one person's desk, two screens, a city outside, and the chair left turned. Casper is the only lamp.
// Two things move: Casper, slowly, and one small request travelling through the system drawn on the screen.
function grainy(w, h, base, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.fillStyle = base; g.fillRect(0, 0, w, h); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
const walnut = () => grainy(1024, 256, "#5b3d2b", (g, w, h) => { for (let i = 0; i < 260; i++) { const y = rnd() * h, a = rnd() * 9; g.strokeStyle = `hsla(${18 + rnd() * 8},34%,${rnd() < .6 ? 12 : 38}%,${.05 + rnd() * .16})`; g.lineWidth = .5 + rnd() * 1.8; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + a, w * .7, y - a, w, y); g.stroke(); } });
const boards = () => grainy(1024, 1024, "#3a3330", (g, w, h) => { for (let p = 0; p < 8; p++) { g.fillStyle = `hsl(22 ${10 + rnd() * 5}% ${15 + rnd() * 5}%)`; g.fillRect(p * 128, 0, 128, h); for (let i = 0; i < 50; i++) { g.strokeStyle = `rgba(${rnd() < .6 ? "0,0,0" : "190,160,140"},${.03 + rnd() * .07})`; g.lineWidth = .6 + rnd(); const x = p * 128 + rnd() * 128; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6, h * .3, x - 6, h * .7, x, h); g.stroke(); } g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(p * 128, 0, 2, h); } });
const plaster = () => grainy(512, 512, "#54565c", (g, w, h) => { for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() < .5 ? "20,22,28" : "190,192,200"},${rnd() * .022})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 8 + rnd() * 60, 5 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); } });
// the city, already out of focus
const city = () => grainy(1024, 1024, "#0a1122", (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, "#0a1226"); l.addColorStop(.55, "#1b2b4d"); l.addColorStop(.75, "#2b3a5c"); l.addColorStop(1, "#0b101d"); g.fillStyle = l; g.fillRect(0, 0, w, h); for (const [n, lo, c] of [[9, .46, "#16213a"], [11, .56, "#0e1629"]]) for (let i = 0; i < n; i++) { const x = (i - .3) / n * w, bw = w / n * (.7 + rnd() * .5), y = h * (lo + rnd() * .2), q = g.createLinearGradient(x, 0, x + bw, 0); g.fillStyle = c; g.filter = "blur(5px)"; g.fillRect(x, y, bw, h); } g.filter = "blur(2.5px)"; for (let i = 0; i < 150; i++) { const y = h * (.6 + rnd() * .38), r = 4 + rnd() * 9; g.fillStyle = ["rgba(255,196,128,", "rgba(255,226,190,", "rgba(150,190,255,", "rgba(255,140,96,"][Math.floor(rnd() * 4)] + (.07 + rnd() * .34) + ")"; g.beginPath(); g.arc(rnd() * w, y, r, 0, 7); g.fill(); } });

// What is on the screens: a system, drawn plainly. Boxes, the lines between them, and nothing that pretends to be real data.
const NODES = { user: [90, 250], edge: [300, 250], app: [540, 250], model: [800, 120], rules: [800, 250], store: [800, 380], seen: [1060, 250] }, WAY = [["user", "edge"], ["edge", "app"], ["app", "model"], ["app", "rules"], ["app", "store"], ["model", "seen"], ["rules", "seen"], ["store", "seen"]];
const diagram = () => grainy(1200, 500, "#0c1420", (g) => { g.lineWidth = 2.5; const B = 44; for (const [a, b] of WAY) { const [x, y] = NODES[a], [u, v] = NODES[b], m = (x + u) / 2; g.strokeStyle = "rgba(150,180,215,.42)"; g.beginPath(); g.moveTo(x + 60, y); g.lineTo(m, y); g.lineTo(m, v); g.lineTo(u - 60, v); g.stroke(); } for (const k in NODES) { const [x, y] = NODES[k]; g.fillStyle = k === "app" ? "#f0735a" : "#16243a"; g.strokeStyle = k === "app" ? "#f0735a" : "rgba(170,196,228,.7)"; g.fillRect(x - 60, y - B / 1.4, 120, B * 1.43); g.strokeRect(x - 60, y - B / 1.4, 120, B * 1.43); g.fillStyle = k === "app" ? "#2a100a" : "rgba(200,216,238,.75)"; g.fillRect(x - 36, y - 7, 72, 5); g.fillRect(x - 36, y + 6, 44, 5); } });
const code = () => grainy(360, 620, "#0c1119", (g) => { let ind = 0; for (let y = 34; y < 590; y += 19) { if (rnd() < .14) { ind = 0; continue; } ind = clamp(ind + Math.floor(rnd() * 3) - 1, 0, 4); let x = 30 + ind * 20; for (let k = 0, n = 1 + Math.floor(rnd() * 4); k < n && x < 310; k++) { const w = 18 + rnd() * 62; g.fillStyle = ["rgba(150,180,215,.55)", "rgba(240,150,120,.6)", "rgba(245,206,160,.5)", "rgba(130,150,180,.36)"][Math.floor(rnd() * 4)]; g.fillRect(x, y, Math.min(w, 320 - x), 6); x += w + 9; } } });

export function room(canvas, { still = false, small = false, centre = false } = {}) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  gl.setClearColor("#07090e"); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.22; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(27, 1, .1, 40); scene.fog = new THREE.Fog("#07090e", 6.5, 13);
  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .7, ...o });
  const grp = (to, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); to.add(g); return g; };
  // everything that stands still is joined into one shape per material, which keeps the room light to draw
  const bins = new Map(), put = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, parent) => { const g = (geo.index ? geo.toNonIndexed() : geo.clone()), M = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(1, 1, 1)); if (parent) M.premultiply(parent); g.applyMatrix4(M); for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k); g.morphAttributes = {}; if (!bins.has(m)) bins.set(m, []); bins.get(m).push(g); };
  const box = (w, h, d, r = .008) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), rod = (r, h, n = 20) => new THREE.CylinderGeometry(r, r, h, n);

  { const e = new THREE.Scene(); e.background = new Color("#0a0c11"); const q = (c, k, x, y, z, w, h) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: 2 })); o.position.set(x, y, z); o.lookAt(0, 0, 0); e.add(o); }; q("#7fa0dc", 3.2, 6, 2, -3, 4, 6); q("#ffb27a", 1.1, 0, 3, 6, 5, 3); const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(e, .04).texture; scene.environmentIntensity = .46; pm.dispose(); }
  const black = mat("#17181c", { roughness: .45, metalness: .5 }), soft = mat("#25272d", { roughness: .92 }), desk = mat("#ffffff", { map: walnut(), roughness: .55 }), slat = mat("#4a3528", { roughness: .8 }), paper = mat("#d9d0c2", { roughness: .9 }), alu = mat("#8d9097", { metalness: .8, roughness: .4 }), red = mat("#a8442f", { roughness: .7 }), blue = mat("#34465c", { roughness: .8 }), green = mat("#3f5a44", { roughness: .6, side: 2 }), pot = mat("#6d6a68", { roughness: .9 });

  // ---- the shell
  const pl = plaster(); pl.repeat.set(3, 1.2); const fl = boards(); fl.repeat.set(3.4, 2);
  const plane = (w, h, m, x, y, z, rx = 0, ry = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.receiveShadow = true; scene.add(o); return o; };
  plane(12, 8, mat("#ffffff", { map: fl, roughness: .5 }), 0, 0, 2.4, -Math.PI / 2); plane(8.15, 3.6, mat("#ffffff", { map: pl, roughness: .96 }), -3.06, 1.8, -.95);
  // the window runs from floor to ceiling on the right
  const view = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.9), new THREE.MeshBasicMaterial({ map: city(), fog: false })); view.position.set(2.75, 1.6, -2.2); scene.add(view);
  for (const x of [1.02, 2.1, 3.2]) put(box(.05, 3.6, .09), black, x, 1.8, -.95); put(box(3, .07, .12), black, 2.5, .035, -.95); put(box(3, .03, .06), black, 2.5, 2.3, -.95);
  // timber slats behind the desk, and one long shelf
  for (let i = 0; i < 20; i++) put(box(.042, 3.5, .035, .006), slat, -1.02 + i * .1, 1.75, -.925);

  // ---- the desk
  put(box(2.0, .035, .78, .01), desk, 0, .735, -.45); for (const s of [-1, 1]) { put(box(.05, .71, .05), black, s * .9, .36, -.45); put(box(.06, .025, .66), black, s * .9, .0125, -.45); put(box(.06, .03, .6), black, s * .9, .7, -.45); } put(box(1.75, .05, .03), black, 0, .68, -.6);
  const screen = (w, h, x, y, z, ry, tex, k) => { const P = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new V3(1, 1, 1)); put(box(w + .022, h + .022, .022, .008), black, 0, 0, 0, 0, 0, 0, P); put(box(w * .4, h * .4, .04, .015), black, 0, 0, -.025, 0, 0, 0, P); put(rod(.018, y - .76), black, 0, -(y - .76) / 2, -.06, 0, 0, 0, P); put(box(.26, .012, .18, .005), black, 0, -(y - .758), -.05, 0, 0, 0, P); const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); o.material.color.setScalar(k); o.position.set(0, 0, .0125).applyMatrix4(P); o.rotation.y = ry; scene.add(o); return o; };
  const main = screen(.98, .41, .02, 1.1, -.62, 0, diagram(), .8); screen(.3, .52, -.74, 1.14, -.55, .42, code(), .72);
  const dot = new THREE.Mesh(new THREE.CircleGeometry(.0072, 20), new THREE.MeshBasicMaterial({ color: "#ffd9ae", transparent: true, toneMapped: false })); main.add(dot); dot.position.z = .002;
  // keyboard, mouse, notebook, a closed laptop, a mug
  put(box(.36, .018, .125, .006), soft, .02, .763, -.24); { const k = box(.0185, .009, .0185, .003); for (let r = 0; r < 5; r++) for (let i = 0; i < 15; i++) if (!(r === 4 && i > 3 && i < 9)) put(k, r === 0 && i === 0 ? red : soft, -.143 + i * .0233, .776, -.287 + r * .0233); put(box(.11, .009, .0185, .003), soft, .0, .776, -.194); }
  put(pebble(.03, .018, .05, .8, .9, 24), black, .3, .765, -.22); put(box(.3, .016, .21, .006), alu, .7, .762, -.42, 0, -.25); put(box(.15, .014, .21, .004), red, -.36, .76, -.24, 0, .22); put(box(.14, .004, .2, .002), paper, -.36, .7685, -.24, 0, .22); put(rod(.004, .14, 10), black, -.33, .776, -.23, Math.PI / 2, 0, .5);
  put(new THREE.LatheGeometry([[0, 0], [.036, 0], [.04, .004], [.041, .09], [.039, .092], [.036, .088], [.036, .01], [0, .008]].map(([x, y]) => new THREE.Vector2(x, y)), 36), paper, .52, .753, -.24); put(new THREE.TorusGeometry(.021, .005, 10, 24, Math.PI), paper, .56, .8, -.24, 0, 0, -Math.PI / 2);
  // under the desk: a small server, two lights
  put(box(.2, .42, .4, .012), black, .68, .24, -.45); for (let i = 0; i < 6; i++) put(box(.15, .006, .004, .002), soft, .68, .3 + i * .022, -.249); const pin = new THREE.Mesh(new THREE.CircleGeometry(.005, 12), new THREE.MeshBasicMaterial({ color: "#9fc4ff", toneMapped: false })); pin.position.set(.62, .1, -.249); scene.add(pin);
  // the chair, left turned towards the window
  { const C = new THREE.Matrix4().compose(new V3(-.2, 0, .4), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 2.45, 0)), new V3(1, 1, 1)), p = (g, m, ...a) => { while (a.length < 6) a.push(0); put(g, m, ...a, C); };
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; p(box(.3, .022, .035, .01), black, Math.cos(a) * .16, .075, Math.sin(a) * .16, 0, -a, 0); p(new THREE.SphereGeometry(.028, 16, 12), black, Math.cos(a) * .3, .03, Math.sin(a) * .3); } p(rod(.026, .34), alu, 0, .25, 0); p(box(.2, .03, .2, .01), black, 0, .42, 0);
    p(pebble(.245, .042, .24, .5, .55, 40), soft, 0, .475, 0); p(box(.05, .34, .018, .008), black, 0, .6, -.262, -.1);
    { const b = new THREE.PlaneGeometry(.46, .5, 18, 14), v = b.attributes.position; for (let i = 0; i < v.count; i++) { const x = v.getX(i), y = v.getY(i); v.setXYZ(i, x * (1 - .18 * ((y + .25) / .5) ** 2), y, x * x * 1.1 - .03 * Math.sin((y + .25) * 5)); } b.computeVertexNormals(); const mesh = mat("#2a2d34", { roughness: .95, side: 2 }); p(b, mesh, 0, .84, -.25, -.1); const o = [...Array(41)].map((_, i) => { const a = i / 40 * Math.PI * 2, x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .35 * .232, y = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .35 * .25, q = x * (1 - .18 * ((y + .25) / .5) ** 2); return new V3(q, y, x * x * 1.1 - .03 * Math.sin((y + .25) * 5)); }); p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(o, true), 90, .011, 10, true), black, 0, .84, -.25, -.1); }
    for (const s of [-1, 1]) { p(box(.022, .2, .035, .008), black, s * .275, .56, -.02); p(box(.055, .022, .23, .01), black, s * .275, .67, .01); p(box(.12, .022, .04, .008), black, s * .22, .46, -.02); } }
  // a tall plant by the window
  put(new THREE.LatheGeometry([[0, 0], [.13, 0], [.16, .3], [.15, .3], [.14, .27], [0, .27]].map(([x, y]) => new THREE.Vector2(x, y)), 40), pot, 1.26, 0, -.42); { const leaf = new THREE.PlaneGeometry(.13, .27, 6, 10), p = leaf.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / .135, w = Math.sqrt(Math.max(0, 1 - y * y)) * (1 - .25 * y), x = p.getX(i) * w; p.setXYZ(i, x, p.getY(i) + .135, -Math.abs(x) * -.35 - (y + 1) ** 2 * .018); } leaf.computeVertexNormals(); for (const [dx, dz, h] of [[0, 0, 1.25], [.05, .03, .95], [-.05, .02, .8]]) { put(rod(.008, h, 8), slat, 1.26 + dx, .27 + h / 2, -.42 + dz, dz, 0, -dx * .6); for (let i = 0; i < h * 9; i++) { const y = .27 + h * (.25 + .75 * i / (h * 9)), a = i * 2.4 + dx * 40; put(leaf, green, 1.26 + dx, y, -.42 + dz, .55 + rnd() * .45, a, 0); } } }
  for (const [m, list] of bins) { const o = new THREE.Mesh(mergeGeometries(list), m); o.castShadow = o.receiveShadow = true; scene.add(o); }

  // ---- light: the city through the window (its shadows never change), the screens, and Casper
  const night = new THREE.DirectionalLight("#86a4dc", 2.6); night.position.set(4.6, 2.9, -2.6); night.target.position.set(-.3, .2, .8); night.castShadow = true; Object.assign(night.shadow.camera, { left: -3.2, right: 3.2, top: 3, bottom: -3, near: .5, far: 12 }); night.shadow.mapSize.set(2048, 2048); night.shadow.bias = -.0008; night.shadow.normalBias = .02; night.shadow.radius = 6; night.shadow.autoUpdate = false; night.shadow.needsUpdate = true; scene.add(night, night.target);
  const glow = new THREE.PointLight("#8db2ea", .34, 2.4, 1.8); glow.position.set(0, 1.12, -.36); scene.add(glow);
  const lamp = new THREE.PointLight("#ffbe82", 0, 9, 1.75); lamp.castShadow = true; lamp.shadow.mapSize.set(small ? 512 : 1024, small ? 512 : 1024); lamp.shadow.bias = -.004; lamp.shadow.normalBias = .03; lamp.shadow.radius = 4; lamp.shadow.camera.near = .08; lamp.shadow.camera.far = 9; scene.add(lamp);

  // ---- Casper
  const G = grp(scene), gb = grp(G), SC = .56; gb.scale.setScalar(SC); const N = 56, M = 26, gg = new THREE.BufferGeometry(), gp = new Float32Array(N * (M + 1) * 3), base = []; { const ix = []; for (let j = 0; j <= M; j++) for (let i = 0; i < N; i++) { const t = j / M, a = i / N * Math.PI * 2, r = t < .42 ? Math.sin(t / .42 * Math.PI / 2) ** .92 * .36 : .36 + Math.sin((t - .42) * 2.2) * .035, y = t < .42 ? .34 + Math.cos(t / .42 * Math.PI / 2) * .36 : .34 - (t - .42) / .58 * .72; base.push([r, a, y, t]); if (j < M) { const k = j * N + i, l = j * N + (i + 1) % N; ix.push(k, l, k + N, l, l + N, k + N); } } gg.setAttribute("position", new THREE.BufferAttribute(gp, 3)); gg.setAttribute("t", new THREE.Float32BufferAttribute(base.map((b) => b[3]), 1)); gg.setIndex(ix); }
  const gm = new THREE.ShaderMaterial({ transparent: true, uniforms: { k: { value: 1 } }, vertexShader: "attribute float t;varying float vt;varying vec3 n,v;void main(){vt=t;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}", fragmentShader: "precision highp float;uniform float k;varying float vt;varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));vec3 m=normalize(n);float up=m.y*.5+.5;float s=clamp(smoothstep(.05,1.,f)*.62+smoothstep(.35,1.,vt)*.5+(1.-up)*.34-.1,0.,1.);vec3 c=mix(vec3(1.,.95,.84),vec3(1.,.68,.36),s);c=mix(c,vec3(.93,.42,.2),smoothstep(.75,1.5,s+f*.6)*.6);c+=vec3(.1)*pow(max(0.,dot(m,normalize(vec3(-.4,.8,.5)))),14.);c*=mix(.45,1.,k);gl_FragColor=vec4(c,1.-smoothstep(.72,1.02,vt)*.72);\n#include <colorspace_fragment>\n}" });
  const ghost = new THREE.Mesh(gg, gm); gb.add(ghost); const flat = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true }); const face = grp(gb, 0, .33, .362), ink = flat("#2a1613"); const ge = [-1, 1].map((s) => { const o = new THREE.Mesh(new THREE.SphereGeometry(.043, 24, 16), ink); o.position.set(s * .105, .02, -.008); o.scale.set(.92, 1.12, .4); face.add(o); const gl2 = new THREE.Mesh(new THREE.CircleGeometry(.012, 16), flat("#fff6e6")); gl2.position.set(.013, .016, .046); o.add(gl2); const b = new THREE.Mesh(new THREE.CircleGeometry(.036, 20), flat("#ff9f73")); b.material.opacity = .55; b.position.set(s * .18, -.07, -.03); b.rotation.y = s * .5; face.add(b); return o; });
  { const a = []; for (let i = 0; i <= 10; i++) { const u = i / 10 * 2 - 1; a.push(new V3(u * .042, -.06 + u * u * .024, .005)); } face.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(a), 16, .0085, 8), ink)); }
  const garms = [-1, 1].map((s) => { const g = new THREE.CapsuleGeometry(.062, .13, 8, 20), n = g.attributes.position.count; g.setAttribute("t", new THREE.Float32BufferAttribute(new Float32Array(n).fill(.3), 1)); const o = new THREE.Mesh(g, gm); o.position.set(s * .37, .02, .1); gb.add(o); return o; });
  { const lit = (c, e) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .5, clearcoat: .4, emissive: e, emissiveIntensity: .35 }), q = lit("#a5493c", "#7a2f20"), w = lit("#6a342f", "#3c1a16"), a = []; for (let i = 0; i <= 30; i++) { const u = Math.PI * i / 30; a.push(new V3(Math.cos(u) * .385, .36 + Math.sin(u) * .375, 0)); } gb.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(a), 50, .024, 10), q)); for (const s of [-1, 1]) { const o = new THREE.Mesh(pebble(.055, .115, .115, .7, .9, 28), q), c = new THREE.Mesh(pebble(.05, .09, .09, .6, .9, 28), w); o.position.set(s * .375, .33, 0); c.position.set(s * .425, .33, 0); gb.add(o, c); } }
  const halo = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"), q = g.createRadialGradient(128, 128, 0, 128, 128, 128); for (const [s, a] of [[0, .62], [.12, .4], [.28, .19], [.5, .07], [.75, .018], [1, 0]]) q.addColorStop(s, `rgba(255,178,104,${a})`); g.fillStyle = q; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false })); aura.scale.setScalar(1.9); aura.position.set(0, .1, -.1); G.add(aura);
  const glad = [-1, 1].map((s) => { const a = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; a.push(new V3(u * .05, .03 - u * u * .05, 0)); } const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(a), 20, .0105, 8), ink); o.position.set(s * .105, .01, .004); face.add(o); return o; });
  gg.boundingSphere = new THREE.Sphere(new V3(0, .1, 0), 1.1); // his sheet changes shape every frame, so his outline is given, not measured
  // one fixed drawing order for everything see-through, so nothing can swap places and flicker
  aura.renderOrder = 1; ghost.renderOrder = 4; garms.forEach((o) => (o.renderOrder = 5)); face.traverse((o) => (o.renderOrder = 6));

  // ---- framing: beside the words on a wide screen, above them on a narrow one
  const Z = .5, ray = new THREE.Raycaster(), sheet = new THREE.Plane(new V3(0, 0, 1), -Z), hit = new V3();
  const toWorld = (x, y) => { ray.setFromCamera({ x: x * 2 - 1, y: 1 - y * 2 }, cam); return ray.ray.intersectPlane(sheet, hit) ? hit : null; };
  let W = 0, H = 0, wide = true, lo = -1, hi = 1, top = 2, dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.75);
  function size(force) {
    const r = canvas.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height); if (!force && Math.abs(w - W) < 1 && Math.abs(h - H) < 1) return; W = w; H = h; wide = W > 820;
    gl.setPixelRatio(dpr); gl.setSize(W, H, false); cam.aspect = W / H; cam.position.set(.3, 1.42, wide ? 5.1 : clamp(4.3 / (W / H), 4.5, 6)); cam.lookAt(.08, wide ? 1.08 : 1.12, -.3); if (wide && !centre) cam.setViewOffset(W, H, -W * .215, 0, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const a = toWorld(1, .5)?.x ?? 1.4, l = toWorld(0, .5)?.x ?? -1.4, t = toWorld(.5, 70 / H)?.y ?? 2; hi = Math.max(.4, Math.min(1.35, a - .3)); lo = Math.max(-1.1, l + .3); top = Math.min(1.95, t - .47); draw();
  }
  // he stays clear of the chair and the desk: higher in the middle, lower at the sides
  const low = (x) => mix(1.27, .95, sm(.85, 1.15, Math.abs(x)));
  const aim = (x, y) => { x = clamp(x, lo, hi); S.goal.set(x, clamp(y, Math.min(low(x), top), top), Z); };

  // ---- life. Slow springs for anything with weight, easing for everything else.
  const S = { t: 5.2, goal: new V3(), pos: new V3(), vel: new V3(), tail: new V3(), tv: new V3(), by: -99, yaw: 0, pitch: 0, roll: 0, lid: 1, glad: 0, joy: 0, until: 12.2, look: 0, blink: 9, nextBlink: 8.7, dash: -1, want: null }, led = () => S.t - S.by < 6;
  const HOME = [.78, 1.5], SPOTS = [HOME, [1.15, 1.25], [.35, 1.68], [-.5, 1.62], [.9, 1.75], [-.2, 1.5]];
  // Once, when he's first seen: a quick dash across the room and back, so people notice he can move. A cursor or a touch meanwhile is where he goes next.
  const DASH = [.62, 1.55];
  function dash(h) {
    const was = S.dash; S.dash += h;
    if (was === 0) { aim(-1.1, 1.72); S.joy = 1; } else if (was < DASH[0] && S.dash >= DASH[0]) aim(...HOME);
    if (S.dash >= DASH[1]) { S.dash = -1; S.until = S.t + 2.5; if (S.want) point(...S.want); }
  }
  function point(x, y) { if (S.dash >= 0) { S.want = [x, y]; return; } const p = toWorld(x, y); if (!p) return; S.by = S.t; if (Math.hypot(p.x - S.pos.x, p.y - .16 - S.pos.y) > .2) aim(p.x, p.y - .16); }
  const over = (x, y) => { ray.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), cam); return ray.intersectObjects([ghost, ...garms], false).length > 0; }, smile = () => { S.joy = 1; };
  const ease = (k, v, rate, h) => (S[k] += (v - S[k]) * (1 - Math.exp(-rate * h))), F = new V3(), spring = (p, v, to, k, c, h) => { F.copy(to).sub(p).multiplyScalar(k).addScaledVector(v, -c); v.addScaledVector(F, h); p.addScaledVector(v, h); };
  let turn = 0;
  function tick(h) {
    S.t += h; if (S.dash >= 0) dash(h); else if (!led() && S.t > S.until) { aim(...SPOTS[++turn % SPOTS.length]); S.until = S.t + 7 + Math.random() * 4; }
    const quick = S.dash >= 0; spring(S.pos, S.vel, S.goal, quick ? 34 : led() ? 9 : 1.6, quick ? 9.5 : led() ? 6 : 2.5, h); spring(S.tail, S.tv, S.pos, 45, 11, h);
    ease("yaw", clamp(-S.pos.x * .22 + S.vel.x * .45, -.6, .6), 3, h); ease("pitch", clamp(-S.vel.y * .14, -.2, .2), 3, h); ease("roll", clamp(-S.vel.x * .16, -.22, .22), 4, h);
    S.joy = Math.max(0, S.joy - h / 1.8); ease("glad", S.joy > .1 ? 1 : 0, 10, h); if (S.t > S.nextBlink) { S.blink = 0; S.nextBlink = S.t + 3 + Math.random() * 4; } S.blink += h / .24; ease("lid", S.blink < 1 ? 1 - Math.sin(S.blink * Math.PI) ** .7 * .94 : 1, 60, h);
  }
  const path = (u) => { const br = Math.floor(S.t / 9) % 3, n = [["user", "edge"], ["edge", "app"], ["app", ["model", "rules", "store"][br]], [["model", "rules", "store"][br], "seen"]], i = Math.min(3, Math.floor(u * 4)), q = u * 4 - i, [a, b] = n[i].map((k) => NODES[k]), x0 = a[0] + 60, x1 = b[0] - 60, m = (a[0] + b[0]) / 2, L = [m - x0, Math.abs(b[1] - a[1]), x1 - m], s = q * (L[0] + L[1] + L[2]); return s < L[0] ? [x0 + s, a[1]] : s < L[0] + L[1] ? [m, a[1] + Math.sign(b[1] - a[1]) * (s - L[0])] : [m + s - L[0] - L[1], b[1]]; };
  function pose() {
    const t = S.t, fl = Math.sin(t * 1.15) * .022 + Math.sin(t * .73 + 1) * .012;
    G.position.set(S.pos.x, S.pos.y + fl + Math.sin(S.joy * Math.PI) * .03, S.pos.z); gb.rotation.set(S.pitch, S.yaw, S.roll + Math.sin(t * .8) * .018);
    const dx = clamp(S.tail.x - S.pos.x, -.25, .25) / SC, dy = clamp(S.tail.y - S.pos.y, -.15, .15) / SC;
    for (let i = 0; i < base.length; i++) { const [r, q, y, v] = base[i], h = sm(.38, 1, v), rr = r + h * .016 * Math.sin(q * 5 + t * 1.5), g = h * h; gp[i * 3] = Math.cos(q) * rr + dx * g; gp[i * 3 + 1] = y + g * (.045 * Math.cos(q * 5) + .012 * Math.sin(t * 1.9 + q * 2) + dy * .6); gp[i * 3 + 2] = Math.sin(q) * rr; } gg.attributes.position.needsUpdate = true; gg.computeVertexNormals();
    garms.forEach((o, i) => { const s = i ? 1 : -1; o.rotation.set(-.35, 0, s * (.85 + Math.sin(t * 1.15 + .8 + i * .4) * .07 + S.glad * .4)); });
    for (const e of ge) e.scale.set(.92, 1.12 * Math.max(.001, S.lid * (1 - S.glad)), .4); glad.forEach((o) => { const k = Math.max(.001, S.glad); o.scale.set(1, k, k); });
    const power = (1 + Math.sin(t * 1.7) * .01) * (1 + Math.sin(S.joy * Math.PI) * .12); lamp.position.set(G.position.x, G.position.y + .12, G.position.z + .1); lamp.intensity = 7.5 * power; aura.material.opacity = power * .5; gm.uniforms.k.value = .3 + .7 * Math.min(1.1, power);
    const u = (t % 9) / 7; dot.visible = u < 1; if (u < 1) { const [x, y] = path(u); dot.position.set((x / 1200 - .5) * .98, (.5 - y / 500) * .41, .002); dot.material.opacity = Math.sin(u * Math.PI) ** .4; }
  }
  let rest = 0; const H1 = 1 / 120, step = (dt) => { rest += dt; while (rest >= H1) { tick(H1); rest -= H1; } pose(); }; function draw() { gl.render(scene, cam); }
  let on = false, raf = 0, before = 0, age = 0;
  const loop = (now) => { raf = on ? requestAnimationFrame(loop) : 0; const dt = clamp((now - before) / 1000, 0, .05); before = now; age += dt; step(dt * sm(0, .35, age)); draw(); }; // he sets off gently from the pose in the still picture
  // Before the room is shown: draw a few frames out of sight and time them, so the sharpness is settled once and never changes in view.
  const px = new Uint8Array(4), timed = () => new Promise((done) => requestAnimationFrame(() => { const t = performance.now(), c = gl.getContext(); draw(); c.readPixels(0, 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, px); done(performance.now() - t); }));
  // The first two carry the setting up, so they don't count. One very slow frame after that is answer enough.
  const warm = async () => { await timed(); await timed(); const ms = []; while (ms.length < 5) { ms.push(await timed()); if (ms.at(-1) > 60) break; } if (ms.sort((a, b) => a - b)[ms.length >> 1] > 20 && dpr > 1.25) { dpr = 1.25; size(true); } };
  // He starts in the very pose the still picture has him in, so nothing jumps when the live room takes over.
  size(true); aim(...HOME); S.pos.copy(S.goal); S.tail.copy(S.pos); S.yaw = -S.pos.x * .22; pose(); draw();
  return { point, over, smile, size, aim, S, step, draw, warm, play(v) { if (still) return; on = v; if (on && !raf) { before = performance.now(); raf = requestAnimationFrame(loop); } }, greet() { S.dash = 0; }, leave() { S.want = null; S.by = -99; S.until = S.t + 1.5; } };
}
