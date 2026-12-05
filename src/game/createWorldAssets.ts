import * as THREE from 'three';

export const LANE_WIDTH = 2.6;
export const LANES = [-LANE_WIDTH, 0, LANE_WIDTH];
export const SEGMENT_LENGTH = 24;
export const NUM_SEGMENTS = 7;

export type ObstacleKind = 'log' | 'rock' | 'bush' | 'branch' | 'gap';
export type CollectibleKind = 'token' | 'envelope' | 'mysteryBox' | 'badge';

export interface ActiveObstacle {
  mesh: THREE.Group;
  kind: ObstacleKind;
  lane: number; // 0, 1, 2
  z: number;
  halfDepth: number;
}

export interface ActiveToken {
  mesh: THREE.Group;
  kind: CollectibleKind;
  points: number;
  lane: number;
  z: number;
  y: number;
  collected: boolean;
  collectAnim: number;
}

export interface WorldMaterials {
  grassMat: THREE.MeshStandardMaterial;
  grassDarkMat: THREE.MeshStandardMaterial;
  pathMat: THREE.MeshStandardMaterial;
  curbMat: THREE.MeshStandardMaterial;
  trunkMat: THREE.MeshStandardMaterial;
  leafMat: THREE.MeshStandardMaterial;
  leafLightMat: THREE.MeshStandardMaterial;
  rockMat: THREE.MeshStandardMaterial;
  petalMat: THREE.MeshStandardMaterial;
  flowerCenterMat: THREE.MeshBasicMaterial;
  waterMat: THREE.MeshStandardMaterial;
  tokenRingMat: THREE.MeshStandardMaterial;
  tokenCoreMat: THREE.MeshStandardMaterial;
  tokenGlowMat: THREE.MeshBasicMaterial;
  goldEnvelopeMat: THREE.MeshStandardMaterial;
  emeraldSealMat: THREE.MeshStandardMaterial;
  creamParcelMat: THREE.MeshStandardMaterial;
  ribbonGreenMat: THREE.MeshStandardMaterial;
}

export function createWorldMaterials(): WorldMaterials {
  return {
    grassMat: new THREE.MeshStandardMaterial({ color: 0x54b223, roughness: 0.88 }),
    grassDarkMat: new THREE.MeshStandardMaterial({ color: 0x3e9117, roughness: 0.9 }),
    pathMat: new THREE.MeshStandardMaterial({ color: 0xebdec2, roughness: 0.85 }),
    curbMat: new THREE.MeshStandardMaterial({ color: 0x86cf49, roughness: 0.72 }),
    trunkMat: new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 }),
    leafMat: new THREE.MeshStandardMaterial({ color: 0x2f871a, roughness: 0.78 }),
    leafLightMat: new THREE.MeshStandardMaterial({ color: 0x5cc42b, roughness: 0.75 }),
    rockMat: new THREE.MeshStandardMaterial({ color: 0x8b9499, roughness: 0.85 }),
    petalMat: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }),
    flowerCenterMat: new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    waterMat: new THREE.MeshStandardMaterial({
      color: 0x2ea8e6,
      roughness: 0.15,
      metalness: 0.2,
    }),
    tokenRingMat: new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xd97706,
      emissiveIntensity: 0.5,
      roughness: 0.2,
      metalness: 0.75,
    }),
    tokenCoreMat: new THREE.MeshStandardMaterial({
      color: 0x7ef538,
      emissive: 0x39b80d,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.35,
    }),
    tokenGlowMat: new THREE.MeshBasicMaterial({
      color: 0x9cf03a,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }),
    goldEnvelopeMat: new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xb45309,
      emissiveIntensity: 0.42,
      roughness: 0.24,
      metalness: 0.7,
    }),
    emeraldSealMat: new THREE.MeshStandardMaterial({
      color: 0x52c41a,
      emissive: 0x2f850a,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.25,
    }),
    creamParcelMat: new THREE.MeshStandardMaterial({
      color: 0xfff8e7,
      emissive: 0xd6c49d,
      emissiveIntensity: 0.25,
      roughness: 0.35,
      metalness: 0.12,
    }),
    ribbonGreenMat: new THREE.MeshStandardMaterial({
      color: 0x6ce024,
      emissive: 0x368c0b,
      emissiveIntensity: 0.45,
      roughness: 0.28,
      metalness: 0.2,
    }),
  };
}

