import * as THREE from 'three';
import { label, stroke, type SceneUpdate } from './shared';

const C = { ink: '#365b58', mint: '#66b79e', deep: '#3c8d80', pale: '#e1ece1', cream: '#f3e7d1', coral: '#d99c7d', purple: '#b6a0d2', blue: '#89bec7', wood: '#c8a983' };
const vector = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const material = (color: string, options: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: .78, ...options });

function box(parent: THREE.Object3D, width: number, height: number, depth: number, color: string, x: number, y: number, z: number) {
  const item = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material(color));
  item.position.set(x, y, z); item.castShadow = true; item.receiveShadow = true; parent.add(item); return item;
}
function ball(parent: THREE.Object3D, radius: number, color: string, x: number, y: number, z: number, detail = 1) {
  const item = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, detail), material(color));
  item.position.set(x, y, z); item.castShadow = true; parent.add(item); return item;
}
function cylinder(parent: THREE.Object3D, radius: number, height: number, color: string, x: number, y: number, z: number, sides = 18) {
  const item = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, sides), material(color));
  item.position.set(x, y, z); item.receiveShadow = true; item.castShadow = true; parent.add(item); return item;
}
function textAt(parent: THREE.Object3D, text: string, x: number, y: number, z: number, color = C.ink, size = .32) {
  const item = label(text, color, size); item.position.set(x, y, z); parent.add(item); return item;
}
function ring(parent: THREE.Object3D, radius: number, color: string, x: number, y: number, z: number, tube = .025) {
  const item = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 48), material(color));
  item.rotation.x = -Math.PI / 2; item.position.set(x, y, z); parent.add(item); return item;
}
function activeLabels(parent: THREE.Object3D, titles: string[], x: number, y: number, z: number, gap = .44) {
  return titles.map((title, index) => {
    const normal = textAt(parent, title, x, y - index * gap, z, '#8c9f98', .31);
    const active = textAt(parent, title, x, y - index * gap, z, C.deep, .35);
    return { normal, active };
  });
}
function person(parent: THREE.Object3D, x: number, y: number, z: number, shirt: string, raised = false) {
  const figure = new THREE.Group(); figure.position.set(x, y, z); parent.add(figure);
  cylinder(figure, .07, .4, '#476768', -.11, .25, 0, 8);
  cylinder(figure, .07, .4, '#476768', .11, .25, 0, 8);
  box(figure, .17, .09, .3, '#fbf5e9', -.11, .055, .07);
  box(figure, .17, .09, .3, '#fbf5e9', .11, .055, .07);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.21, .23, .48, 8), material(shirt)); body.position.y = .68; body.castShadow = true; figure.add(body);
  ball(figure, .205, '#e2b593', 0, 1.12, 0, 2);
  const hair = ball(figure, .21, '#405957', 0, 1.2, -.04, 1); hair.scale.set(1, .65, .97);
  ball(figure, .018, '#36504b', -.065, 1.13, .187, 0); ball(figure, .018, '#36504b', .065, 1.13, .187, 0);
  const arms = new THREE.Group(); figure.add(arms);
  if (raised) {
    arms.add(stroke([vector(-.19, .83, 0), vector(-.3, 1.05, .03), vector(-.2, 1.37, .1)], '#e2b593', .055));
    arms.add(stroke([vector(.19, .83, 0), vector(.31, 1.07, .03), vector(.2, 1.37, .1)], '#e2b593', .055));
  } else {
    arms.add(stroke([vector(-.2, .82, 0), vector(-.31, .5, .08)], '#e2b593', .055));
    arms.add(stroke([vector(.2, .82, 0), vector(.31, .51, .08)], '#e2b593', .055));
  }
  return { figure, arms };
}

