import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { SceneProps } from '../types';
import SubjectSceneSVG from './SubjectScene';
import { makeChinese, makeEnglish, makeCivics } from './three/humanities';
import { makePhysics, makeBiology } from './three/science';

type SceneUpdate = (props: SceneProps, seconds: number, delta: number) => void;
const BLUE = '#4286ec';
const PURPLE = '#8e70e9';
const SCENE_COPY: Record<SceneProps['subject'], { badge: string; caption: string }> = {
  chinese: { badge: '诗词空间 · 意象与视线', caption: '诗句意象空间化 · 景物位置为教学示意' },
  math: { badge: '空间结构 · 可旋转', caption: '长度标注为实际数值 · 高度比例为示意' },
  english: { badge: '英语情境 · 观察与表达', caption: '在空间情境中观察 · 用完整句子表达' },
  physics: { badge: '杠杆实验 · 力与力臂', caption: '理想杠杆 · 忽略自重与摩擦' },
  chemistry: { badge: 'H₂O 分子模型', caption: '常压简化示意 · 球棍并非分子真实外观' },
  biology: { badge: '光合作用 · 原料与产物', caption: '光合作用为定性示意 · 不表示实际速率' },
  geography: { badge: '日照与地轴模型', caption: '地球与轨道未按比例 · 四季由地轴倾斜形成' },
  civics: { badge: '校园情境 · 规则与选择', caption: '情境用于学习讨论 · 结合具体事实分析' },
};

function label(text: string, color = '#365072', size = 0.35) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d')!;
  const font = '600 38px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  context.font = font;
  const width = Math.ceil(context.measureText(text).width + 36);
  canvas.width = width; canvas.height = 66;
  context.fillStyle = 'rgba(255,255,255,0.94)';
  context.beginPath(); context.roundRect(0, 0, width, 66, 16); context.fill();
  context.font = font; context.fillStyle = color; context.textAlign = 'center'; context.textBaseline = 'middle';
  context.fillText(text, width / 2, 34);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false, depthWrite: false, transparent: true }));
  sprite.scale.set(size * width / 66, size, 1);
  sprite.renderOrder = 30;
  return sprite;
}

function stroke(points: THREE.Vector3[], color: string, radius = 0.025) {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.4 });
  for (let i = 1; i < points.length; i++) {
    const direction = new THREE.Vector3().subVectors(points[i], points[i - 1]);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, direction.length(), 10), material);
    mesh.position.copy(points[i]).add(points[i - 1]).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    group.add(mesh);
  }
  return group;
}

function triangle(points: THREE.Vector3[], color: string) {
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  geometry.setIndex([0, 1, 2]); geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, opacity: 0.2, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
}

