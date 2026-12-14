import * as THREE from 'three';
import type { Bracelet3DConfig, CharmType, MetalFinish, StoneColor } from '../../types';

export const METAL_PALETTE: Record<
  MetalFinish,
  { label: string; color: number; hex: string; roughness: number; metalness: number }
> = {
  gold: {
    label: '18K Gold',
    color: 0xe7c16a,
    hex: '#E7C16A',
    roughness: 0.16,
    metalness: 0.94,
  },
  'rose-gold': {
    label: 'Rose Gold',
    color: 0xd99b93,
    hex: '#D99B93',
    roughness: 0.17,
    metalness: 0.92,
  },
  silver: {
    label: 'Sterling Silver',
    color: 0xe2e8f0,
    hex: '#E2E8F0',
    roughness: 0.14,
    metalness: 0.96,
  },
  'obsidian-metal': {
    label: 'Black Rhodium',
    color: 0x333642,
    hex: '#333642',
    roughness: 0.25,
    metalness: 0.88,
  },
};

export const STONE_PALETTE: Record<
  StoneColor,
  { label: string; color: number; hex: string; roughness: number; iridescence: number; transmission: number }
> = {
  'rose-quartz': {
    label: 'Rose Quartz',
    color: 0xe6b1ba,
    hex: '#E6B1BA',
    roughness: 0.12,
    iridescence: 0.25,
    transmission: 0.18,
  },
  'freshwater-pearl': {
    label: 'Freshwater Pearl',
    color: 0xf9f3ea,
    hex: '#F9F3EA',
    roughness: 0.14,
    iridescence: 0.78,
    transmission: 0.0,
  },
  obsidian: {
    label: 'Matte Obsidian',
    color: 0x202127,
    hex: '#202127',
    roughness: 0.36,
    iridescence: 0.08,
    transmission: 0.0,
  },
  'emerald-jade': {
    label: 'Emerald Jade',
    color: 0x38866c,
    hex: '#38866C',
    roughness: 0.15,
    iridescence: 0.18,
    transmission: 0.14,
  },
  amethyst: {
    label: 'Crystal Amethyst',
    color: 0x9c7cd6,
    hex: '#9C7CD6',
    roughness: 0.1,
    iridescence: 0.3,
    transmission: 0.24,
  },
  champagne: {
    label: 'Champagne Citrine',
    color: 0xe8cfa0,
    hex: '#E8CFA0',
    roughness: 0.12,
    iridescence: 0.35,
    transmission: 0.15,
  },
};

function createMetalMaterial(metal: MetalFinish): THREE.MeshPhysicalMaterial {
  const spec = METAL_PALETTE[metal];
  return new THREE.MeshPhysicalMaterial({
    color: spec.color,
    metalness: spec.metalness,
    roughness: spec.roughness,
    clearcoat: 0.4,
    clearcoatRoughness: 0.1,
    reflectivity: 1.0,
  });
}

function createStoneMaterial(stone: StoneColor): THREE.MeshPhysicalMaterial {
  const spec = STONE_PALETTE[stone];
  return new THREE.MeshPhysicalMaterial({
    color: spec.color,
    metalness: 0.04,
    roughness: spec.roughness,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
    iridescence: spec.iridescence,
    iridescenceIOR: 1.35,
    transmission: spec.transmission,
    thickness: 0.45,
  });
}