export function createSkyDome(): THREE.Mesh {
  const skyGeo = new THREE.SphereGeometry(220, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x0b73e3) },
      midColor: { value: new THREE.Color(0x4eb1ff) },
      bottomColor: { value: new THREE.Color(0xdaf2ff) },
      sunDir: { value: new THREE.Vector3(-0.65, 0.48, -0.58).normalize() },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 bottomColor;
      uniform vec3 sunDir;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(bottomColor, midColor, smoothstep(0.0, 0.32, h));
        col = mix(col, topColor, smoothstep(0.28, 0.9, h));
        float sunAmt = max(dot(dir, sunDir), 0.0);
        col += vec3(1.0, 0.95, 0.78) * pow(sunAmt, 24.0) * 0.55;
        col += vec3(1.0, 0.98, 0.9) * pow(sunAmt, 140.0) * 0.85;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(skyGeo, skyMat);
}

export function createCloudsGroup(): THREE.Group {
  const clouds = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0,
  });
  const puffGeo = new THREE.SphereGeometry(1, 12, 10);

  for (let i = 0; i < 14; i++) {
    const c = new THREE.Group();
    const puffs = 3 + (i % 3);
    for (let p = 0; p < puffs; p++) {
      const m = new THREE.Mesh(puffGeo, cloudMat);
      const scale = 2.6 + Math.random() * 2.4;
      m.scale.set(scale * 1.4, scale * 0.85, scale);
      m.position.set((p - puffs / 2) * 3.1, (p % 2) * 0.9, (Math.random() - 0.5) * 1.8);
      c.add(m);
    }
    c.position.set(
      (Math.random() - 0.5) * 130,
      24 + Math.random() * 18,
      -25 - i * 14
    );
    clouds.add(c);
  }
  return clouds;
}

function createDaisyCluster(mats: WorldMaterials): THREE.Group {
  const grp = new THREE.Group();
  const petalGeo = new THREE.SphereGeometry(0.11, 6, 5);
  const centerGeo = new THREE.SphereGeometry(0.08, 6, 5);

  for (let f = 0; f < 3; f++) {
    const flower = new THREE.Group();
    flower.position.set((f - 1) * 0.32, 0.14 + (f % 2) * 0.05, (f % 2) * 0.24 - 0.12);
    for (let p = 0; p < 5; p++) {
      const ang = (p / 5) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, mats.petalMat);
      petal.position.set(Math.cos(ang) * 0.12, 0, Math.sin(ang) * 0.12);
      petal.scale.set(1.1, 0.35, 0.7);
      flower.add(petal);
    }
    const center = new THREE.Mesh(centerGeo, mats.flowerCenterMat);
    center.scale.set(1, 0.65, 1);
    flower.add(center);
    grp.add(flower);
  }
  return grp;
}

function createTree(mats: WorldMaterials, scale = 1): THREE.Group {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 2.8, 8), mats.trunkMat);
  trunk.position.y = 1.4;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.45, 10, 8), mats.leafMat);
  c1.position.set(0, 3.2, 0);
  c1.castShadow = true;
  tree.add(c1);

  const c2 = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), mats.leafLightMat);
  c2.position.set(0.65, 4.1, 0.25);
  c2.castShadow = true;
  tree.add(c2);

  const c3 = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 8), mats.leafLightMat);
  c3.position.set(-0.6, 3.9, -0.2);
  c3.castShadow = true;
  tree.add(c3);

  tree.scale.setScalar(scale);
  return tree;
}