function makeMath(scene: THREE.Scene): SceneUpdate {
  const group = new THREE.Group(); scene.add(group);
  const box = new THREE.BoxGeometry(4, 1, 3);
  const shell = new THREE.Mesh(box, new THREE.MeshPhysicalMaterial({ color: '#80b7f5', transparent: true, opacity: 0.13, roughness: 0.3, side: THREE.DoubleSide, depthWrite: false }));
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: '#719bca', transparent: true, opacity: 0.8 }));
  group.add(shell, edge);
  const A = new THREE.Vector3(-2, -0.5, 1.5), B = new THREE.Vector3(2, -0.5, 1.5), C = new THREE.Vector3(2, -0.5, -1.5);
  const T = new THREE.Vector3(2, 0.5, -1.5);
  const bottom = stroke([A, C], BLUE, 0.035);
  const diagonal = stroke([A, T], PURPLE, 0.04);
  const vertical = stroke([C, T], '#33ad9c', 0.035);
  const floor = triangle([A, B, C], BLUE);
  const section = triangle([A, C, T], PURPLE);
  group.add(bottom, diagonal, vertical, floor, section);
  const dots = new THREE.Group();
  for (const x of [-2, 2]) for (const y of [-0.5, 0.5]) for (const z of [-1.5, 1.5]) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: '#5b80ae' }));
    dot.position.set(x, y, z); dots.add(dot);
  }
  group.add(dots);
  const labels: Record<string, THREE.Sprite> = {
    a: label('A'), b: label('B'), c: label('C'), t: label('C′'),
    width: label('4', '#5278a6', 0.4), depth: label('3', '#5278a6', 0.4),
    base: label('底面对角线 5', BLUE, 0.38), height: label('高 12', '#279c8c', 0.38),
    d: label('体对角线 d', PURPLE, 0.4),
  };
  Object.values(labels).forEach(item => group.add(item));
  let lastHeight = -1;
  let lastAnswer = '';
  return ({ parameter, step }) => {
    const h = Math.max(3, Math.min(12, parameter));
    const v = 1.4 + h * 0.23;
    for (const item of [shell, edge, bottom, diagonal, vertical, floor, section, dots]) item.scale.y = v;
    const y = -v / 2;
    labels.a.position.set(-2.25, y - 0.26, 1.6); labels.b.position.set(2.27, y - 0.22, 1.65);
    labels.c.position.set(2.3, y - 0.23, -1.55); labels.t.position.set(2.33, -y + 0.25, -1.55);
    labels.width.position.set(0, y - 0.5, 1.8); labels.depth.position.set(2.48, y - 0.08, 0);
    labels.base.position.set(-0.1, y + 0.2, -0.1); labels.height.position.set(2.6, 0.15, -1.55);
    labels.d.position.set(-0.05, 0.23, 0.25);
    floor.visible = step === 1; section.visible = step >= 2;
    diagonal.visible = step !== 1;
    vertical.visible = step >= 2; bottom.visible = step >= 1;
    labels.base.visible = step >= 1; labels.height.visible = true;
    const replace = (key: 'height' | 'd', value: string, color: string) => {
      const old = labels[key];
      const next = label(value, color, key === 'd' ? 0.4 : 0.38);
      next.position.copy(old.position); next.visible = old.visible;
      group.remove(old); old.material.map?.dispose(); old.material.dispose();
      labels[key] = next; group.add(next);
    };
    if (h !== lastHeight) {
      lastHeight = h;
      replace('height', `高 ${h}`, '#279c8c');
    }
    const d = Math.sqrt(25 + h * h);
    const answer = step >= 3 ? `体对角线 ${Number.isInteger(d) ? d : d.toFixed(2)}` : '体对角线 d';
    if (answer !== lastAnswer) { lastAnswer = answer; replace('d', answer, PURPLE); }
    // Apply visibility after Sprite replacement so changing height cannot reveal a hidden label.
    labels.d.visible = step !== 1;
  };
}

function waterMolecule() {
  const molecule = new THREE.Group();
  const oxygen = new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 20), new THREE.MeshPhysicalMaterial({ color: '#f57885', roughness: 0.25, clearcoat: 0.5 }));
  molecule.add(oxygen);
  const angle = 104.5 * Math.PI / 360;
  for (const sign of [-1, 1]) {
    const point = new THREE.Vector3(sign * Math.sin(angle) * 0.59, Math.cos(angle) * 0.59, 0);
    const hydrogen = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 16), new THREE.MeshPhysicalMaterial({ color: '#f5f8ff', roughness: 0.3, metalness: 0.03 }));
    hydrogen.position.copy(point);
    molecule.add(stroke([new THREE.Vector3(), point], '#a5b5cf', 0.055), hydrogen);
  }
  return molecule;
}

