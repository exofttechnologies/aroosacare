import * as THREE from 'three';

export interface PandaRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  leftEar: THREE.Mesh;
  rightEar: THREE.Mesh;
  leftEye: THREE.Group;
  rightEye: THREE.Group;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
  smileMesh: THREE.Mesh;
  surprisedMouth: THREE.Mesh;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  scarfTailL: THREE.Mesh;
  scarfTailR: THREE.Mesh;
  shadowBlob: THREE.Mesh;
}

export interface PandaAnimState {
  mode: 'welcome' | 'running' | 'discovery' | 'crashed' | 'celebrate';
  runPhase: number;
  speedRatio: number;
  y: number;
  isGrounded: boolean;
  isSliding: boolean;
  laneTilt: number; // -1..1
  landSquash: number; // 0..1
  collectPop: number; // 0..1
  crashTime: number;
  blinkTimer: number;
}

export function createPandaRig(): PandaRig {
  const root = new THREE.Group();

  // Materials matching the reference poster's warm cream-white fur, charcoal patches & vibrant green satin scarf
  const creamFurMat = new THREE.MeshStandardMaterial({
    color: 0xfbf4e6,
    roughness: 0.72,
    metalness: 0.02,
  });
  const blackFurMat = new THREE.MeshStandardMaterial({
    color: 0x1b1f25,
    roughness: 0.75,
    metalness: 0.04,
  });
  const pawPadMat = new THREE.MeshStandardMaterial({
    color: 0x333840,
    roughness: 0.65,
  });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.25,
  });
  const irisMat = new THREE.MeshPhysicalMaterial({
    color: 0x1c1108,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const noseMat = new THREE.MeshPhysicalMaterial({
    color: 0x111317,
    roughness: 0.14,
    clearcoat: 0.9,
  });
  const blushMat = new THREE.MeshBasicMaterial({
    color: 0xff9b8f,
    transparent: true,
    opacity: 0.4,
  });
  const greenScarfMat = new THREE.MeshStandardMaterial({
    color: 0x62cc1b,
    roughness: 0.34,
    metalness: 0.08,
  });
  const greenScarfDarkMat = new THREE.MeshStandardMaterial({
    color: 0x3e960d,
    roughness: 0.4,
    metalness: 0.06,
  });

  // Ground contact shadow under Panda (stays at y=0.02 even while jumping)
  const shadowGeo = new THREE.CircleGeometry(0.68, 24);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x0b2609,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const shadowBlob = new THREE.Mesh(shadowGeo, shadowMat);
  shadowBlob.rotation.x = -Math.PI / 2;
  shadowBlob.position.y = 0.03;
  root.add(shadowBlob);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.72;
  root.add(bodyPivot);

  // Chubby cream torso
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 20), creamFurMat);
  torso.scale.set(1.02, 1.08, 0.92);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  // Black shoulder & chest band
  const shoulderBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.14, 14, 24),
    blackFurMat
  );
  shoulderBand.rotation.x = Math.PI / 2;
  shoulderBand.position.set(0, 0.28, -0.02);
  shoulderBand.scale.set(1.12, 0.9, 0.95);
  shoulderBand.castShadow = true;
  bodyPivot.add(shoulderBand);

  // Cute round white tail on the back (+Z faces camera, panda runs toward -Z)
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), creamFurMat);
  tail.position.set(0, -0.22, 0.42);
  tail.castShadow = true;
  bodyPivot.add(tail);

  // ==================== SIGNATURE GREEN SATIN SCARF ====================
  const scarfGroup = new THREE.Group();
  scarfGroup.position.set(0, 0.39, 0);
  bodyPivot.add(scarfGroup);

  const scarfCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.085, 14, 28),
    greenScarfMat
  );
  scarfCollar.rotation.x = Math.PI / 2 + 0.12;
  scarfCollar.scale.set(1.06, 1.0, 1.0);
  scarfCollar.castShadow = true;
  scarfGroup.add(scarfCollar);

  // Front neckerchief triangle bib (visible from front/welcome & side)
  const bibGeo = new THREE.ConeGeometry(0.24, 0.34, 4);
  const bib = new THREE.Mesh(bibGeo, greenScarfMat);
  bib.position.set(0, -0.14, -0.28);
  bib.rotation.x = Math.PI + 0.25;
  bib.rotation.y = Math.PI / 4;
  bib.scale.set(1.1, 1, 0.35);
  scarfGroup.add(bib);

  // Tied knot & twin trailing ribbon tails on right side (looks awesome from behind too!)
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), greenScarfDarkMat);
  knot.position.set(0.28, -0.02, 0.14);
  scarfGroup.add(knot);

  const tailGeo = new THREE.BoxGeometry(0.12, 0.03, 0.46);
  tailGeo.translate(0, 0, 0.22);
  const scarfTailL = new THREE.Mesh(tailGeo, greenScarfMat);
  scarfTailL.position.set(0.28, 0.01, 0.16);
  scarfTailL.rotation.set(-0.18, 0.32, 0.1);
  scarfTailL.castShadow = true;
  scarfGroup.add(scarfTailL);

  const scarfTailR = new THREE.Mesh(tailGeo, greenScarfDarkMat);
  scarfTailR.position.set(0.26, -0.04, 0.16);
  scarfTailR.rotation.set(-0.34, 0.14, -0.12);
  scarfTailR.castShadow = true;
  scarfGroup.add(scarfTailR);

  // ==================== PANDA HEAD ====================
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.72, -0.04);
  bodyPivot.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 28, 22), creamFurMat);
  head.scale.set(1.08, 0.96, 1.0);
  head.castShadow = true;
  head.receiveShadow = true;
  headGroup.add(head);

  // Fluffy Rounded Ears
  const earGeo = new THREE.SphereGeometry(0.16, 16, 14);
  const leftEar = new THREE.Mesh(earGeo, blackFurMat);
  leftEar.position.set(-0.34, 0.34, 0.02);
  leftEar.scale.set(1.0, 0.95, 0.72);
  leftEar.castShadow = true;
  headGroup.add(leftEar);

  const rightEar = new THREE.Mesh(earGeo, blackFurMat);
  rightEar.position.set(0.34, 0.34, 0.02);
  rightEar.scale.set(1.0, 0.95, 0.72);
  rightEar.castShadow = true;
  headGroup.add(rightEar);

  // Facial features placed on -Z (front of panda when running forward)
  const faceGroup = new THREE.Group();
  headGroup.add(faceGroup);

  // Eye patches
  const patchGeo = new THREE.SphereGeometry(0.135, 16, 14);
  const leftPatch = new THREE.Mesh(patchGeo, blackFurMat);
  leftPatch.position.set(-0.17, 0.05, -0.37);
  leftPatch.scale.set(1.05, 1.28, 0.45);
  leftPatch.rotation.z = 0.25;
  faceGroup.add(leftPatch);

  const rightPatch = new THREE.Mesh(patchGeo, blackFurMat);
  rightPatch.position.set(0.17, 0.05, -0.37);
  rightPatch.scale.set(1.05, 1.28, 0.45);
  rightPatch.rotation.z = -0.25;
  faceGroup.add(rightPatch);

  // Expressive Eyes + Catchlights + Blinking Eyelids
  const makeEye = (x: number) => {
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(x, 0.06, -0.41);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 14), eyeWhiteMat);
    sclera.scale.set(1, 1.06, 0.55);
    eyeGrp.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), irisMat);
    iris.position.set(0, 0, -0.025);
    iris.scale.set(1, 1.05, 0.6);
    eyeGrp.add(iris);

    const glintBig = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), catchlightMat);
    glintBig.position.set(-0.022, 0.026, -0.058);
    eyeGrp.add(glintBig);

    const glintSmall = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), catchlightMat);
    glintSmall.position.set(0.02, -0.02, -0.058);
    eyeGrp.add(glintSmall);

    const eyelid = new THREE.Mesh(
      new THREE.SphereGeometry(0.093, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      blackFurMat
    );
    eyelid.scale.set(1.02, 1.02, 0.6);
    eyelid.visible = false;
    eyeGrp.add(eyelid);

    faceGroup.add(eyeGrp);
    return { eyeGrp, eyelid };
  };

  const lEye = makeEye(-0.165);
  const rEye = makeEye(0.165);

  // Soft cheek blushes
  const blushGeo = new THREE.CircleGeometry(0.08, 14);
  const blushL = new THREE.Mesh(blushGeo, blushMat);
  blushL.position.set(-0.27, -0.09, -0.37);
  blushL.rotation.y = Math.PI + 0.45;
  faceGroup.add(blushL);

  const blushR = new THREE.Mesh(blushGeo, blushMat);
  blushR.position.set(0.27, -0.09, -0.37);
  blushR.rotation.y = Math.PI - 0.45;
  faceGroup.add(blushR);

  // Glossy Nose & Snout
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), creamFurMat);
  snout.position.set(0, -0.09, -0.37);
  snout.scale.set(1.15, 0.85, 0.72);
  faceGroup.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), noseMat);
  nose.position.set(0, -0.05, -0.47);
  nose.scale.set(1.25, 0.85, 0.75);
  faceGroup.add(nose);

  // Happy smile torus arc
  const smileMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.014, 8, 16, Math.PI),
    blackFurMat
  );
  smileMesh.position.set(0, -0.14, -0.44);
  smileMesh.rotation.z = Math.PI;
  faceGroup.add(smileMesh);

  // Surprised 'O' mouth for crash reaction
  const surprisedMouth = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0x5c1821 })
  );
  surprisedMouth.position.set(0, -0.17, -0.44);
  surprisedMouth.scale.set(1, 1.25, 0.4);
  surprisedMouth.visible = false;
  faceGroup.add(surprisedMouth);

  // ==================== ARTICULATED ARMS & LEGS ====================
  const armGeo = new THREE.CapsuleGeometry(0.12, 0.28, 8, 12);
  armGeo.translate(0, -0.18, 0);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.42, 0.22, -0.02);
  const leftArm = new THREE.Mesh(armGeo, blackFurMat);
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);
  bodyPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.42, 0.22, -0.02);
  const rightArm = new THREE.Mesh(armGeo, blackFurMat);
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);
  bodyPivot.add(rightArmPivot);

  const legGeo = new THREE.CapsuleGeometry(0.14, 0.24, 8, 12);
  legGeo.translate(0, -0.18, 0);
  const footGeo = new THREE.SphereGeometry(0.145, 14, 12);

  const makeLeg = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, -0.34, 0);
    const leg = new THREE.Mesh(legGeo, blackFurMat);
    leg.castShadow = true;
    pivot.add(leg);

    const foot = new THREE.Mesh(footGeo, pawPadMat);
    foot.position.set(0, -0.34, -0.05);
    foot.scale.set(0.95, 0.65, 1.3);
    foot.castShadow = true;
    pivot.add(foot);
    bodyPivot.add(pivot);
    return pivot;
  };

  const leftLegPivot = makeLeg(-0.22);
  const rightLegPivot = makeLeg(0.22);

  return {
    root,
    bodyPivot,
    headGroup,
    leftEar,
    rightEar,
    leftEye: lEye.eyeGrp,
    rightEye: rEye.eyeGrp,
    leftEyelid: lEye.eyelid,
    rightEyelid: rEye.eyelid,
    smileMesh,
    surprisedMouth,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    scarfTailL,
    scarfTailR,
    shadowBlob,
  };
}