export function createTrackSegment(mats: WorldMaterials, zStart: number): THREE.Group {
  const seg = new THREE.Group();
  seg.position.z = zStart;

  // Wide lush green meadow ground
  const meadowGeo = new THREE.PlaneGeometry(80, SEGMENT_LENGTH);
  const meadow = new THREE.Mesh(meadowGeo, mats.grassMat);
  meadow.rotation.x = -Math.PI / 2;
  meadow.position.set(0, 0, -SEGMENT_LENGTH / 2);
  meadow.receiveShadow = true;
  seg.add(meadow);

  // Subtle alternating darker grass strips on sides for strong sense of speed!
  const stripGeo = new THREE.PlaneGeometry(7.5, SEGMENT_LENGTH / 2);
  const stripL = new THREE.Mesh(stripGeo, mats.grassDarkMat);
  stripL.rotation.x = -Math.PI / 2;
  stripL.position.set(-8.6, 0.01, -SEGMENT_LENGTH * 0.25);
  stripL.receiveShadow = true;
  seg.add(stripL);

  const stripR = new THREE.Mesh(stripGeo, mats.grassDarkMat);
  stripR.rotation.x = -Math.PI / 2;
  stripR.position.set(8.6, 0.01, -SEGMENT_LENGTH * 0.75);
  stripR.receiveShadow = true;
  seg.add(stripR);

  // 3-lane Garden Track Path
  const pathGeo = new THREE.BoxGeometry(LANE_WIDTH * 3 + 0.9, 0.08, SEGMENT_LENGTH);
  const path = new THREE.Mesh(pathGeo, mats.pathMat);
  path.position.set(0, 0.01, -SEGMENT_LENGTH / 2);
  path.receiveShadow = true;
  seg.add(path);

  // Subtle lane divider grass/moss lines
  const divGeo = new THREE.BoxGeometry(0.14, 0.09, SEGMENT_LENGTH);
  [-LANE_WIDTH / 2, LANE_WIDTH / 2].forEach((x) => {
    const div = new THREE.Mesh(divGeo, mats.curbMat);
    div.position.set(x, 0.015, -SEGMENT_LENGTH / 2);
    div.receiveShadow = true;
    seg.add(div);
  });

  // Raised green garden borders
  const borderGeo = new THREE.BoxGeometry(0.45, 0.22, SEGMENT_LENGTH);
  [-(LANE_WIDTH * 1.5 + 0.55), LANE_WIDTH * 1.5 + 0.55].forEach((x) => {
    const border = new THREE.Mesh(borderGeo, mats.curbMat);
    border.position.set(x, 0.09, -SEGMENT_LENGTH / 2);
    border.castShadow = true;
    border.receiveShadow = true;
    seg.add(border);
  });

  // Scenery: Trees & White Daisy Flowers flanking the track
  for (let i = 0; i < 3; i++) {
    const zPos = -3.5 - i * 7.8;
    const tL = createTree(mats, 0.85 + (i % 2) * 0.28);
    tL.position.set(-7.4 - (i % 2) * 2.2, 0, zPos);
    seg.add(tL);

    const tR = createTree(mats, 0.92 + ((i + 1) % 2) * 0.25);
    tR.position.set(7.4 + ((i + 1) % 2) * 2.2, 0, zPos - 2.2);
    seg.add(tR);

    const dL = createDaisyCluster(mats);
    dL.position.set(-5.2 - (i % 2) * 0.7, 0, zPos + 1.4);
    seg.add(dL);

    const dR = createDaisyCluster(mats);
    dR.position.set(5.2 + (i % 2) * 0.7, 0, zPos - 0.8);
    seg.add(dR);
  }

  return seg;
}

export function createObstacleMesh(kind: ObstacleKind, mats: WorldMaterials): THREE.Group {
  const grp = new THREE.Group();

  if (kind === 'log') {
    const log = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.44, 2.25, 12),
      mats.trunkMat
    );
    log.rotation.z = Math.PI / 2;
    log.position.y = 0.44;
    log.castShadow = true;
    log.receiveShadow = true;
    grp.add(log);

    // Moss cap on log
    const moss = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 8, 6),
      mats.leafLightMat
    );
    moss.position.set(-0.45, 0.75, 0);
    moss.scale.set(1.4, 0.45, 0.8);
    grp.add(moss);
  } else if (kind === 'rock') {
    const r1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), mats.rockMat);
    r1.position.set(0, 0.48, 0);
    r1.scale.set(1.25, 0.85, 0.95);
    r1.castShadow = true;
    r1.receiveShadow = true;
    grp.add(r1);

    const r2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), mats.rockMat);
    r2.position.set(0.55, 0.3, 0.15);
    r2.castShadow = true;
    grp.add(r2);
  } else if (kind === 'bush') {
    const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), mats.leafMat);
    b1.position.set(0, 0.56, 0);
    b1.scale.set(1.3, 0.95, 1.0);
    b1.castShadow = true;
    grp.add(b1);

    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 7), mats.leafLightMat);
    b2.position.set(-0.55, 0.42, 0.1);
    b2.castShadow = true;
    grp.add(b2);

    const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 7), mats.leafLightMat);
    b3.position.set(0.55, 0.42, -0.1);
    b3.castShadow = true;
    grp.add(b3);

    // Small white blossoms on bush
    const f1 = createDaisyCluster(mats);
    f1.position.set(0, 0.98, 0.25);
    f1.scale.setScalar(0.8);
    grp.add(f1);
  } else if (kind === 'branch') {
    // Low overhead tree branch archway — SLIDE UNDER!
    const postGeo = new THREE.CylinderGeometry(0.14, 0.18, 2.3, 8);
    const postL = new THREE.Mesh(postGeo, mats.trunkMat);
    postL.position.set(-1.12, 1.15, 0);
    postL.castShadow = true;
    grp.add(postL);

    const postR = new THREE.Mesh(postGeo, mats.trunkMat);
    postR.position.set(1.12, 1.15, 0);
    postR.castShadow = true;
    grp.add(postR);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.26, 2.65, 10),
      mats.trunkMat
    );
    beam.rotation.z = Math.PI / 2;
    beam.position.set(0, 1.65, 0);
    beam.castShadow = true;
    grp.add(beam);

    // Leafy foliage hanging above y=1.35 (plenty of slide room underneath!)
    const fL = new THREE.Mesh(new THREE.SphereGeometry(0.58, 8, 7), mats.leafMat);
    fL.position.set(-0.55, 2.0, 0);
    fL.scale.set(1.2, 0.85, 0.9);
    fL.castShadow = true;
    grp.add(fL);

    const fR = new THREE.Mesh(new THREE.SphereGeometry(0.62, 8, 7), mats.leafLightMat);
    fR.position.set(0.45, 2.05, 0);
    fR.scale.set(1.25, 0.88, 0.9);
    fR.castShadow = true;
    grp.add(fR);
  } else {
    // 'gap' — garden water stream crossing a lane (jump over or switch lanes!)
    const trench = new THREE.Mesh(
      new THREE.BoxGeometry(LANE_WIDTH - 0.18, 0.14, 2.35),
      mats.waterMat
    );
    trench.position.set(0, 0.04, 0);
    trench.receiveShadow = true;
    grp.add(trench);

    const rimGeo = new THREE.BoxGeometry(LANE_WIDTH - 0.12, 0.16, 0.22);
    const rimFront = new THREE.Mesh(rimGeo, mats.trunkMat);
    rimFront.position.set(0, 0.07, 1.2);
    grp.add(rimFront);

    const rimBack = new THREE.Mesh(rimGeo, mats.trunkMat);
    rimBack.position.set(0, 0.07, -1.2);
    grp.add(rimBack);
  }

  return grp;
}