function makeChemistry(scene: THREE.Scene): SceneUpdate {
  const molecules: THREE.Group[] = [];
  const liquid = [[-1.4,-.7,.5],[0,-.9,1],[1.4,-.65,.4],[-1,-.3,-1.1],[.7,-.2,-1.3],[-1.1,.8,.6],[.4,.65,.1],[1.25,.9,-.8]];
  const ice: THREE.Vector3[] = [], gas: THREE.Vector3[] = [];
  for (let index = 0; index < 8; index++) {
    const molecule = waterMolecule();
    ice.push(new THREE.Vector3(index % 2 * 2.05 - 1.025, Math.floor(index / 4) * 1.8 - .9, Math.floor(index / 2) % 2 * 2.05 - 1.025));
    gas.push(new THREE.Vector3(index % 2 * 4.2 - 2.1, Math.floor(index / 4) * 3.4 - 1.7, Math.floor(index / 2) % 2 * 3.4 - 1.7));
    scene.add(molecule); molecules.push(molecule);
  }
  const base = new THREE.Mesh(new THREE.CircleGeometry(3.5, 70), new THREE.MeshBasicMaterial({ color: '#dfedff', transparent: true, opacity: .44, depthWrite: false }));
  base.rotation.x = -Math.PI / 2; base.position.y = -2.4; scene.add(base);
  const oxygenLabel = label('O 氧', '#d25d6c', .4); oxygenLabel.position.set(-2.3, 2.35, 0);
  const hydrogenLabel = label('H 氢', '#6d85a7', .4); hydrogenLabel.position.set(1.8, 2.35, 0);
  scene.add(oxygenLabel, hydrogenLabel);
  let detail = label('一个分子：2 个 H + 1 个 O', '#8974bd', .38); detail.position.set(0, -1.85, 1); scene.add(detail);
  let detailKey = '';
  let motion = 0;
  return ({ parameter, playing, step }, _seconds, delta) => {
    if (playing) motion += delta;
    const state = parameter <= 0 ? 0 : parameter >= 100 ? 2 : 1;
    const message = step === 0 ? '一个分子：2 个 H + 1 个 O' : step === 1 ? (state === 0 ? '有序排列 · 在固定位置附近振动' : '观察分子间距 · 拖动温度比较') : step === 2 ? '排列与运动改变 · 分子组成保持 H₂O' : '状态可以改变 · 仍然是 H₂O';
    if (message !== detailKey) {
      detailKey = message; const next = label(message, '#8974bd', .36); next.position.copy(detail.position);
      scene.remove(detail); detail.material.map?.dispose(); detail.material.dispose(); detail = next; scene.add(detail);
    }
    detail.position.set(0, step === 0 ? -1.65 : -2.12, 1);
    molecules.forEach((molecule, index) => {
      const target = state === 0 ? ice[index] : state === 2 ? gas[index] : new THREE.Vector3(...liquid[index] as [number, number, number]);
      molecule.position.copy(target);
      if (state !== 0) {
        const amplitude = state === 2 ? .27 : .12;
        molecule.position.add(new THREE.Vector3(Math.sin(motion * 1.5 + index * 3) * amplitude, Math.cos(motion * 1.3 + index) * amplitude, Math.sin(motion + index * 2) * amplitude));
        molecule.rotation.set(Math.sin(motion * .12 + index) * .7, index * 1.2 + motion * .15, Math.cos(index) * .5);
      } else {
        molecule.rotation.set(0, (index % 2 ? .35 : -.35) + Math.sin(motion * 5 + index) * .035, 0);
        molecule.position.y += Math.sin(motion * 7 + index * 1.7) * .035;
      }
      const faded = step === 0 && index !== 0;
      molecule.scale.setScalar(step === 0 && index === 0 ? 2.2 : 1);
      if (step === 0 && index === 0) { molecule.position.set(0, .05, 1.3); molecule.rotation.set(0, .25, 0); }
      molecule.traverse(object => {
        if (!(object instanceof THREE.Mesh)) return;
        const material = object.material as THREE.MeshPhysicalMaterial;
        material.transparent = faded; material.opacity = faded ? .13 : 1; material.depthWrite = !faded;
      });
    });
  };
}

