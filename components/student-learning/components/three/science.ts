import * as THREE from 'three';
import { label, stroke, type SceneUpdate } from './shared';

const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const matte = (color: string, roughness = 0.55) => new THREE.MeshStandardMaterial({ color, roughness });
// A stage can call an update during setup without an animation delta. Never let
// that first call poison the accumulated time or pass NaN to a curve sampler.
const safeDelta = (delta: number) => Number.isFinite(delta) ? THREE.MathUtils.clamp(delta, 0, 0.1) : 0;
const unitPhase = (value: number) => Number.isFinite(value) ? ((value % 1) + 1) % 1 : 0;

function sphere(radius: number, material: THREE.Material, position: THREE.Vector3) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), material);
  mesh.position.copy(position);
  mesh.castShadow = true;
  return mesh;
}

function caption(parent: THREE.Object3D, text: string, position: THREE.Vector3, color = '#56708b', size = 0.3) {
  const sprite = label(text, color, size);
  sprite.position.copy(position);
  parent.add(sprite);
  return sprite;
}

/** The balanced lever remains horizontal: geometry and arrow lengths both encode the actual relation. */
export function makePhysics(scene: THREE.Scene): SceneUpdate {
  const group = new THREE.Group();
  scene.add(group);
  const pivotX = 0.92;
  const unit = 1.02;
  const rodY = 0.47;
  const blue = '#4d88d4';
  const coral = '#de8b6b';
  const teal = '#42a998';

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.79, 0.16, 48), matte('#ccd6e0'));
  base.position.set(pivotX, -1.63, 0);
  base.receiveShadow = true;
  const support = new THREE.Mesh(new THREE.ConeGeometry(0.54, 1.88, 3), matte('#a4b7cf'));
  support.position.set(pivotX, -0.59, 0);
  support.rotation.y = Math.PI / 2;
  support.castShadow = true;
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.65, 24), matte('#718ba9', 0.27));
  axle.rotation.x = Math.PI / 2;
  axle.position.set(pivotX, 0.38, 0);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(1, 0.19, 0.34), matte('#719ed5', 0.3));
  beam.castShadow = true;
  group.add(base, support, axle, beam);

  const endMaterial = matte('#f2c775', 0.3);
  const leftEnd = sphere(0.12, endMaterial, V(0, rodY, 0));
  const rightX = pivotX + unit;
  const rightEnd = sphere(0.12, endMaterial, V(rightX, rodY, 0));
  group.add(leftEnd, rightEnd);
  group.add(stroke([V(rightX, rodY - 0.13), V(rightX, -0.45)], '#9b8d84', 0.025));
  const load = new THREE.Mesh(new THREE.BoxGeometry(0.67, 0.66, 0.55), matte('#e5a08a', 0.4));
  load.position.set(rightX, -0.76, 0);
  load.castShadow = true;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 10, 24), matte('#b98271'));
  handle.position.set(rightX, -0.42, 0);
  group.add(load, handle);
  caption(group, '阻力 120 N', V(2.6, 1.75, 0.1), '#b86b53', 0.32);
  const pivotLabel = caption(group, '支点', V(pivotX, -1.22, 0.83), '#6b82a0', 0.28);
  caption(group, '理想杠杆 · 忽略自重与摩擦', V(-0.4, -1.65, 1.27), '#7d899a', 0.23);

  const leftArrow = new THREE.ArrowHelper(V(0, -1), V(0, 1.5), 1, new THREE.Color(teal).getHex(), 0.2, 0.15);
  const rightArrow = new THREE.ArrowHelper(V(0, -1), V(rightX, 1.9), 1.2, new THREE.Color(coral).getHex(), 0.2, 0.15);
  rightArrow.position.set(rightX, rodY + 0.18 + 1.2, 0);
  group.add(leftArrow, rightArrow);
  const effortName = caption(group, '动力 F₁', V(-1.1, 1.75, 0), '#2b9687', 0.32);

  const dimensions = new THREE.Group();
  group.add(dimensions);
  const leftDimension = stroke([V(-1, 0, 0), V(0, 0, 0)], teal, 0.017);
  leftDimension.position.set(pivotX, 0, 0.83);
  const rightDimension = stroke([V(0, 0, 0), V(unit, 0, 0)], coral, 0.017);
  rightDimension.position.set(pivotX, 0, 0.83);
  const tick = (x: number, color: string) => {
    const item = stroke([V(0, -0.12, 0), V(0, 0.12, 0)], color, 0.015);
    item.position.set(x, 0, 0.83);
    dimensions.add(item);
    return item;
  };
  const leftTick = tick(0, teal);
  tick(pivotX, '#8998ad');
  tick(rightX, coral);
  dimensions.add(leftDimension, rightDimension);
  caption(dimensions, '阻力臂 1 m', V(pivotX + unit * 0.5, -0.29, 1.05), '#bd765e', 0.27);

  // All possible slider labels are prepared once; no geometry/material is allocated in update.
  const armLabels: THREE.Sprite[] = [];
  const forceLabels: THREE.Sprite[] = [];
  const equations: THREE.Sprite[] = [];
  for (let arm = 1; arm <= 4; arm++) {
    armLabels.push(caption(dimensions, `动力臂 ${arm} m`, V(pivotX - unit * arm / 2, -0.29, 1.05), '#2b9687', 0.28));
    forceLabels.push(caption(group, `动力 ${120 / arm} N`, V(pivotX - unit * arm, 1.95, 0), '#2b9687', 0.32));
    equations.push(caption(group, `${120 / arm} × ${arm} = 120 × 1`, V(-1.28, -1.05, 1.05), blue, 0.35));
  }
  const equationTitle = caption(group, 'F₁ × l₁ = F₂ × l₂', V(-0.45, 2.34, -0.4), blue, 0.34);
  const distanceHint = caption(group, '动力臂越长，所需动力越小', V(-0.45, 2.34, -0.4), '#477ea6', 0.3);
  const leftBead = sphere(0.055, new THREE.MeshBasicMaterial({ color: '#b0eddd' }), V(0, 1, 0));
  const rightBead = sphere(0.055, new THREE.MeshBasicMaterial({ color: '#ffe2bd' }), V(rightX, 1, 0));
  group.add(leftBead, rightBead);
  let motion = 0;

  return ({ parameter, step, playing }, _seconds, delta) => {
    if (playing) motion += safeDelta(delta);
    const arm = THREE.MathUtils.clamp(Math.round(parameter), 1, 4);
    const leftX = pivotX - arm * unit;
    beam.scale.x = (arm + 1) * unit;
    beam.position.set((leftX + rightX) / 2, rodY, 0);
    leftEnd.position.x = leftX;
    const leftLength = 1.2 / arm;
    leftArrow.position.set(leftX, rodY + 0.18 + leftLength, 0);
    leftArrow.setLength(leftLength, Math.min(0.19, leftLength * 0.42), Math.min(0.15, leftLength * 0.32));
    effortName.position.x = leftX;
    effortName.position.y = rodY + leftLength + 0.58;
    effortName.visible = step < 2;
    leftDimension.scale.x = arm * unit;
    leftTick.position.x = leftX;
    dimensions.visible = step >= 1;
    pivotLabel.visible = step <= 1;
    equationTitle.visible = step === 2;
    distanceHint.visible = step === 3;
    armLabels.forEach((item, index) => { item.visible = index === arm - 1; });
    forceLabels.forEach((item, index) => { item.visible = step >= 2 && index === arm - 1; });
    equations.forEach((item, index) => { item.visible = step >= 2 && index === arm - 1; });
    const phase = unitPhase(motion * 0.45);
    leftBead.position.set(leftX, rodY + 0.18 + leftLength * (1 - phase), 0.035);
    rightBead.position.set(rightX, rodY + 0.18 + 1.2 * (1 - phase), 0.035);
    leftBead.visible = rightBead.visible = step >= 2;
  };
}