function createCharmMesh(
  charm: CharmType,
  metalMat: THREE.MeshPhysicalMaterial,
  stoneMat: THREE.MeshPhysicalMaterial
): THREE.Group | null {
  if (charm === 'none') return null;

  const group = new THREE.Group();

  // Bail ring connecting charm to bracelet
  const bailGeo = new THREE.TorusGeometry(0.065, 0.016, 14, 28);
  const bail = new THREE.Mesh(bailGeo, metalMat);
  bail.castShadow = true;
  group.add(bail);

  if (charm === 'pearl-drop') {
    const capGeo = new THREE.ConeGeometry(0.06, 0.07, 16);
    const cap = new THREE.Mesh(capGeo, metalMat);
    cap.position.y = -0.09;
    group.add(cap);

    const dropGeo = new THREE.SphereGeometry(0.115, 32, 32);
    dropGeo.scale(0.92, 1.18, 0.92);
    const drop = new THREE.Mesh(dropGeo, stoneMat);
    drop.position.y = -0.2;
    drop.castShadow = true;
    group.add(drop);
  } else if (charm === 'heart') {
    const x = 0;
    const y = 0;
    const heartShape = new THREE.Shape();
    heartShape.moveTo(x, y + 0.06);
    heartShape.bezierCurveTo(x, y + 0.12, x - 0.11, y + 0.12, x - 0.11, y + 0.03);
    heartShape.bezierCurveTo(x - 0.11, y - 0.04, x - 0.04, y - 0.09, x, y - 0.14);
    heartShape.bezierCurveTo(x + 0.04, y - 0.09, x + 0.11, y - 0.04, x + 0.11, y + 0.03);
    heartShape.bezierCurveTo(x + 0.11, y + 0.12, x, y + 0.12, x, y + 0.06);

    const extrude = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.018,
      bevelThickness: 0.018,
    });
    extrude.center();
    const heartMesh = new THREE.Mesh(extrude, metalMat);
    heartMesh.position.y = -0.18;
    heartMesh.castShadow = true;
    group.add(heartMesh);
  } else if (charm === 'star') {
    const starShape = new THREE.Shape();
    const spikes = 5;
    const outerRadius = 0.135;
    const innerRadius = 0.058;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = (i * Math.PI) / spikes - Math.PI / 2;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) starShape.moveTo(px, py);
      else starShape.lineTo(px, py);
    }
    starShape.closePath();

    const extrude = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.015,
      bevelThickness: 0.015,
    });
    extrude.center();
    const starMesh = new THREE.Mesh(extrude, metalMat);
    starMesh.position.y = -0.18;
    starMesh.castShadow = true;
    group.add(starMesh);
  } else if (charm === 'solitaire') {
    const bezelGeo = new THREE.TorusGeometry(0.1, 0.025, 16, 32);
    const bezel = new THREE.Mesh(bezelGeo, metalMat);
    bezel.position.y = -0.17;
    group.add(bezel);

    const gemGeo = new THREE.OctahedronGeometry(0.092, 1);
    gemGeo.scale(1, 1, 0.65);
    const gem = new THREE.Mesh(gemGeo, stoneMat);
    gem.position.y = -0.17;
    gem.castShadow = true;
    group.add(gem);
  }

  return group;
}

class HelixRingCurve extends THREE.Curve<THREE.Vector3> {
  private majorRadius: number;
  private minorRadius: number;
  private twists: number;
  private phase: number;

  constructor(majorRadius: number, minorRadius: number, twists: number, phase: number) {
    super();
    this.majorRadius = majorRadius;
    this.minorRadius = minorRadius;
    this.twists = twists;
    this.phase = phase;
  }

  getPoint(t: number, optionalTarget = new THREE.Vector3()): THREE.Vector3 {
    const angle = t * Math.PI * 2;
    const twistAngle = angle * this.twists + this.phase;
    const r = this.majorRadius + Math.cos(twistAngle) * this.minorRadius;
    const y = Math.sin(twistAngle) * this.minorRadius;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    return optionalTarget.set(x, y, z);
  }
}