export function makeChinese(scene: THREE.Scene): SceneUpdate {
  const landscape = new THREE.Group(); landscape.position.set(-.7, -1.8, 0); scene.add(landscape);
  const island = cylinder(landscape, 2.55, .3, '#c5d0b6', 0, .2, .15, 13); island.scale.z = .8;
  const land = cylinder(landscape, 2.5, .08, '#a7c6af', 0, .39, .15, 13); land.scale.z = .8;
  const mountain = (x: number, z: number, radius: number, height: number, color: string, rotation = 0) => {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 5), material(color));
    peak.position.set(x, .43 + height / 2, z); peak.rotation.y = rotation; peak.castShadow = true; peak.receiveShadow = true; landscape.add(peak); return peak;
  };
  mountain(-1.1, -.35, 1.05, 2.55, '#a0bda6', .25);
  const mainMountain = mountain(.0, -.1, 1.38, 3.6, '#579889', -.3);
  mountain(1.2, -.65, .88, 2.18, '#7cac98', -.4);
  mountain(-1.83, .42, .55, 1.4, '#7aa28a', .2);
  const snow = new THREE.Mesh(new THREE.ConeGeometry(.34, .9, 5), material('#dbe8d8'));
  snow.position.set(0, 3.58, -.1); snow.rotation.y = mainMountain.rotation.y; landscape.add(snow);
  const lake = cylinder(landscape, .88, .06, '#b7e1d8', .45, .47, 1.0, 28); lake.scale.z = .7;
  const ripples = ring(landscape, .6, '#deeee2', .45, .51, 1.0, .017); ripples.scale.y = .7;
  const cliff = new THREE.Mesh(new THREE.CylinderGeometry(.55, .85, 2.7, 5), material('#4e8b7b'));
  cliff.position.set(.2, 1.78, .48); cliff.rotation.y = -.16; cliff.castShadow = true; cliff.receiveShadow = true; landscape.add(cliff);
  box(landscape, .31, 2.56, .15, '#c2e9e4', .25, 1.79, 1.0);
  const foam = ball(landscape, .25, '#edf7ed', .25, .62, 1.0, 1); foam.scale.set(1.4, .3, 1);
  const droplets: THREE.Mesh[] = [];
  for (let index = 0; index < 15; index++) {
    const drop = ball(landscape, .035 + index % 3 * .008, '#f2fffa', .15 + (index % 3) * .09, 1.5, 1.1, 0);
    drop.scale.y = 2.1; droplets.push(drop);
  }
  const clouds = new THREE.Group(); clouds.position.set(-.4, 3.0, .1); landscape.add(clouds);
  for (const [x, y, z, r] of [[-.6, 0, 0, .35],[-.25,.09,.07,.44],[.16,0,.13,.35],[.48,-.03,.07,.24],[-.88,-.06,.03,.2]]) {
    const cloud = ball(clouds, r, C.purple, x, y, z, 1); cloud.scale.y = .55;
  }
  const sun = ball(landscape, .36, '#f5cf80', -1.6, 3.92, -.85, 2);
  (sun.material as THREE.MeshStandardMaterial).emissive.set('#f1be65'); (sun.material as THREE.MeshStandardMaterial).emissiveIntensity = .35;
  for (let index = 0; index < 8; index++) {
    const angle = index * Math.PI / 4;
    const ray = box(landscape, .035, .14, .035, '#ebc878', -1.6 + Math.cos(angle) * .54, 3.92 + Math.sin(angle) * .54, -.85);
    ray.rotation.z = angle - Math.PI / 2;
  }
  // Thin upright measure indicates the literary exaggeration; no numerical scale is implied.
  const measure = new THREE.Group(); measure.add(stroke([vector(.88,.68,1.13),vector(.88,3.05,1.13)], C.coral, .016));
  measure.add(stroke([vector(.75,.68,1.13),vector(1.01,.68,1.13)], C.coral, .016));
  measure.add(stroke([vector(.75,3.05,1.13),vector(1.01,3.05,1.13)], C.coral, .016)); landscape.add(measure);
  const galaxy = new THREE.Group(); landscape.add(galaxy);
  const galaxyPoints: THREE.Vector3[] = [];
  for (let index = 0; index <= 26; index++) {
    const angle = index / 26 * Math.PI;
    const p = vector(.25 + Math.cos(angle) * 1.7, 3.0 + Math.sin(angle) * .9, -.45 - Math.sin(angle) * .4);
    galaxyPoints.push(p);
    if (index % 2 === 0) ball(galaxy, .035 + index % 3 * .008, '#e4d9f0', p.x, p.y, p.z, 0);
  }
  galaxy.add(stroke(galaxyPoints, '#c1aedc', .015));
  const poetry = activeLabels(scene, ['日照香炉生紫烟','遥看瀑布挂前川','飞流直下三千尺','疑是银河落九天'], 2.0, 2.23, .2, .49);
  const notes = ['日光与紫烟 · 意象','遥看 · 瀑布如白练','三千尺 · 文学夸张','银河 · 想象与比喻'].map(text => textAt(scene, text, 1.75, -.25, 1.6, C.deep, .31));
  const views = ['远景 · 意境示意','中景 · 意境示意','近景 · 意境示意'].map(text => textAt(scene, text, .1, -1.57, 2.28, '#7c9383', .26));
  let time = 0;
  return ({ step, parameter, playing }, _seconds, delta) => {
    if (playing) time += Math.min(delta, .06);
    const view = THREE.MathUtils.clamp(parameter, 0, 100);
    const scale = .82 + view * .0024;
    landscape.scale.setScalar(scale); landscape.position.x = -.85 + view * .002;
    poetry.forEach((line, index) => { line.normal.visible = index !== step; line.active.visible = index === step; });
    notes.forEach((note, index) => { note.visible = index === step; });
    views.forEach((item, index) => { item.visible = index === (view < 34 ? 0 : view < 67 ? 1 : 2); });
    measure.visible = step === 2; galaxy.visible = step === 3;
    ripples.visible = step !== 0;
    clouds.position.x = -.4 + Math.sin(time * .32) * .1;
    clouds.scale.setScalar(step === 0 ? 1.12 : 1);
    (sun.material as THREE.MeshStandardMaterial).emissiveIntensity = step === 0 ? .6 : .25;
    droplets.forEach((drop, index) => { drop.position.y = .57 + (1 - ((time * .58 + index / droplets.length) % 1)) * 2.45; });
    ripples.scale.set(1 + Math.sin(time * 2) * .06, .7, 1 + Math.sin(time * 2) * .06);
    galaxy.rotation.y = Math.sin(time * .18) * .06;
  };
}