function earthTexture() {
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 512;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#86bce5'; context.fillRect(0, 0, 1024, 512);
  context.strokeStyle = 'rgba(255,255,255,.23)'; context.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 1024 / 12) { context.beginPath(); context.moveTo(x, 0); context.lineTo(x, 512); context.stroke(); }
  for (let y = 0; y <= 512; y += 512 / 6) { context.beginPath(); context.moveTo(0, y); context.lineTo(1024, y); context.stroke(); }
  const continents = [
    [[-166,65],[-140,70],[-124,58],[-108,52],[-80,55],[-53,45],[-65,23],[-84,10],[-100,23],[-118,31],[-130,51]],
    [[-82,12],[-61,10],[-37,-7],[-44,-24],[-65,-55],[-75,-39],[-79,-8]],
    [[-18,35],[7,37],[33,30],[51,12],[40,-12],[20,-35],[9,-32],[-5,-1],[-17,15]],
    [[-10,36],[-10,55],[7,70],[32,70],[50,55],[82,72],[130,65],[175,53],[147,39],[126,20],[106,2],[93,13],[78,7],[66,27],[44,31],[28,42]],
    [[112,-13],[138,-10],[153,-27],[142,-39],[116,-34]], [[-53,60],[-22,65],[-27,82],[-60,82]],
    [[-180,-72],[-100,-76],[-40,-70],[25,-75],[100,-70],[180,-75],[180,-90],[-180,-90]],
  ];
  context.fillStyle = '#a5c9a1';
  continents.forEach(polygon => {
    context.beginPath(); polygon.forEach(([lon, lat], index) => { const x = (lon + 180) / 360 * 1024, y = (90 - lat) / 180 * 512; if (index === 0) context.moveTo(x, y); else context.lineTo(x, y); });
    context.closePath(); context.fill();
  });
  context.strokeStyle = 'rgba(255,255,255,.65)'; context.lineWidth = 2;
  context.beginPath(); context.moveTo(0, 256); context.lineTo(1024, 256); context.stroke();
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; return texture;
}