export function buildBraceletGroup(config: Bracelet3DConfig): THREE.Group {
  const root = new THREE.Group();
  const metalMat = createMetalMaterial(config.metal);
  const stoneMat = createStoneMaterial(config.stone);

  const wristRadius = 1.22;

  if (config.style === 'beaded') {
    // Subtle inner thread ring
    const coreRing = new THREE.Mesh(
      new THREE.TorusGeometry(wristRadius, 0.025, 12, 64),
      metalMat
    );
    coreRing.rotation.x = Math.PI / 2;
    root.add(coreRing);

    const beadCount = 22;
    const beadGeo = new THREE.SphereGeometry(0.165, 32, 32);
    const spacerGeo = new THREE.TorusGeometry(0.11, 0.028, 14, 24);
    const accentBeadGeo = new THREE.SphereGeometry(0.115, 24, 24);

    for (let i = 0; i < beadCount; i++) {
      const angle = (i / beadCount) * Math.PI * 2;
      const x = Math.cos(angle) * wristRadius;
      const z = Math.sin(angle) * wristRadius;

      // Every 4th bead is an elevated gold/silver accent bead for visual rhythm
      const isAccent = i % 4 === 0;
      const mesh = new THREE.Mesh(
        isAccent ? accentBeadGeo : beadGeo,
        isAccent ? metalMat : stoneMat
      );
      mesh.position.set(x, 0, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);

      // Add thin metallic rondelle spacer on alternating joints
      if (i % 2 === 1) {
        const spacerAngle = angle + Math.PI / beadCount;
        const spacer = new THREE.Mesh(spacerGeo, metalMat);
        spacer.position.set(
          Math.cos(spacerAngle) * wristRadius,
          0,
          Math.sin(spacerAngle) * wristRadius
        );
        spacer.lookAt(
          Math.cos(spacerAngle + 0.05) * wristRadius,
          0,
          Math.sin(spacerAngle + 0.05) * wristRadius
        );
        root.add(spacer);
      }
    }

    const charm = createCharmMesh(config.charm, metalMat, stoneMat);
    if (charm) {
      charm.position.set(0, -0.1, wristRadius + 0.04);
      root.add(charm);
    }
  } else if (config.style === 'twisted-bangle') {
    const strands = 3;
    for (let s = 0; s < strands; s++) {
      const curve = new HelixRingCurve(
        wristRadius,
        0.055,
        8,
        (s * Math.PI * 2) / strands
      );
      const tubeGeo = new THREE.TubeGeometry(curve, 180, 0.056, 16, true);
      const tube = new THREE.Mesh(tubeGeo, metalMat);
      tube.castShadow = true;
      tube.receiveShadow = true;
      root.add(tube);
    }

    // Dual gemstone bezel accents on top of the bangle
    const bezelOffsets = [-0.22, 0.22];
    for (const offset of bezelOffsets) {
      const angle = Math.PI / 2 + offset;
      const bx = Math.cos(angle) * (wristRadius + 0.06);
      const bz = Math.sin(angle) * (wristRadius + 0.06);

      const bezel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.12, 0.08, 24),
        metalMat
      );
      bezel.position.set(bx, 0, bz);
      bezel.rotation.z = Math.PI / 2;
      bezel.rotation.y = -angle;
      root.add(bezel);

      const stone = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 24), stoneMat);
      stone.scale.set(1, 0.65, 1);
      stone.position.set(
        Math.cos(angle) * (wristRadius + 0.1),
        0,
        Math.sin(angle) * (wristRadius + 0.1)
      );
      stone.castShadow = true;
      root.add(stone);
    }

    const charm = createCharmMesh(config.charm, metalMat, stoneMat);
    if (charm) {
      charm.position.set(0, -0.06, -wristRadius - 0.02);
      root.add(charm);
    }
  } else if (config.style === 'charm-chain') {
    const linkCount = 20;
    const linkGeo = new THREE.TorusGeometry(0.155, 0.036, 14, 30);
    linkGeo.scale(1.32, 0.78, 1);

    for (let i = 0; i < linkCount; i++) {
      const angle = (i / linkCount) * Math.PI * 2;
      const link = new THREE.Mesh(linkGeo, metalMat);
      link.position.set(Math.cos(angle) * wristRadius, 0, Math.sin(angle) * wristRadius);
      link.rotation.y = -angle + Math.PI / 2;
      link.rotation.x = i % 2 === 0 ? 0.45 : -0.45;
      link.castShadow = true;
      root.add(link);
    }

    // Center statement charm + 2 subtle side charms
    const mainCharm = createCharmMesh(
      config.charm === 'none' ? 'star' : config.charm,
      metalMat,
      stoneMat
    );
    if (mainCharm) {
      mainCharm.position.set(0, -0.08, wristRadius + 0.05);
      root.add(mainCharm);
    }

    const sideBeadAngles = [Math.PI / 2 - 0.55, Math.PI / 2 + 0.55];
    for (const ang of sideBeadAngles) {
      const miniCharm = createCharmMesh('pearl-drop', metalMat, stoneMat);
      if (miniCharm) {
        miniCharm.scale.setScalar(0.7);
        miniCharm.position.set(
          Math.cos(ang) * (wristRadius + 0.04),
          -0.05,
          Math.sin(ang) * (wristRadius + 0.04)
        );
        root.add(miniCharm);
      }
    }
  } else if (config.style === 'fairy-tide') {
    // Dusty-pink fabric band with scalloped ivory lace, pearls and tiny ribbon details.
    const fabricMat = new THREE.MeshPhysicalMaterial({ color: 0xd98fa7, roughness: 0.88, sheen: 0.55, sheenColor: 0xf6dce5 });
    const laceMat = new THREE.MeshStandardMaterial({ color: 0xf4eee8, roughness: 0.82 });
    const pearlMat = new THREE.MeshPhysicalMaterial({ color: 0xfff4e8, roughness: 0.16, clearcoat: 0.85, iridescence: 0.55 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(wristRadius, 0.135, 18, 144), fabricMat);
    band.rotation.x = Math.PI / 2;
    band.castShadow = true;
    root.add(band);
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const lace = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), laceMat);
      lace.scale.set(1, 0.72, 0.7);
      lace.position.set(Math.cos(a) * (wristRadius + 0.105), 0.075, Math.sin(a) * (wristRadius + 0.105));
      root.add(lace);
    }
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * 0.18 + (i / 8) * Math.PI * 0.64;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(i === 4 ? 0.09 : 0.07, 20, 16), pearlMat);
      pearl.position.set(Math.cos(a) * (wristRadius + 0.13), 0.16, Math.sin(a) * (wristRadius + 0.13));
      pearl.castShadow = true;
      root.add(pearl);
    }
    // Two soft ribbon loops at the front.
    for (const side of [-1, 1]) {
      const loop = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 14), fabricMat);
      loop.scale.set(1.45, 0.55, 0.72);
      loop.position.set(side * 0.14, 0.18, wristRadius + 0.08);
      loop.rotation.y = side * 0.38;
      root.add(loop);
    }
    const centerPearl = new THREE.Mesh(new THREE.SphereGeometry(0.065, 20, 16), pearlMat);
    centerPearl.position.set(0, 0.2, wristRadius + 0.17);
    root.add(centerPearl);
  } else if (config.style === 'dottie') {
    // Soft ivory fabric bracelet with evenly spaced black polka dots.
    const fabricMat = new THREE.MeshPhysicalMaterial({ color: 0xf4f0e5, roughness: 0.9, sheen: 0.35 });
    const dotMat = new THREE.MeshStandardMaterial({ color: 0x242329, roughness: 0.72 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(wristRadius, 0.145, 20, 144), fabricMat);
    band.rotation.x = Math.PI / 2;
    band.castShadow = true;
    root.add(band);
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2;
      for (const y of [-0.075, 0.015, 0.105]) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.027, 10, 8), dotMat);
        dot.position.set(Math.cos(a) * (wristRadius + 0.132), y, Math.sin(a) * (wristRadius + 0.132));
        root.add(dot);
      }
    }
  } else if (config.style === 'rose-blossom') {
    // Pink satin-like band with pearl accents and two dimensional flower ornaments.
    const fabricMat = new THREE.MeshPhysicalMaterial({ color: 0xd98da2, roughness: 0.68, sheen: 0.7, sheenColor: 0xffdce5 });
    const petalMat = new THREE.MeshPhysicalMaterial({ color: 0xf2a9b8, roughness: 0.42, clearcoat: 0.35 });
    const pearlMat = new THREE.MeshPhysicalMaterial({ color: 0xfff0dc, roughness: 0.14, clearcoat: 0.9, iridescence: 0.62 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(wristRadius, 0.13, 18, 144), fabricMat);
    band.rotation.x = Math.PI / 2;
    band.castShadow = true;
    root.add(band);
    for (let i = 0; i < 13; i++) {
      const a = Math.PI * 0.12 + (i / 12) * Math.PI * 0.76;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(i % 3 === 0 ? 0.082 : 0.061, 18, 14), pearlMat);
      pearl.position.set(Math.cos(a) * (wristRadius + 0.13), 0.16, Math.sin(a) * (wristRadius + 0.13));
      root.add(pearl);
    }
    const flower = (x: number, z: number, scale: number) => {
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.105 * scale, 16, 12), petalMat);
        petal.scale.set(0.72, 0.34, 1.35);
        petal.position.set(x + Math.cos(a) * 0.095 * scale, 0.19, z + Math.sin(a) * 0.095 * scale);
        petal.rotation.y = -a;
        root.add(petal);
      }
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.045 * scale, 16, 12), pearlMat);
      center.position.set(x, 0.225, z);
      root.add(center);
    };
    flower(-0.28, wristRadius + 0.12, 0.9);
    flower(0.28, wristRadius + 0.12, 0.62);
  } else {
    // braided-silk: woven silk cord + curved engraved metal bar + flanking beads
    const cordMat = new THREE.MeshStandardMaterial({
      color: config.stone === 'obsidian' ? 0x1e2026 : 0xb8868e,
      roughness: 0.72,
      metalness: 0.05,
    });

    for (let s = 0; s < 2; s++) {
      const curve = new HelixRingCurve(wristRadius, 0.042, 14, s * Math.PI);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.048, 12, true), cordMat);
      tube.castShadow = true;
      root.add(tube);
    }

    // Curved engraved metal plate spanning front arc
    const plateGeo = new THREE.TorusGeometry(wristRadius + 0.015, 0.09, 16, 36, 0.88);
    const plate = new THREE.Mesh(plateGeo, metalMat);
    plate.rotation.x = Math.PI / 2;
    plate.rotation.z = -0.44 + Math.PI / 2;
    plate.scale.set(1, 1, 0.72);
    plate.castShadow = true;
    root.add(plate);

    // Flanking gemstone beads on both sides of the bar
    const sideAngles = [Math.PI / 2 - 0.54, Math.PI / 2 + 0.54];
    for (const ang of sideAngles) {
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.135, 24, 24), stoneMat);
      gem.position.set(Math.cos(ang) * wristRadius, 0, Math.sin(ang) * wristRadius);
      gem.castShadow = true;
      root.add(gem);
    }

    const charm = createCharmMesh(config.charm, metalMat, stoneMat);
    if (charm) {
      charm.position.set(0, -0.09, wristRadius + 0.05);
      root.add(charm);
    }
  }

  // Slight natural presentation tilt
  root.rotation.x = 0.42;
  root.rotation.z = -0.14;
  return root;
}

export function disposeObject3D(object: THREE.Object3D): void {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => m.dispose());
      } else if (child.material) {
        child.material.dispose();
      }
    }
  });
}