export function makeEnglish(scene: THREE.Scene): SceneUpdate {
  const stage = new THREE.Group(); scene.add(stage);
  const island = cylinder(stage, 3.5, .27, '#c5d0b6', 0, -1.66, 0, 14); island.scale.z = .77;
  box(stage, 6.4, .13, 4.15, '#e4c9a6', 0, -1.45, 0);
  box(stage, 3.08, .012, 4, '#eed9b8', -1.57, -1.376, 0);
  const y = -1.36;
  stage.add(stroke([vector(-3,y,-1.85),vector(3,y,-1.85),vector(3,y,1.85),vector(-3,y,1.85),vector(-3,y,-1.85)], '#fff9ec', .018));
  stage.add(stroke([vector(0,y,-1.85),vector(0,y,1.85)], '#fff9ec', .018));
  ring(stage, .55, '#fff9ec', 0, y, 0, .018);
  stage.add(stroke([vector(3,y,-.85),vector(1.5,y,-.85),vector(1.5,y,.85),vector(3,y,.85)], '#fff9ec', .018));
  box(stage, .6, .14, .7, '#8ba59a', 2.3, -1.28, -1.6);
  cylinder(stage, .065, 2.7, '#77968d', 2.3, .1, -1.6, 10);
  box(stage, 1.1, .75, .08, '#f3f4e7', 2.3, 1.24, -1.47);
  stage.add(stroke([vector(2.04,1.08,-1.416),vector(2.56,1.08,-1.416),vector(2.56,1.44,-1.416),vector(2.04,1.44,-1.416),vector(2.04,1.08,-1.416)], C.coral, .018));
  ring(stage, .29, '#ce885f', 2.3, .96, -1.08, .027);
  for (let index = 0; index < 8; index++) {
    const a = index / 8 * Math.PI * 2;
    stage.add(stroke([vector(2.3+Math.cos(a)*.27,.94,-1.08+Math.sin(a)*.27),vector(2.3+Math.cos(a+.25)*.18,.55,-1.08+Math.sin(a+.25)*.18)], '#d3d8c8', .009));
  }
  const people = [person(stage,-.35,-1.34,1.03,C.mint,true),person(stage,-1.75,-1.34,-.7,C.coral),person(stage,.9,-1.34,1.25,'#8da7bf')];
  people[0].figure.rotation.y = .4; people[1].figure.rotation.y = .5; people[2].figure.rotation.y = -.7;
  const basketball = new THREE.Group(); stage.add(basketball);
  ball(basketball, .16, '#d79159', 0, 0, 0, 2);
  for (let index = 0; index < 3; index++) {
    const seam = new THREE.Mesh(new THREE.TorusGeometry(.161, .007, 5, 28), material('#a2673f'));
    seam.rotation.set(index === 1 ? Math.PI/2 : 0, index === 2 ? Math.PI/2 : 0, 0); basketball.add(seam);
  }
  const subjectHalo = ring(stage, .43, '#8d72c2', -.35, -1.32, 1.03, .026);
  const motionHalo = new THREE.Mesh(new THREE.SphereGeometry(.235, 16, 12), new THREE.MeshBasicMaterial({ color: '#f0cc90', transparent: true, opacity: .18, depthWrite: false })); stage.add(motionHalo);
  const phraseSingle = textAt(scene, '画面变式：The child is playing basketball.', 0, 2.14, .2, C.deep, .31);
  const phrasePlural = textAt(scene, '画面变式：The children are playing basketball.', 0, 2.14, .2, C.deep, .31);
  const timeLabel = textAt(scene, 'Look! 此刻正在发生', -1.55, 1.34, .8, '#ad814d', .32);
  const subjectSingle = textAt(scene, '主语：The child（单数）', -1.35, 1.2, 1.2, '#8d72c2', .32);
  const subjectPlural = textAt(scene, '主语：The children（复数）', -1.35, 1.2, 1.2, '#8d72c2', .32);
  const doingSingle = textAt(scene, 'is + playing', -.6, .7, 1.7, '#b47c50', .38);
  const doingPlural = textAt(scene, 'are + playing', -.6, .7, 1.7, '#b47c50', .38);
  const sentenceLabel = textAt(scene, '主语 + be + 动词-ing', -1.35, 1.2, 1.2, '#6d8b9c', .33);
  textAt(scene, '原题固定：The children → are playing', 0, -1.68, 2.48, '#718e81', .26);
  let time = 0;
  return ({ step, parameter, playing }, _seconds, delta) => {
    if (playing) time += Math.min(delta, .06);
    const count = Math.max(1, Math.min(3, Math.round(parameter)));
    const single = count === 1;
    people.forEach((child, index) => { child.figure.visible = index < count; });
    phraseSingle.visible = single; phrasePlural.visible = !single;
    timeLabel.visible = step === 0; subjectSingle.visible = step === 1 && single; subjectPlural.visible = step === 1 && !single;
    doingSingle.visible = step === 2 && single; doingPlural.visible = step === 2 && !single; sentenceLabel.visible = step === 3;
    subjectHalo.visible = step === 1; motionHalo.visible = step === 0;
    const p = (time * .4) % 1;
    basketball.position.set(-.27 + p * 2.57, .13 + p * .82 + Math.sin(p * Math.PI) * 1.35, 1.17 - p * 2.25);
    basketball.rotation.set(time * 1.4, 0, time * 1.1); motionHalo.position.copy(basketball.position);
    people[0].arms.rotation.x = Math.sin(time * 2.5) * .04;
  };
}