function makeLeaf(color: string, size: number, direction: number, y: number, z: number) {
  const group = new THREE.Group();
  group.position.set(0.04, y, z);
  group.rotation.z = direction > 0 ? 0.28 : -0.28;
  if (direction < 0) group.rotation.y = Math.PI;
  group.scale.setScalar(size);
  const outline = new THREE.Shape();
  outline.moveTo(0, 0);
  outline.bezierCurveTo(0.35, 0.42, 0.93, 0.4, 1.28, 0);
  outline.bezierCurveTo(0.96, -0.31, 0.35, -0.38, 0, 0);
  const geometry = new THREE.ExtrudeGeometry(outline, { depth: 0.045, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.025, bevelThickness: 0.025, curveSegments: 16 });
  geometry.rotateX(-Math.PI / 2);
  const material = new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.25, side: THREE.DoubleSide });
  const leaf = new THREE.Mesh(geometry, material);
  leaf.castShadow = true;
  group.add(leaf);
  group.add(stroke([V(0, 0.09, 0), V(0.5, 0.09, 0), V(1.22, 0.09, 0)], '#afcf84', 0.012));
  for (const x of [0.3, 0.55, 0.8]) {
    for (const sign of [-1, 1]) {
      group.add(stroke([V(x, 0.09), V(x + 0.2, 0.09, sign * 0.22 * Math.sin(x / 1.28 * Math.PI))], '#98bf78', 0.007));
    }
  }
  return group;
}