export function updatePandaRig(rig: PandaRig, state: PandaAnimState, time: number) {
  const {
    mode,
    runPhase,
    speedRatio,
    y,
    isGrounded,
    isSliding,
    laneTilt,
    landSquash,
    collectPop,
    crashTime,
    blinkTimer,
  } = state;

  // Periodic natural blink
  const blinkWindow = blinkTimer % 3.6;
  const blinking = blinkWindow > 3.44;
  rig.leftEyelid.visible = blinking;
  rig.rightEyelid.visible = blinking;

  // Ground shadow shrinks softly when Panda jumps high
  const shadowScale = Math.max(0.45, 1 - y * 0.16);
  rig.shadowBlob.scale.set(shadowScale, shadowScale, 1);
  (rig.shadowBlob.material as THREE.MeshBasicMaterial).opacity = Math.max(
    0.12,
    0.34 - y * 0.06
  );

  // Reset mouth state
  rig.smileMesh.visible = mode !== 'crashed';
  rig.surprisedMouth.visible = mode === 'crashed';

  if (mode === 'welcome') {
    // Panda faces the camera (+Z) on Welcome screen with curious head tilts & cheerful wave
    const lookWave = Math.sin(time * 0.9);
    rig.root.rotation.y = Math.PI + Math.sin(time * 1.1) * 0.14;
    rig.bodyPivot.position.y = 0.72 + Math.sin(time * 3.0) * 0.04;
    rig.bodyPivot.rotation.set(0, 0, 0);
    rig.bodyPivot.scale.set(1, 1, 1);
    rig.headGroup.rotation.set(
      Math.sin(time * 1.9) * 0.06,
      lookWave * 0.18,
      Math.sin(time * 1.4) * 0.12
    );
    rig.leftArmPivot.rotation.set(0.2, 0, 0.25);
    rig.rightArmPivot.rotation.set(0, 0, -2.3 + Math.sin(time * 6.8) * 0.36);
    rig.leftLegPivot.rotation.set(0, 0, 0);
    rig.rightLegPivot.rotation.set(0, 0, 0);
    rig.scarfTailL.rotation.x = -0.18 + Math.sin(time * 4) * 0.08;
    rig.scarfTailR.rotation.x = -0.34 + Math.cos(time * 4.5) * 0.08;
    return;
  }

  if (mode === 'discovery') {
    // Happy mid-run celebration reaction when unlocking a Mystery Stage!
    const stride = Math.sin(runPhase);
    const cheerHop = Math.abs(Math.sin(time * 10)) * 0.16;
    rig.root.rotation.y = -laneTilt * 0.22;
    rig.bodyPivot.position.y = 0.72 + y + cheerHop;
    rig.bodyPivot.rotation.set(-0.1, 0, Math.sin(time * 8) * 0.08);
    rig.bodyPivot.scale.set(1.02, 1.04, 1.02);
    rig.headGroup.rotation.set(-0.08, Math.sin(time * 7) * 0.12, Math.sin(time * 6) * 0.12);
    rig.leftArmPivot.rotation.set(-0.3, 0, 2.15 + Math.sin(time * 10) * 0.2);
    rig.rightArmPivot.rotation.set(-0.3, 0, -2.15 - Math.sin(time * 10) * 0.2);
    rig.leftLegPivot.rotation.set(-stride * 0.9, 0, 0);
    rig.rightLegPivot.rotation.set(stride * 0.9, 0, 0);
    rig.leftEar.position.y = 0.44;
    rig.rightEar.position.y = 0.44;
    return;
  }

  if (mode === 'celebrate') {
    // Joyful spinning celebration hop on high score / game over!
    rig.root.rotation.y = Math.PI + Math.sin(time * 2.4) * 0.25;
    const hop = Math.abs(Math.sin(time * 6.2)) * 0.38;
    rig.bodyPivot.position.y = 0.72 + hop;
    rig.bodyPivot.rotation.set(0, 0, Math.sin(time * 6.2) * 0.08);
    rig.bodyPivot.scale.set(1, 1, 1);
    rig.headGroup.rotation.set(-0.08, 0, Math.sin(time * 6.2) * 0.1);
    rig.leftArmPivot.rotation.set(0, 0, 2.25 + Math.sin(time * 9) * 0.25);
    rig.rightArmPivot.rotation.set(0, 0, -2.25 - Math.sin(time * 9) * 0.25);
    rig.leftLegPivot.rotation.set(Math.sin(time * 6.2) * 0.35, 0, 0);
    rig.rightLegPivot.rotation.set(-Math.sin(time * 6.2) * 0.35, 0, 0);
    return;
  }

  if (mode === 'crashed') {
    // Dramatic stumble backward + dizzy head wobble
    const c = Math.min(crashTime, 1);
    rig.root.rotation.y = 0;
    rig.bodyPivot.position.y = 0.72 + Math.sin(c * Math.PI) * 0.25 - c * 0.14;
    rig.bodyPivot.rotation.set(0.55 * c, Math.sin(time * 12) * 0.12, Math.sin(time * 9) * 0.18);
    rig.bodyPivot.scale.set(1, 1, 1);
    rig.headGroup.rotation.set(-0.25, Math.sin(time * 11) * 0.22, Math.cos(time * 9) * 0.2);
    rig.leftArmPivot.rotation.set(-0.8, 0, 1.3);
    rig.rightArmPivot.rotation.set(-0.8, 0, -1.3);
    rig.leftLegPivot.rotation.set(-0.5, 0, 0.2);
    rig.rightLegPivot.rotation.set(0.4, 0, -0.2);
    return;
  }

  // ==================== RUNNING / JUMPING / SLIDING ====================
  rig.root.rotation.y = -laneTilt * 0.24;

  // Scarf wind flutter scales with speed
  const flutter = 0.12 + speedRatio * 0.14;
  rig.scarfTailL.rotation.x = -0.18 + Math.sin(time * 14) * flutter;
  rig.scarfTailR.rotation.x = -0.32 + Math.cos(time * 15.5) * flutter;

  // Ear perk on token collection
  const earPerk = collectPop * 0.18;
  rig.leftEar.position.y = 0.34 + earPerk;
  rig.rightEar.position.y = 0.34 + earPerk;

  if (isSliding) {
    // Low aerodynamic slide under tree branches
    rig.bodyPivot.position.y = 0.38;
    rig.bodyPivot.rotation.set(0.72, 0, -laneTilt * 0.18);
    rig.bodyPivot.scale.set(1.06, 0.86, 1.06);
    rig.headGroup.rotation.set(-0.48, 0, laneTilt * 0.12);
    rig.leftArmPivot.rotation.set(0.95, 0, 0.42);
    rig.rightArmPivot.rotation.set(0.95, 0, -0.42);
    rig.leftLegPivot.rotation.set(-1.15, 0, 0.1);
    rig.rightLegPivot.rotation.set(-0.95, 0, -0.1);
    return;
  }

  if (!isGrounded) {
    // Expressive mid-air jump pose
    rig.bodyPivot.position.y = 0.72 + y;
    rig.bodyPivot.rotation.set(-0.14, 0, -laneTilt * 0.22);
    rig.bodyPivot.scale.set(0.94, 1.08, 0.94);
    rig.headGroup.rotation.set(0.1, 0, 0);
    rig.leftArmPivot.rotation.set(-1.2, 0, 0.85);
    rig.rightArmPivot.rotation.set(-1.2, 0, -0.85);
    rig.leftLegPivot.rotation.set(0.65, 0, 0);
    rig.rightLegPivot.rotation.set(-0.45, 0, 0);
    return;
  }

  // Grounded stride + squash-and-stretch on landing + excited token pop + curious head glances
  const stride = Math.sin(runPhase);
  const bob = Math.abs(Math.cos(runPhase)) * 0.08;
  const squashY = 1 - landSquash * 0.18 + collectPop * 0.09;
  const squashXZ = 1 + landSquash * 0.12 - collectPop * 0.04;
  const curiousLook = Math.sin(time * 0.85) > 0.65 ? Math.sin(time * 3.4) * 0.16 : 0;

  rig.bodyPivot.position.y = 0.72 + bob + collectPop * 0.24;
  rig.bodyPivot.rotation.set(-0.14, 0, -laneTilt * 0.22);
  rig.bodyPivot.scale.set(squashXZ, squashY, squashXZ);

  rig.headGroup.rotation.set(
    0.08 + Math.sin(runPhase * 2) * 0.04 - collectPop * 0.12,
    -laneTilt * 0.15 + curiousLook,
    -laneTilt * 0.1 + Math.sin(runPhase) * 0.04 + curiousLook * 0.35
  );

  rig.leftArmPivot.rotation.set(stride * 0.95 - collectPop * 0.7, 0, 0.16 + collectPop * 0.65);
  rig.rightArmPivot.rotation.set(-stride * 0.95 - collectPop * 0.7, 0, -0.16 - collectPop * 0.65);
  rig.leftLegPivot.rotation.set(-stride * 1.05, 0, 0);
  rig.rightLegPivot.rotation.set(stride * 1.05, 0, 0);
}