export function makeCivics(scene: THREE.Scene): SceneUpdate {
  const stage = new THREE.Group(); scene.add(stage);
  const island = cylinder(stage, 3.55, .25, '#c8d2bc', 0, -1.66, 0, 12); island.scale.z = .78;
  box(stage, 5.9, .12, 4.0, '#eee5d2', 0, -1.46, 0);
  // A real miniature bookcase, with separate shelves, books and back panel.
  box(stage, 2.35, 2.28, .16, '#c5af91', -1.6, -.25, -1.35);
  box(stage, .13, 2.3, .62, C.wood, -2.73, -.25, -1.12);
  box(stage, .13, 2.3, .62, C.wood, -.47, -.25, -1.12);
  for (const height of [-1.35,-.66,.03,.9]) box(stage, 2.36, .1, .65, C.wood, -1.6, height, -1.1);
  const bookColors = ['#81aaa1','#d5b580','#b790a4','#7fa8bb','#ca9d7d','#9db68b'];
  for (let row = 0; row < 3; row++) for (let index = 0; index < 10; index++) {
    const h = .39 + ((index + row) % 3) * .07;
    const b = box(stage, .14 + index % 2 * .02, h, .34, bookColors[(index + row * 2) % bookColors.length], -2.54 + index * .204, -1.29 + row * .69 + h / 2, -.94);
    if (index === 8) b.rotation.z = -.12;
    box(stage, .08, .012, .004, '#f5ead4', b.position.x, b.position.y + h * .22, -.768);
  }
  textAt(stage, '公共图书角 · 人人可借阅', -1.6, 1.23, -1.12, C.deep, .32);
  cylinder(stage, .96, .13, '#d4b899', .6, -.72, .65, 24);
  cylinder(stage, .11, .62, '#bda380', .6, -1.09, .65, 10);
  cylinder(stage, .45, .07, '#c5ad8d', .6, -1.37, .65, 16);
  // The return book is an individual physical object, highlighted in the duties step.
  const returnBook = box(stage, .4, .07, .52, C.coral, .3, -.62, .6);
  box(stage, .33, .035, .49, '#fff3dc', .3, -.616, .605);
  box(stage, .4, .025, .52, C.coral, .3, -.59, .6);
  const ruleBoard = new THREE.Group(); stage.add(ruleBoard);
  box(ruleBoard, 1.34, 1.6, .11, '#95af9d', 2.05, .23, -1.15);
  box(ruleBoard, 1.16, 1.4, .03, '#f4f2df', 2.05, .23, -1.075);
  cylinder(ruleBoard, .04, .9, '#8a9e87', 2.05, -1.01, -1.15, 8);
  box(ruleBoard, .8, .07, .45, '#8a9e87', 2.05, -1.43, -1.15);
  for (let index = 0; index < 3; index++) {
    box(ruleBoard, .1, .1, .025, ['#8db99a','#d5b581','#92afba'][index], 1.66, .67-index*.39, -1.045);
    box(ruleBoard, .57, .045, .025, '#c2cdb8', 2.04, .67-index*.39, -1.045);
  }
  textAt(stage, '预约 · 按期归还 · 合理续借', 2.05, 1.23, -1.0, '#7a947e', .27);
  const borrower = person(stage, -2.15, -1.38, .35, C.mint); borrower.figure.rotation.y = -.3;
  const attendees: ReturnType<typeof person>[] = [];
  for (let index = 0; index < 6; index++) {
    const angle = index / 6 * Math.PI * 2;
    const p = person(stage, .6 + Math.cos(angle) * 1.42, -1.38, .65 + Math.sin(angle) * 1.42, bookColors[index], index % 2 === 0);
    p.figure.scale.setScalar(.79); p.figure.rotation.y = -angle-Math.PI/2; attendees.push(p);
  }
  const shelfHalo = ring(stage, .5, '#8dbb9f', -2.15, -1.36, .35, .025);
  const tableHalo = ring(stage, 1.2, '#c197cb', .6, -1.34, .65, .025);
  const returnHalo = ring(stage, .38, '#d59678', .3, -.57, .6, .019);
  const ruleHalo = box(stage, 1.47, .06, .2, '#a7c5b3', 2.05, 1.08, -1.13);
  const concepts = [
    '使用机会：也要看见他人需要',
    '共同责任：爱护图书，按约归还',
    '合理规则：公平、明确、可执行',
    '共建共议：听取意见，按程序完善',
  ].map(text => textAt(scene, text, 0, 2.02, .25, C.deep, .34));
  const countLabels = Array.from({ length: 7 }, (_, count) => textAt(scene, `讨论席参与 ${count} / 6 · 示意`, .4, -1.65, 2.45, '#6c8e7a', .26));
  textAt(scene, '参与比例不是个人道德评分', .4, 1.48, .5, '#98a58d', .26);
  const thought = textAt(scene, '每个人的合理需要，都值得听见', .3, .85, 1.1, '#8b72a2', .3);
  let time = 0;
  return ({ step, parameter, playing }, _seconds, delta) => {
    if (playing) time += Math.min(delta, .06);
    const count = Math.round(THREE.MathUtils.clamp(parameter, 0, 100) * 6 / 100);
    attendees.forEach((attendee, index) => {
      attendee.figure.visible = index < count;
      attendee.arms.rotation.x = step === 3 ? Math.sin(time * 1.2 + index) * .06 : 0;
    });
    concepts.forEach((concept, index) => { concept.visible = index === step; });
    countLabels.forEach((item, index) => { item.visible = index === count; });
    shelfHalo.visible = step === 0; returnHalo.visible = step === 1;
    ruleHalo.visible = step === 2; tableHalo.visible = step === 3; thought.visible = step === 3;
    (returnBook.material as THREE.MeshStandardMaterial).emissive.set(step === 1 ? '#7d4827' : '#000000');
    (returnBook.material as THREE.MeshStandardMaterial).emissiveIntensity = step === 1 ? .24 : 0;
    thought.position.y = .85 + Math.sin(time * .8) * .025;
  };
}