function flowPath(points: THREE.Vector3[], color: string, count: number, kind: 'dot' | 'co2' | 'oxygen' | 'food' = 'dot') {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(points);
  const route = stroke(curve.getPoints(30), color, 0.011);
  // Transparent routes leave the scene readable when the particles are stopped.
  route.traverse(object => {
    if (object instanceof THREE.Mesh) {
      const material = object.material as THREE.MeshStandardMaterial;
      material.transparent = true;
      material.opacity = 0.32;
    }
  });
  group.add(route);
  const particles: THREE.Group[] = [];
  const body = matte(color, 0.34);
  const oxygen = matte('#e99184', 0.32);
  const carbon = matte('#7f8f9c', 0.4);
  const beadGeometry = new THREE.SphereGeometry(0.075, 14, 10);
  const foodGeometry = new THREE.BoxGeometry(0.115, 0.115, 0.115);
  for (let i = 0; i < count; i++) {
    const particle = new THREE.Group();
    if (kind === 'co2') {
      particle.add(new THREE.Mesh(beadGeometry, carbon));
      for (const sign of [-1, 1]) {
        const atom = new THREE.Mesh(beadGeometry, oxygen);
        atom.position.x = sign * 0.13;
        particle.add(atom);
      }
    } else if (kind === 'oxygen') {
      for (const sign of [-1, 1]) {
        const atom = new THREE.Mesh(beadGeometry, oxygen);
        atom.position.x = sign * 0.065;
        particle.add(atom);
      }
    } else particle.add(new THREE.Mesh(kind === 'food' ? foodGeometry : beadGeometry, body));
    particles.push(particle);
    group.add(particle);
  }
  return { group, curve, particles };
}