export function getCollectiblePoints(kind: CollectibleKind): number {
  switch (kind) {
    case 'envelope':
      return 50;
    case 'mysteryBox':
      return 65;
    case 'badge':
      return 80;
    default:
      return 25;
  }
}

export function createMysteryTokenMesh(
  mats: WorldMaterials,
  kind: CollectibleKind = 'token'
): THREE.Group {
  const grp = new THREE.Group();

  // Soft translucent glow aura around every collectible
  const aura = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), mats.tokenGlowMat);
  grp.add(aura);

  if (kind === 'envelope') {
    // Golden Secret Envelope with Emerald Wax Seal
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.08), mats.goldEnvelopeMat);
    body.castShadow = true;
    grp.add(body);

    const flap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.24, 3), mats.goldEnvelopeMat);
    flap.rotation.z = Math.PI;
    flap.rotation.y = Math.PI / 6;
    flap.scale.set(1.25, 1, 0.22);
    flap.position.set(0, 0.08, 0.05);
    grp.add(flap);

    const waxSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 14), mats.emeraldSealMat);
    waxSeal.rotation.x = Math.PI / 2;
    waxSeal.position.set(0, -0.02, 0.07);
    grp.add(waxSeal);
  } else if (kind === 'mysteryBox') {
    // Mysterious Floating Satin-Wrapped Object with Green Ribbon Bow
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.46), mats.creamParcelMat);
    cube.castShadow = true;
    grp.add(cube);

    const ribA = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.44, 0.1), mats.ribbonGreenMat);
    grp.add(ribA);

    const ribB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.44, 0.49), mats.ribbonGreenMat);
    grp.add(ribB);

    const bowL = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 8, 14), mats.ribbonGreenMat);
    bowL.position.set(-0.1, 0.26, 0);
    bowL.rotation.y = Math.PI / 2;
    grp.add(bowL);

    const bowR = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 8, 14), mats.ribbonGreenMat);
    bowR.position.set(0.1, 0.26, 0);
    bowR.rotation.y = Math.PI / 2;
    grp.add(bowR);
  } else if (kind === 'badge') {
    // Special Discovery Badge: Gleaming Emerald & Gold Star Emblem
    const shield = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.08, 6),
      mats.emeraldSealMat
    );
    shield.rotation.x = Math.PI / 2;
    shield.castShadow = true;
    grp.add(shield);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.05, 8, 24), mats.goldEnvelopeMat);
    grp.add(rim);

    const starCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mats.goldEnvelopeMat);
    starCore.position.z = 0.05;
    grp.add(starCore);
  } else {
    // Glowing Green Mystery Token (emerald prism inside luminous halo ring)
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.06, 10, 22),
      mats.ribbonGreenMat
    );
    outerRing.castShadow = true;
    grp.add(outerRing);

    const innerCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.23, 0),
      mats.tokenCoreMat
    );
    grp.add(innerCore);
  }

  return grp;
}