function makeGeography(scene: THREE.Scene): SceneUpdate {
  const tilt = 23.4 * Math.PI / 180;
  const orbitPoints = Array.from({ length: 129 }, (_, i) => new THREE.Vector3(Math.cos(i / 128 * Math.PI * 2) * 4, 0, Math.sin(i / 128 * Math.PI * 2) * 3));
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(orbitPoints), new THREE.LineDashedMaterial({ color: '#b6b8d5', dashSize: .12, gapSize: .08, transparent: true, opacity: .8 })).computeLineDistances());
  const sun = new THREE.Mesh(new THREE.SphereGeometry(.72, 40, 32), new THREE.MeshBasicMaterial({ color: '#ffca69' }));
  scene.add(sun);
  const sunLight = new THREE.PointLight('#fff6df', 45, 0, 1.6); scene.add(sunLight);
  const sunText = label('太阳', '#b88431', .35); sunText.position.set(0, -1.12, .2); scene.add(sunText);
  for (const [month, name] of [[3, '3 月'],[6,'6 月'],[9,'9 月'],[12,'12 月']] as const) {
    const angle = (month - 6) / 12 * Math.PI * 2;
    const text = label(name, '#7e7d9b', .32); text.position.set(Math.cos(angle) * 4.55, -.1, Math.sin(angle) * 3.55); scene.add(text);
  }
  const earthGroup = new THREE.Group(); earthGroup.rotation.z = tilt;
  const positionGroup = new THREE.Group(); positionGroup.add(earthGroup); scene.add(positionGroup);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(.83, 64, 40), new THREE.MeshStandardMaterial({ map: earthTexture(), roughness: .82 }));
  globe.rotation.y = .8; earthGroup.add(globe);
  const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(.86, 40, 32), new THREE.MeshBasicMaterial({ color: '#99caff', transparent: true, opacity: .10, side: THREE.BackSide })); earthGroup.add(atmosphere);
  const northernHemisphere = new THREE.Mesh(new THREE.SphereGeometry(.846, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#a8e5c8', transparent: true, opacity: .24, depthWrite: false })); earthGroup.add(northernHemisphere);
  earthGroup.add(stroke([new THREE.Vector3(0, -1.23, 0), new THREE.Vector3(0, 1.26, 0)], '#7c80bd', .014));
  const north = label('北极 N', '#7b6ec2', .30); north.position.set(0, 1.42, 0); earthGroup.add(north);
  const angleLabel = label('地轴倾斜 23.4°', '#8079b1', .32); angleLabel.position.set(-.2, -1.55, .1); positionGroup.add(angleLabel);
  const hemisphereLabel = label('北半球', '#5d9f8d', .31); hemisphereLabel.position.set(.65, .7, .45); earthGroup.add(hemisphereLabel);
  const sunlight = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1.0, '#efbe70', .18, .12); scene.add(sunlight);
  for (let month = 1; month <= 12; month++) {
    const angle = (month - 6) / 12 * Math.PI * 2;
    const marker = new THREE.Mesh(new THREE.SphereGeometry(.04, 12, 8), new THREE.MeshBasicMaterial({ color: '#bdc2dc' }));
    marker.position.set(Math.cos(angle) * 4, 0, Math.sin(angle) * 3); scene.add(marker);
  }
  return ({ parameter, playing, step }, _seconds, delta) => {
    const angle = (Math.max(1, Math.min(12, parameter)) - 6) / 12 * Math.PI * 2;
    positionGroup.position.set(Math.cos(angle) * 4, 0, Math.sin(angle) * 3);
    const direction = positionGroup.position.clone().normalize();
    sunlight.position.copy(positionGroup.position).addScaledVector(direction, -2.0);
    sunlight.setDirection(direction); sunlight.visible = step >= 1;
    northernHemisphere.visible = step >= 1; hemisphereLabel.visible = step >= 1;
    if (playing) globe.rotation.y += delta * .24;
  };
}