/** A cutaway potted plant uses discrete material flows, never a quantitative photosynthesis simulation. */
export function makeBiology(scene: THREE.Scene): SceneUpdate {
  const group = new THREE.Group();
  scene.add(group);
  const plant = new THREE.Group();
  group.add(plant);
  const terracotta = matte('#d79e85', 0.8);
  // The rear half of the pot and soil expose the root system at the front.
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.72, 0.9, 48, 1, true, Math.PI / 2, Math.PI), terracotta);
  pot.position.set(0, -1.28, 0);
  pot.castShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.91, 0.07, 12, 48, Math.PI), terracotta);
  rim.rotation.x = Math.PI / 2;
  rim.rotation.z = Math.PI;
  rim.position.y = -0.83;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.69, 0.72, 40, 1, false, Math.PI / 2, Math.PI), matte('#8d7661', 0.95));
  soil.position.set(0, -1.22, -0.005);
  const soilFace = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.72), new THREE.MeshStandardMaterial({ color: '#aa8d70', roughness: 1, transparent: true, opacity: 0.37, side: THREE.DoubleSide, depthWrite: false }));
  soilFace.position.set(0, -1.22, 0.02);
  plant.add(pot, rim, soil, soilFace);
  const rootMaterial = matte('#e8d3a2', 0.9);
  const rootPaths = [
    [V(0, -0.79, 0.13), V(-0.08, -1.15, 0.19), V(0.08, -1.63, 0.2)],
    [V(-0.04, -1.02, 0.2), V(-0.28, -1.25, 0.26), V(-0.52, -1.48, 0.29)],
    [V(0.01, -1.14, 0.21), V(0.32, -1.25, 0.24), V(0.51, -1.53, 0.28)],
    [V(-0.19, -1.18, 0.24), V(-0.46, -1.23, 0.31), V(-0.59, -1.35, 0.32)],
    [V(0.07, -1.43, 0.25), V(-0.15, -1.5, 0.3), V(-0.23, -1.63, 0.3)],
  ];
  rootPaths.forEach((points, index) => {
    const root = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 20, index === 0 ? 0.043 : 0.023, 8, false), rootMaterial);
    plant.add(root);
  });
  const stem = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, -0.83), V(0.05, -0.2), V(-0.04, 0.6), V(0.08, 1.36)]), 32, 0.057, 12, false), matte('#6f9e57'));
  stem.castShadow = true;
  plant.add(stem);
  const leafSizes = [1.08, 0.94, 0.94, 0.82, 0.67, 0.59];
  const leaves: THREE.Group[] = [];
  for (let index = 0; index < 6; index++) {
    const leaf = makeLeaf(index % 2 ? '#6aa765' : '#79b570', leafSizes[index], index % 2 ? -1 : 1, -0.15 + Math.floor(index / 2) * 0.57, index % 2 ? -0.08 : 0.08);
    plant.add(leaf);
    leaves.push(leaf);
  }
  const leafBaseRotation = leaves.map(item => item.rotation.z);
  // A few soil grains make the section tactile without obscuring the roots.
  const grainMaterial = matte('#c4a37b');
  for (let index = 0; index < 13; index++) {
    const grain = sphere(0.022 + (index % 3) * 0.007, grainMaterial, V(Math.sin(index * 7.2) * 0.6, -0.99 - (index % 4) * 0.15, 0.04));
    plant.add(grain);
  }

  const sunGroup = new THREE.Group();
  sunGroup.position.set(-2.8, 1.62, -0.55);
  const sunMaterial = new THREE.MeshStandardMaterial({ color: '#f5cb6d', emissive: '#f5c162', emissiveIntensity: 0.5, roughness: 0.6 });
  sunGroup.add(sphere(0.36, sunMaterial, V(0, 0)));
  const rays = new THREE.Group();
  for (let index = 0; index < 10; index++) {
    const angle = index / 10 * Math.PI * 2;
    rays.add(stroke([V(Math.cos(angle) * 0.46, Math.sin(angle) * 0.46), V(Math.cos(angle) * 0.6, Math.sin(angle) * 0.6)], '#e5b650', 0.025));
  }
  sunGroup.add(rays);
  group.add(sunGroup);
  const sunLabel = caption(group, '光能', V(-2.8, 2.35, -0.55), '#ac8538', 0.28);
  const photonFlow = flowPath([V(-2.45, 1.55, -0.5), V(-1.5, 1.4, -0.15), V(-0.35, 1, 0)], '#e6c45a', 4);
  const carbonFlow = flowPath([V(-3.1, 0.58, 0.65), V(-2, 0.32, 0.65), V(-0.62, 0.5, 0.28)], '#92a9b7', 3, 'co2');
  const waterFlow = flowPath([V(-2.5, -1.27, 0.6), V(-0.8, -1.35, 0.48), V(0, -0.8, 0.22), V(0.03, 0.7, 0.14)], '#6cb7df', 5);
  const oxygenFlow = flowPath([V(0.68, 0.7, 0.08), V(1.85, 1.06, 0.25), V(3.1, 1.25, 0.25)], '#e89a88', 3, 'oxygen');
  const foodFlow = flowPath([V(0.65, 0.5, 0.35), V(0.12, 0.17, 0.3), V(0.08, -0.65, 0.27), V(0.21, -1.38, 0.32)], '#d5b565', 4, 'food');
  const flows = [photonFlow, carbonFlow, waterFlow, oxygenFlow, foodFlow];
  flows.forEach(flow => group.add(flow.group));
  const carbonLabel = caption(group, '二氧化碳 CO₂', V(-2.55, 0.04, 0.95), '#6b8494', 0.29);
  const waterLabel = caption(group, '水 · 根部吸收', V(-2.33, -0.76, 1), '#5a9abd', 0.29);
  const oxygenLabel = caption(group, '氧气 O₂', V(2.7, 1.7, 0.4), '#c98270', 0.3);
  const foodLabel = caption(group, '有机物 · 运输与储存', V(2.05, -0.63, 0.9), '#ad9154', 0.28);
  const foodPointer = stroke([V(0.2, -0.4, 0.4), V(1.05, -0.58, 0.75)], '#c7af77', 0.012);
  group.add(foodPointer);

  const chloroplastGroup = new THREE.Group();
  chloroplastGroup.position.set(2.38, 0.4, 0);
  const cell = sphere(0.85, new THREE.MeshPhysicalMaterial({ color: '#c6e4b5', transparent: true, opacity: 0.24, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false }), V(0, 0));
  cell.scale.set(1.05, 0.69, 0.4);
  chloroplastGroup.add(cell);
  const chloroMaterial = new THREE.MeshStandardMaterial({ color: '#70a868', roughness: 0.4 });
  for (let index = 0; index < 5; index++) {
    const chloroplast = sphere(0.17, chloroMaterial, V((index % 3 - 1) * 0.38, (Math.floor(index / 3) - 0.5) * 0.42, 0.1));
    chloroplast.scale.set(1.25, 0.62, 0.6);
    chloroplast.rotation.z = index * 0.5;
    chloroplastGroup.add(chloroplast);
  }
  caption(chloroplastGroup, '叶绿体 · 吸收光能', V(0, 0.94, 0), '#608b57', 0.29);
  caption(chloroplastGroup, '叶片内部放大示意', V(0, -0.83, 0), '#8c9b86', 0.24);
  const magnifierConnector = stroke([V(0.65, 0.8, 0.12), V(1.48, 0.62, 0.08)], '#a7c596', 0.014);
  group.add(chloroplastGroup, magnifierConnector);
  const normalStatus = caption(group, '水 + 二氧化碳 → 有机物 + 氧气', V(0.3, 2.3, 0.3), '#6b925b', 0.29);
  const lightStatus = caption(group, '还受温度、CO₂等条件影响', V(0.3, 2.3, 0.3), '#6b925b', 0.28);
  const darkStatus = caption(group, '无光：光合作用停止，呼吸仍可进行', V(0.25, 2.3, 0.3), '#7f8c9e', 0.27);
  caption(group, '定性模型 · 不表示实际速率与产量', V(0, -1.73, 1.3), '#8b978c', 0.22);
  let motion = 0;

  return ({ parameter, step, playing }, _seconds, delta) => {
    if (playing) motion += safeDelta(delta);
    const light = THREE.MathUtils.clamp(parameter, 0, 100);
    const active = light > 0;
    sunMaterial.emissiveIntensity = active ? 0.25 + Math.min(light, 65) / 100 : 0;
    sunMaterial.color.set(active ? '#f5cb6d' : '#c8ced4');
    rays.visible = active;
    sunLabel.visible = step !== 0;
    photonFlow.group.visible = active && step >= 1;
    carbonFlow.group.visible = step !== 1;
    waterFlow.group.visible = step !== 1;
    oxygenFlow.group.visible = active && step >= 2;
    foodFlow.group.visible = active && step >= 2;
    carbonLabel.visible = step !== 1;
    waterLabel.visible = step !== 1;
    oxygenLabel.visible = step >= 2;
    foodLabel.visible = step >= 2;
    foodPointer.visible = step >= 2;
    chloroplastGroup.visible = magnifierConnector.visible = step === 1;
    normalStatus.visible = active && step === 2;
    lightStatus.visible = active && step === 3;
    darkStatus.visible = !active;
    flows.forEach((flow, flowIndex) => {
      flow.particles.forEach((particle, index) => {
        // No photosynthesis input/product flux is implied in darkness.
        particle.visible = active;
        if (!active || !flow.group.visible) return;
        const phase = unitPhase(motion * (flowIndex === 2 ? 0.11 : 0.14) + index / flow.particles.length);
        flow.curve.getPointAt(phase, particle.position);
        particle.rotation.y = motion * 0.4 + index;
      });
    });
    leaves.forEach((leaf, index) => {
      leaf.rotation.z = leafBaseRotation[index] + Math.sin(motion * 0.7 + index) * 0.014;
    });
  };
}