function Fallback({ subject, step, parameter }: SceneProps) {
  if (!['math', 'chemistry', 'geography'].includes(subject)) return <SubjectSceneSVG subject={subject} step={step} parameter={parameter} playing={false}/>;
  if (subject === 'chemistry') return <svg viewBox="0 0 680 450" className="sp-fallback" role="img" aria-label="水分子球棍结构的平面示意"><text x="340" y="75" textAnchor="middle" fill="#7b86a3" fontSize="17">水的状态改变，H₂O 的组成保持不变</text>{[0,1,2].map(i => <g key={i} transform={`translate(${160+i*180} ${220+(i%2)*45})`}><path d="M0 0L-47-37M0 0L47-37" stroke="#a4b5d4" strokeWidth="10"/><circle r="31" fill="#f5818b"/><circle cx="-47" cy="-37" r="21" fill="#fff" stroke="#b7c9e4"/><circle cx="47" cy="-37" r="21" fill="#fff" stroke="#b7c9e4"/><text y="9" x="0" textAnchor="middle" fill="white" fontSize="24">O</text><text x="-47" y="-31" textAnchor="middle" fill="#7892b2" fontSize="18">H</text><text x="47" y="-31" textAnchor="middle" fill="#7892b2" fontSize="18">H</text></g>)}<text x="340" y="370" textAnchor="middle" fill="#647897" fontSize="20">{parameter <= 0 ? '冰 · 有序排列示意' : parameter >= 100 ? '水蒸气 · 分散运动示意' : '液态水 · 相邻分子持续运动'}</text></svg>;
  if (subject === 'geography') return <svg viewBox="0 0 680 450" className="sp-fallback" role="img" aria-label="太阳与倾斜地轴的地球四季示意"><ellipse cx="340" cy="220" rx="250" ry="120" fill="none" stroke="#c8c8df" strokeDasharray="5 6"/><circle cx="340" cy="220" r="46" fill="#ffd182"/><text x="340" y="300" textAnchor="middle" fill="#ae8746" fontSize="17">太阳</text><g transform={`translate(${340+Math.cos((parameter-6)/6*Math.PI)*250} ${220+Math.sin((parameter-6)/6*Math.PI)*120}) rotate(-23.4)`}><circle r="39" fill="#89c1eb"/><path d="M-13-30L20-20L12 8L-8 18L-24-7Z" fill="#a1c796"/><path d="M0-66V66" stroke="#8e81ca" strokeWidth="3"/><text x="-5" y="-75" fill="#7a6fb1" fontSize="16">N</text></g><text x="340" y="400" textAnchor="middle" fill="#647897" fontSize="19">{parameter} 月 · 地轴倾斜改变日照角度与昼长</text></svg>;
  const d = Math.sqrt(25 + parameter * parameter);
  return <svg viewBox="0 0 680 450" className="sp-fallback" role="img" aria-label="长方体与体对角线的平面透视示意"><g stroke="#95b5dd" strokeWidth="2" fill="#d9e9ff" fillOpacity=".25"><path d="M175 125H415V330H175Z"/><path d="M175 125L270 65H510V270L415 330M415 125L510 65M510 270H270L175 330M270 65V270"/></g>{step >= 1 && <path d="M175 330L510 270" stroke="#4286ec" strokeWidth="4"/>}{step >= 2 && <path d="M175 330L510 65L510 270Z" fill="#bfa8f2" fillOpacity=".25"/>}{step !== 1 && <path d="M175 330L510 65" stroke="#8e70e9" strokeWidth="5"/>}<g fill="#587598" fontSize="20"><text x="290" y="367">4</text><text x="470" y="322">3</text><text x="528" y="174">高 {parameter}</text>{step >= 1 && <text x="325" y="320" fill="#4286ec">5</text>}{step !== 1 && <text x="300" y="190" fill="#8e70e9">{step >= 3 ? `d ≈ ${d.toFixed(2)}` : '体对角线 d'}</text>}</g></svg>;
}

export default function SpatialScene(props: SceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const current = useRef(props); current.current = props;
  const [fallback, setFallback] = useState(false);
  const [interacted, setInteracted] = useState(false);
  useEffect(() => {
    const host = hostRef.current; if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
    catch { setFallback(true); return; }
    setFallback(false); setInteracted(false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.domElement.setAttribute('aria-label', '可拖动旋转的教学三维模型');
    renderer.domElement.setAttribute('role', 'img');
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.add(new THREE.AmbientLight('#e7efff', props.subject === 'geography' ? .8 : 1.6));
    if (props.subject !== 'geography') {
      const key = new THREE.DirectionalLight('#ffffff', 2.8); key.position.set(5, 8, 7); scene.add(key);
      const fill = new THREE.DirectionalLight('#c0ccff', .8); fill.position.set(-5, 2, -3); scene.add(fill);
    }
    const camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
    if (props.subject === 'geography') camera.position.set(7.4, 8, 11.5);
    else if (props.subject === 'chemistry') camera.position.set(7, 4.8, 9.3);
    else camera.position.set(7.5, 4.8, 9);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = .075; controls.enablePan = false; controls.enableZoom = false;
    controls.minPolarAngle = .18; controls.maxPolarAngle = Math.PI * .82;
    controls.addEventListener('start', () => setInteracted(true));
    renderer.domElement.style.touchAction = 'pan-y';
    // One-finger rotation is handled by OrbitControls; the surrounding page can still scroll vertically.
    controls.touches.ONE = THREE.TOUCH.ROTATE;
    const builders: Record<SceneProps['subject'], (scene: THREE.Scene) => SceneUpdate> = {
      chinese: makeChinese, math: makeMath, english: makeEnglish, physics: makePhysics,
      chemistry: makeChemistry, biology: makeBiology, geography: makeGeography, civics: makeCivics,
    };
    const update = builders[props.subject](scene);
    const resize = () => {
      const width = host.clientWidth, height = host.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height); camera.aspect = width / height;
      const zoom = {chinese:1.45,math:1.22,english:1.35,physics:1.65,chemistry:1.12,biology:1.2,geography:1.04,civics:1.35}[props.subject]; camera.zoom = zoom * Math.min(1, camera.aspect / 1.2); camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize); observer.observe(host); resize();
    let frame = 0, previous = performance.now(); const start = previous;
    const animate = (now: number) => {
      const delta = Math.max(0, Math.min((now - previous) / 1000, .05)); previous = now;
      update(current.current, (now - start) / 1000, delta); controls.update(); renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    const contextLost = (event: Event) => { event.preventDefault(); setFallback(true); cancelAnimationFrame(frame); };
    renderer.domElement.addEventListener('webglcontextlost', contextLost);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', contextLost);
      const textures = new Set<THREE.Texture>(), materials = new Set<THREE.Material>(), geometries = new Set<THREE.BufferGeometry>();
      scene.traverse(object => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) geometries.add(mesh.geometry);
        if (mesh.material) (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach(material => {
          materials.add(material);
          Object.values(material).forEach(value => { if (value instanceof THREE.Texture) textures.add(value); });
        });
      });
      geometries.forEach(geometry => geometry.dispose()); textures.forEach(texture => texture.dispose()); materials.forEach(material => material.dispose());
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [props.subject]);
  const state = props.parameter <= 0 ? '冰 · 有序排列' : props.parameter >= 100 ? '水蒸气 · 分散运动' : '液态水 · 近距离运动';
  return <div className={`sp-scene sp-scene-${props.subject}`}>
    <style>{`.sp-scene{position:relative;width:100%;height:100%;overflow:hidden;background:radial-gradient(ellipse at 50% 44%,#fff 10%,#f2f6fc 76%);isolation:isolate}.sp-canvas{position:absolute;inset:0}.sp-canvas canvas{width:100%;height:100%;display:block}.sp-caption{position:absolute;left:18px;right:18px;bottom:18px;display:flex;align-items:center;justify-content:space-between;gap:10px;pointer-events:none;color:#7a89a3;font-size:11px;line-height:1.5}.sp-caption>span:last-child{white-space:nowrap}.sp-chip{background:rgba(255,255,255,.88);border:1px solid #e4eaf4;padding:7px 11px;border-radius:16px;color:#7b87a1;backdrop-filter:blur(8px)}.sp-live{position:absolute;top:20px;left:20px;display:flex;gap:7px;align-items:center;color:#6784a8;font-size:11px;background:#ffffffc9;padding:6px 10px;border:1px solid #e6edf7;border-radius:30px;pointer-events:none}.sp-live i{width:5px;height:5px;background:#83aaf0;border-radius:50%}.sp-fallback{position:absolute;inset:0;width:100%;height:100%}.sp-fallback-note{position:absolute;top:18px;left:18px;color:#8a92a9;font-size:10px}@media(max-width:600px){.sp-caption{left:12px;right:12px;bottom:12px;font-size:10px}.sp-chip{padding:5px 8px}.sp-live{left:14px;top:14px}}`}</style>
    <div className="sp-canvas" ref={hostRef}/>
    {fallback ? <><Fallback {...props}/><span className="sp-fallback-note">当前设备显示平面示意</span></> : <span className="sp-live"><i/>{SCENE_COPY[props.subject].badge}</span>}
    <div className="sp-caption"><span className="sp-chip">{props.subject === 'chemistry' ? `${state} · 常压简化示意` : SCENE_COPY[props.subject].caption}</span><span>{fallback ? '2D 示意' : interacted ? '继续拖动，换个角度观察' : '拖动旋转 ↗'}</span></div>
  </div>;
}
