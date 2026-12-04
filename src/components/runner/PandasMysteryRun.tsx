import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  HelpCircle,
  Trophy,
  Sparkles,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Compass,
  Home,
} from 'lucide-react';
import { createPandaRig, updatePandaRig, PandaRig } from '../../game/createPandaRig';
import {
  LANES,
  NUM_SEGMENTS,
  SEGMENT_LENGTH,
  ActiveObstacle,
  ActiveToken,
  ObstacleKind,
  WorldMaterials,
  createWorldMaterials,
  createSkyDome,
  createCloudsGroup,
  createTrackSegment,
  createObstacleMesh,
  createMysteryTokenMesh,
} from '../../game/createWorldAssets';
import { runnerAudio } from '../../utils/runnerAudio';

type GameScreen = 'loading' | 'welcome' | 'instructions' | 'playing' | 'paused' | 'gameover';

const BEST_SCORE_KEY = 'aroosa_panda_mystery_run_best_v1';

interface HudStats {
  score: number;
  distance: number;
  tokens: number;
  speedMult: number;
}

export const PandasMysteryRun: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [screen, setScreen] = useState<GameScreen>('loading');
  const [loadProgress, setLoadProgress] = useState(15);
  const [isMuted, setIsMuted] = useState(false);
  const [hud, setHud] = useState<HudStats>({
    score: 0,
    distance: 0,
    tokens: 0,
    speedMult: 1,
  });
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(BEST_SCORE_KEY);
      return saved ? parseInt(saved, 10) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const [isNewRecord, setIsNewRecord] = useState(false);

  // Mutable game engine state shared with requestAnimationFrame loop (zero React GC churn)
  const screenRef = useRef<GameScreen>('loading');
  screenRef.current = screen;

  const gameRef = useRef({
    lane: 1, // 0=left, 1=center, 2=right
    x: 0,
    z: 0,
    y: 0,
    vy: 0,
    isGrounded: true,
    slideTimer: 0,
    speed: 12.5,
    distance: 0,
    tokens: 0,
    tokenScore: 0,
    combo: 0,
    runPhase: 0,
    landSquash: 0,
    collectPop: 0,
    crashed: false,
    crashElapsed: 0,
    blinkTimer: 0,
    nextSpawnZ: -28,
    segments: [] as THREE.Group[],
    obstacles: [] as ActiveObstacle[],
    tokensList: [] as ActiveToken[],
    scene: null as THREE.Scene | null,
    mats: null as WorldMaterials | null,
    panda: null as PandaRig | null,
    clouds: null as THREE.Group | null,
    sunLight: null as THREE.DirectionalLight | null,
  });

  // Reset run state cleanly
  const resetRunWorld = useCallback(() => {
    const g = gameRef.current;
    if (!g.scene || !g.mats) return;

    // Remove old obstacles and tokens
    g.obstacles.forEach((o) => g.scene?.remove(o.mesh));
    g.tokensList.forEach((t) => g.scene?.remove(t.mesh));
    g.obstacles = [];
    g.tokensList = [];

    // Re-align track segments from z=12 backward
    g.segments.forEach((seg, idx) => {
      seg.position.z = 12 - idx * SEGMENT_LENGTH;
    });

    g.lane = 1;
    g.x = 0;
    g.z = 0;
    g.y = 0;
    g.vy = 0;
    g.isGrounded = true;
    g.slideTimer = 0;
    g.speed = 12.5;
    g.distance = 0;
    g.tokens = 0;
    g.tokenScore = 0;
    g.combo = 0;
    g.runPhase = 0;
    g.landSquash = 0;
    g.collectPop = 0;
    g.crashed = false;
    g.crashElapsed = 0;
    g.nextSpawnZ = -26;

    if (g.panda) {
      g.panda.root.position.set(0, 0, 0);
      g.panda.root.rotation.set(0, 0, 0);
    }

    setHud({ score: 0, distance: 0, tokens: 0, speedMult: 1 });
    setIsNewRecord(false);
  }, []);

  // Player actions (shared by keyboard & touch swipes)
  const triggerMoveLeft = useCallback(() => {
    const g = gameRef.current;
    if (screenRef.current !== 'playing' || g.crashed) return;
    if (g.lane > 0) {
      g.lane -= 1;
      runnerAudio.playLaneSwitch();
    }
  }, []);

  const triggerMoveRight = useCallback(() => {
    const g = gameRef.current;
    if (screenRef.current !== 'playing' || g.crashed) return;
    if (g.lane < 2) {
      g.lane += 1;
      runnerAudio.playLaneSwitch();
    }
  }, []);

  const triggerJump = useCallback(() => {
    const g = gameRef.current;
    if (screenRef.current !== 'playing' || g.crashed) return;
    if (g.isGrounded) {
      g.vy = 13.8;
      g.isGrounded = false;
      g.slideTimer = 0;
      runnerAudio.playJump();
    }
  }, []);

  const triggerSlide = useCallback(() => {
    const g = gameRef.current;
    if (screenRef.current !== 'playing' || g.crashed) return;
    if (!g.isGrounded) {
      // Fast-fall into slide!
      g.vy = Math.min(g.vy, -18);
    }
    g.slideTimer = 0.72;
    runnerAudio.playSlide();
  }, []);

  const startGame = useCallback(() => {
    runnerAudio.playClick();
    runnerAudio.startMusic();
    resetRunWorld();
    setScreen('playing');
  }, [resetRunWorld]);

  const pauseGame = useCallback(() => {
    if (screenRef.current === 'playing' && !gameRef.current.crashed) {
      runnerAudio.playClick();
      setScreen('paused');
    }
  }, []);

  const resumeGame = useCallback(() => {
    if (screenRef.current === 'paused') {
      runnerAudio.playClick();
      setScreen('playing');
    }
  }, []);

  const goToMenu = useCallback(() => {
    runnerAudio.playClick();
    runnerAudio.stopMusic();
    resetRunWorld();
    setScreen('welcome');
  }, [resetRunWorld]);

  const toggleMute = useCallback(() => {
    const next = !runnerAudio.getMuted();
    runnerAudio.setMuted(next);
    setIsMuted(next);
    if (!next) runnerAudio.playClick();
  }, []);

  // Keyboard Controls (Arrows + WASD + Space + Esc/P)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      if (screenRef.current === 'playing') {
        if (code === 'ArrowLeft' || code === 'KeyA') {
          e.preventDefault();
          triggerMoveLeft();
        } else if (code === 'ArrowRight' || code === 'KeyD') {
          e.preventDefault();
          triggerMoveRight();
        } else if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') {
          e.preventDefault();
          triggerJump();
        } else if (code === 'ArrowDown' || code === 'KeyS') {
          e.preventDefault();
          triggerSlide();
        } else if (code === 'Escape' || code === 'KeyP') {
          e.preventDefault();
          pauseGame();
        }
      } else if (screenRef.current === 'paused') {
        if (code === 'Escape' || code === 'KeyP' || code === 'Space') {
          e.preventDefault();
          resumeGame();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerMoveLeft, triggerMoveRight, triggerJump, triggerSlide, pauseGame, resumeGame]);

  // Mobile Touch Swipe Controls
  const touchStartRef = useRef<{ x: number; y: number; handled: boolean } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (screenRef.current !== 'playing') return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, handled: false };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (screenRef.current !== 'playing' || !touchStartRef.current || touchStartRef.current.handled) {
      return;
    }
    const t = e.touches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    const threshold = 24;

    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

    touchStartRef.current.handled = true;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) triggerMoveLeft();
      else triggerMoveRight();
    } else {
      if (dy < 0) triggerJump();
      else triggerSlide();
    }
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
  };

  // ==================== THREE.JS SCENE & 60 FPS GAME LOOP ====================
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setLoadProgress(35);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xcdeeff, 0.0095);

    const camera = new THREE.PerspectiveCamera(
      58,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      260
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    // Sky & Atmospheric Lighting
    const sky = createSkyDome();
    scene.add(sky);

    const clouds = createCloudsGroup();
    scene.add(clouds);

    const hemiLight = new THREE.HemisphereLight(0x9bd7ff, 0x4ca622, 0.95);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff6dc, 1.55);
    sunLight.position.set(-18, 28, 12);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 90;
    const d = 18;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);
    scene.add(sunLight.target);

    setLoadProgress(65);

    // Materials, Track Pool, and Panda Character
    const mats = createWorldMaterials();
    const segments: THREE.Group[] = [];
    for (let i = 0; i < NUM_SEGMENTS; i++) {
      const seg = createTrackSegment(mats, 12 - i * SEGMENT_LENGTH);
      segments.push(seg);
      scene.add(seg);
    }

    const panda = createPandaRig();
    scene.add(panda.root);

    const g = gameRef.current;
    g.scene = scene;
    g.mats = mats;
    g.segments = segments;
    g.panda = panda;
    g.clouds = clouds;
    g.sunLight = sunLight;

    // Warmup render pass before hiding loading screen
    renderer.render(scene, camera);
    setLoadProgress(100);
    const readyTimer = window.setTimeout(() => {
      setScreen((curr) => (curr === 'loading' ? 'welcome' : curr));
    }, 550);

    // Resize handling
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Spawn helper: creates fair obstacle patterns + collectible token arcs
    const spawnWaveAtZ = (zPos: number, currentSpeed: number) => {
      const kinds: ObstacleKind[] = ['log', 'rock', 'bush', 'branch', 'gap'];
      const difficulty = Math.min(1, (currentSpeed - 12.5) / 13.5);

      // Decide 1 or 2 blocked lanes (always leaves at least 1 safe lane!)
      const blockCount = Math.random() < 0.25 + difficulty * 0.42 ? 2 : 1;
      const lanesPool = [0, 1, 2].sort(() => Math.random() - 0.5);
      const chosenLanes = lanesPool.slice(0, blockCount);
      const safeLane = lanesPool[blockCount] ?? 1;

      chosenLanes.forEach((laneIdx) => {
        const kind = kinds[Math.floor(Math.random() * kinds.length)];
        const mesh = createObstacleMesh(kind, mats);
        mesh.position.set(LANES[laneIdx], 0, zPos);
        scene.add(mesh);

        g.obstacles.push({
          mesh,
          kind,
          lane: laneIdx,
          z: zPos,
          halfDepth: kind === 'gap' ? 1.05 : kind === 'branch' ? 0.48 : 0.58,
        });

        // Reward risky jumps or slides with bonus mystery tokens!
        if (kind === 'branch' && Math.random() < 0.7) {
          const tokMesh = createMysteryTokenMesh(mats);
          tokMesh.position.set(LANES[laneIdx], 0.55, zPos);
          scene.add(tokMesh);
          g.tokensList.push({
            mesh: tokMesh,
            lane: laneIdx,
            z: zPos,
            y: 0.55,
            collected: false,
            collectAnim: 0,
          });
        } else if ((kind === 'log' || kind === 'gap') && Math.random() < 0.55) {
          const tokMesh = createMysteryTokenMesh(mats);
          tokMesh.position.set(LANES[laneIdx], 1.85, zPos);
          scene.add(tokMesh);
          g.tokensList.push({
            mesh: tokMesh,
            lane: laneIdx,
            z: zPos,
            y: 1.85,
            collected: false,
            collectAnim: 0,
          });
        }
      });

      // Spawn inviting trail of 3 glowing mystery tokens along the safe lane
      if (Math.random() < 0.8) {
        const count = 2 + Math.floor(Math.random() * 2);
        for (let k = 0; k < count; k++) {
          const tz = zPos - 2.2 - k * 2.4;
          const tokMesh = createMysteryTokenMesh(mats);
          tokMesh.position.set(LANES[safeLane], 0.9, tz);
          scene.add(tokMesh);
          g.tokensList.push({
            mesh: tokMesh,
            lane: safeLane,
            z: tz,
            y: 0.9,
            collected: false,
            collectAnim: 0,
          });
        }
      }
    };

    let lastTime = performance.now();
    let elapsedTotal = 0;
    let hudSyncAccum = 0;
    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsedTotal += dt;
      g.blinkTimer += dt;

      const curScreen = screenRef.current;

      // Sky dome stays centered around Panda
      sky.position.set(0, 0, g.z);
      clouds.position.z = g.z;
      clouds.children.forEach((c, idx) => {
        c.position.x += dt * (0.4 + (idx % 3) * 0.25);
        if (c.position.x > 70) c.position.x = -70;
      });

      // Update light tracking Panda
      sunLight.position.set(g.x - 18, 28, g.z + 12);
      sunLight.target.position.set(g.x, 0, g.z - 10);
      sunLight.target.updateMatrixWorld();

      if (curScreen === 'loading' || curScreen === 'welcome' || curScreen === 'instructions') {
        // Gentle scenic camera framing the waving Panda in the sunny garden
        camera.position.set(Math.sin(elapsedTotal * 0.35) * 0.55, 2.2, 4.4);
        camera.lookAt(0, 1.15, 0);
        updatePandaRig(
          panda,
          {
            mode: 'welcome',
            runPhase: 0,
            speedRatio: 0,
            y: 0,
            isGrounded: true,
            isSliding: false,
            laneTilt: 0,
            landSquash: 0,
            collectPop: 0,
            crashTime: 0,
            blinkTimer: g.blinkTimer,
          },
          elapsedTotal
        );
        renderer.render(scene, camera);
        return;
      }

      if (curScreen === 'paused') {
        renderer.render(scene, camera);
        return;
      }

      if (curScreen === 'gameover') {
        camera.position.lerp(new THREE.Vector3(g.x + 1.1, 2.35, g.z + 4.3), 4 * dt);
        camera.lookAt(g.x, 1.1, g.z);
        updatePandaRig(
          panda,
          {
            mode: 'celebrate',
            runPhase: 0,
            speedRatio: 0,
            y: 0,
            isGrounded: true,
            isSliding: false,
            laneTilt: 0,
            landSquash: 0,
            collectPop: 0,
            crashTime: 0,
            blinkTimer: g.blinkTimer,
          },
          elapsedTotal
        );
        renderer.render(scene, camera);
        return;
      }

      // ==================== PLAYING LOOP ====================
      if (g.crashed) {
        g.crashElapsed += dt;
        camera.position.set(
          g.x + Math.sin(elapsedTotal * 35) * 0.08 * Math.max(0, 1 - g.crashElapsed),
          2.8,
          g.z + 5.6
        );
        camera.lookAt(g.x, 1.0, g.z - 2);
        updatePandaRig(
          panda,
          {
            mode: 'crashed',
            runPhase: g.runPhase,
            speedRatio: 0,
            y: g.y,
            isGrounded: g.isGrounded,
            isSliding: false,
            laneTilt: 0,
            landSquash: 0,
            collectPop: 0,
            crashTime: g.crashElapsed,
            blinkTimer: g.blinkTimer,
          },
          elapsedTotal
        );

        if (g.crashElapsed >= 0.85) {
          const finalScore = Math.floor(g.distance) + g.tokenScore;
          setHud({
            score: finalScore,
            distance: Math.floor(g.distance),
            tokens: g.tokens,
            speedMult: Number((g.speed / 12.5).toFixed(1)),
          });
          setBestScore((prev) => {
            if (finalScore > prev) {
              setIsNewRecord(true);
              runnerAudio.playCelebrate();
              try {
                localStorage.setItem(BEST_SCORE_KEY, String(finalScore));
              } catch {
                // ignore storage limits
              }
              return finalScore;
            }
            return prev;
          });
          setScreen('gameover');
        }

        renderer.render(scene, camera);
        return;
      }

      // Progressive speed increase (12.5 -> 26 units/sec)
      g.speed = Math.min(26, g.speed + dt * 0.24);
      const speedRatio = (g.speed - 12.5) / 13.5;

      // Forward movement along -Z
      const dz = g.speed * dt;
      g.z -= dz;
      g.distance += dz;
      g.runPhase += dt * (9.5 + speedRatio * 7.5);

      // Smooth lane interpolation + lean tilt
      const targetX = LANES[g.lane];
      const dx = targetX - g.x;
      g.x += dx * Math.min(1, dt * 15);
      const laneTilt = THREE.MathUtils.clamp(dx * 0.55, -1, 1);

      // Jump physics
      if (!g.isGrounded) {
        g.vy -= 36 * dt;
        g.y += g.vy * dt;
        if (g.y <= 0) {
          g.y = 0;
          g.vy = 0;
          g.isGrounded = true;
          g.landSquash = 1;
        }
      }

      if (g.slideTimer > 0) {
        g.slideTimer = Math.max(0, g.slideTimer - dt);
      }
      if (g.landSquash > 0) {
        g.landSquash = Math.max(0, g.landSquash - dt * 5.5);
      }
      if (g.collectPop > 0) {
        g.collectPop = Math.max(0, g.collectPop - dt * 4.5);
      }

      panda.root.position.set(g.x, 0, g.z);
      updatePandaRig(
        panda,
        {
          mode: 'running',
          runPhase: g.runPhase,
          speedRatio,
          y: g.y,
          isGrounded: g.isGrounded,
          isSliding: g.slideTimer > 0,
          laneTilt,
          landSquash: g.landSquash,
          collectPop: g.collectPop,
          crashTime: 0,
          blinkTimer: g.blinkTimer,
        },
        elapsedTotal
      );

      // Third-person chase camera with smooth lag & subtle speed FOV
      const camTargetX = g.x * 0.58;
      const camTargetY = 3.25 + g.y * 0.35;
      const camTargetZ = g.z + 6.4;
      camera.position.x += (camTargetX - camera.position.x) * Math.min(1, dt * 8);
      camera.position.y += (camTargetY - camera.position.y) * Math.min(1, dt * 7);
      camera.position.z = camTargetZ;
      camera.fov = 58 + speedRatio * 7;
      camera.updateProjectionMatrix();
      camera.lookAt(g.x * 0.55, 1.15 + g.y * 0.25, g.z - 8);

      // Recycle garden track segments endlessly
      segments.forEach((seg) => {
        if (seg.position.z - SEGMENT_LENGTH > g.z + 18) {
          let minZ = Infinity;
          segments.forEach((s) => {
            if (s.position.z < minZ) minZ = s.position.z;
          });
          seg.position.z = minZ - SEGMENT_LENGTH;
        }
      });

      // Spawn new waves ahead of camera
      while (g.nextSpawnZ > g.z - 105) {
        spawnWaveAtZ(g.nextSpawnZ, g.speed);
        const spacing = THREE.MathUtils.lerp(20, 14.5, speedRatio) + Math.random() * 4;
        g.nextSpawnZ -= spacing;
      }

      // Check Obstacles & Recycle Passed Ones
      const pandaLaneX = g.x;
      const isSliding = g.slideTimer > 0;
      for (let i = g.obstacles.length - 1; i >= 0; i--) {
        const obs = g.obstacles[i];
        if (obs.z > g.z + 12) {
          scene.remove(obs.mesh);
          g.obstacles.splice(i, 1);
          continue;
        }

        const distZ = Math.abs(obs.z - g.z);
        const distX = Math.abs(LANES[obs.lane] - pandaLaneX);

        if (distX < 0.92 && distZ < obs.halfDepth + 0.32) {
          let hit = false;
          if (obs.kind === 'branch') {
            // Sliding glides safely beneath branch; standing or jumping mid-height hits!
            hit = !isSliding && g.y < 1.35;
          } else if (obs.kind === 'gap') {
            hit = g.y < 0.28;
          } else {
            // log, rock, bush
            hit = g.y < 0.82;
          }

          if (hit) {
            g.crashed = true;
            g.crashElapsed = 0;
            runnerAudio.playCrash();
            break;
          }
        }
      }

      // Animate & Collect Glowing Mystery Tokens
      for (let i = g.tokensList.length - 1; i >= 0; i--) {
        const tok = g.tokensList[i];
        if (tok.z > g.z + 12) {
          scene.remove(tok.mesh);
          g.tokensList.splice(i, 1);
          continue;
        }

        if (!tok.collected) {
          tok.mesh.rotation.y += dt * 3.2;
          tok.mesh.position.y = tok.y + Math.sin(elapsedTotal * 4.5 + i) * 0.14;

          const distX = Math.abs(LANES[tok.lane] - pandaLaneX);
          const distZ = Math.abs(tok.z - g.z);
          const pandaCenterY = isSliding ? 0.45 : g.y + 0.85;
          const distY = Math.abs(tok.mesh.position.y - pandaCenterY);

          if (distX < 1.05 && distZ < 1.1 && distY < 1.05) {
            tok.collected = true;
            g.tokens += 1;
            g.tokenScore += 25;
            g.combo += 1;
            g.collectPop = 1;
            runnerAudio.playTokenCollect(g.combo);
          }
        } else {
          tok.collectAnim += dt * 5;
          tok.mesh.position.y += dt * 4.5;
          tok.mesh.rotation.y += dt * 12;
          const s = Math.max(0.01, 1 - tok.collectAnim);
          tok.mesh.scale.setScalar(s);
          if (tok.collectAnim >= 1) {
            scene.remove(tok.mesh);
            g.tokensList.splice(i, 1);
          }
        }
      }

      // Sync React HUD at ~12 Hz to keep frame times ultra-fast
      hudSyncAccum += dt;
      if (hudSyncAccum >= 0.08) {
        hudSyncAccum = 0;
        setHud({
          score: Math.floor(g.distance) + g.tokenScore,
          distance: Math.floor(g.distance),
          tokens: g.tokens,
          speedMult: Number((g.speed / 12.5).toFixed(1)),
        });
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      clearTimeout(readyTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      runnerAudio.stopMusic();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className="relative w-full h-[100dvh] overflow-hidden select-none bg-[#4EB1FF] font-sans"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ touchAction: 'none' }}
    >
      {/* Full-Screen 3D WebGL Viewport */}
      <div ref={mountRef} className="absolute inset-0 z-0" />

      {/* ==================== 0. LOADING SCREEN ==================== */}
      {screen === 'loading' && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-gradient-to-b from-[#177CE8] via-[#54B5FF] to-[#8AD543] px-6 text-center">
          <div className="px-4 py-1.5 rounded-full bg-white/25 backdrop-blur-md text-white text-xs font-bold uppercase tracking-[0.22em] mb-4 border border-white/40">
            Aroosa Mystery Campaign
          </div>
          <h1 className="font-manrope font-extrabold text-3xl sm:text-5xl text-white tracking-tight drop-shadow-md">
            PANDA&apos;S MYSTERY RUN
          </h1>
          <p className="mt-2 text-sm sm:text-base text-white/90 font-medium">
            Preparing the sunlit garden trail...
          </p>
          <div className="mt-7 w-60 sm:w-72 h-2.5 rounded-full bg-white/30 overflow-hidden p-0.5 backdrop-blur-sm">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#9CF03A] to-[#FFFFFF] transition-all duration-300"
              style={{ width: `${loadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* ==================== TOP UTILITY BAR (SOUND / PAUSE) ==================== */}
      {screen !== 'loading' && (
        <div className="absolute top-3 sm:top-4 left-3 sm:left-5 right-3 sm:right-5 z-30 flex items-start justify-between pointer-events-none">
          {/* Left HUD when Playing/Paused */}
          {(screen === 'playing' || screen === 'paused') ? (
            <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
              <div className="px-3.5 py-2 rounded-2xl bg-white/88 backdrop-blur-md shadow-lg border border-white/80">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Score
                </span>
                <span className="font-manrope font-extrabold text-base sm:text-xl text-slate-950 leading-none">
                  {hud.score}
                </span>
              </div>

              <div className="px-3.5 py-2 rounded-2xl bg-white/88 backdrop-blur-md shadow-lg border border-white/80">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Distance
                </span>
                <span className="font-manrope font-extrabold text-base sm:text-xl text-slate-950 leading-none">
                  {hud.distance}m
                </span>
              </div>

              <div className="px-3.5 py-2 rounded-2xl bg-gradient-to-br from-[#F3FDE8] to-[#DCF8BF] backdrop-blur-md shadow-lg border border-[#8CE839]/70 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#348509]" />
                <div>
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-[#2C6E09]">
                    Tokens
                  </span>
                  <span className="font-manrope font-extrabold text-base sm:text-xl text-[#1E4F05] leading-none">
                    {hud.tokens}
                  </span>
                </div>
              </div>

              <div className="hidden sm:flex px-3 py-2 rounded-2xl bg-slate-900/75 text-white backdrop-blur-md shadow-lg border border-white/20 items-center text-xs font-bold">
                {hud.speedMult.toFixed(1)}x Speed
              </div>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/85 backdrop-blur-md shadow-md border border-white/80 pointer-events-auto">
              <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#8CF230] to-[#36890A]" />
              <span className="font-manrope font-extrabold text-xs tracking-[0.16em] text-slate-900 uppercase">
                Aroosa Mystery Campaign
              </span>
            </div>
          )}

          {/* Right Controls */}
          <div className="flex items-center gap-2 pointer-events-auto">
            {screen === 'playing' && (
              <button
                type="button"
                onClick={pauseGame}
                aria-label="Pause game"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white shadow-lg border border-white flex items-center justify-center text-slate-900 transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Pause className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white shadow-lg border border-white flex items-center justify-center text-slate-900 transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : (
                <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </button>
          </div>
        </div>
      )}

      {/* ==================== 1. ANIMATED WELCOME SCREEN ==================== */}
      {screen === 'welcome' && (
        <div className="absolute inset-0 z-20 flex flex-col justify-between items-center text-center px-4 pt-20 pb-8 sm:pb-12 pointer-events-none">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#2D760B]/90 via-[#4DA616]/90 to-[#2D760B]/90 text-white text-[10px] sm:text-xs font-bold uppercase tracking-[0.22em] shadow-lg border border-[#B8FA5E]/50 mb-3">
              <Compass className="w-3.5 h-3.5 text-[#E3F942]" />
              <span>One Hidden Mystery · Endless Adventure</span>
            </div>
            <h1 className="font-manrope font-extrabold text-4xl sm:text-6xl text-white tracking-tight leading-[1.04] drop-shadow-[0_6px_22px_rgba(12,48,20,0.5)]">
              PANDA&apos;S MYSTERY RUN
            </h1>
            <p className="mt-2.5 text-sm sm:text-lg font-medium text-white/95 drop-shadow-[0_2px_10px_rgba(10,36,15,0.45)] max-w-lg mx-auto">
              Sprint down the sunlit garden trail, dodge wild obstacles, and gather glowing mystery tokens.
            </p>
          </div>

          <div className="flex flex-col items-center gap-3 pointer-events-auto w-full max-w-xs sm:max-w-sm">
            {bestScore > 0 && (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/85 backdrop-blur-md text-slate-900 text-xs font-bold shadow-md">
                <Trophy className="w-3.5 h-3.5 text-amber-500" />
                <span>Best Score: {bestScore}</span>
              </div>
            )}

            <button
              type="button"
              onClick={startGame}
              className="w-full inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full bg-gradient-to-b from-[#7EE02A] via-[#56BA15] to-[#348509] hover:from-[#8CE839] hover:via-[#60C61B] hover:to-[#3A920C] text-white font-manrope font-extrabold text-base tracking-[0.14em] uppercase shadow-[0_14px_34px_rgba(24,80,8,0.48)] border-2 border-[#C7FC84]/80 transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-white" />
              <span>START GAME</span>
            </button>

            <button
              type="button"
              onClick={() => {
                runnerAudio.playClick();
                setScreen('instructions');
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white/90 hover:bg-white text-slate-900 font-manrope font-bold text-xs sm:text-sm uppercase tracking-[0.12em] shadow-lg transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-[#2F7D0F]" />
              <span>Instructions</span>
            </button>
          </div>
        </div>
      )}

      {/* ==================== 2. INSTRUCTIONS SCREEN ==================== */}
      {screen === 'instructions' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center px-4 py-6 bg-slate-950/35 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-[28px] bg-white/92 backdrop-blur-xl shadow-2xl border border-white p-6 sm:p-8 text-slate-900">
            <div className="text-center mb-5">
              <span className="inline-block px-3 py-1 rounded-full bg-[#EAF9DC] text-[#2B6E0A] text-[10px] font-bold uppercase tracking-[0.2em] mb-2">
                How To Play
              </span>
              <h2 className="font-manrope font-extrabold text-2xl sm:text-3xl tracking-tight">
                Master the Garden Trail
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
              <div className="rounded-2xl bg-[#F6FAF2] border border-emerald-200/70 p-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#2F7D0F] mb-2">
                  Mobile Swipe Gestures
                </p>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 font-medium">
                  <li>Swipe Left / Right: Change Lanes</li>
                  <li>Swipe Up: Jump Over Logs, Rocks, Bushes &amp; Gaps</li>
                  <li>Swipe Down: Slide Under Low Branches</li>
                </ul>
              </div>

              <div className="rounded-2xl bg-[#F6FAF2] border border-emerald-200/70 p-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#2F7D0F] mb-2">
                  Desktop Keyboard
                </p>
                <div className="space-y-2 text-xs sm:text-sm text-slate-700 font-medium">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-white border border-slate-200 shadow-2xs">
                      <ArrowLeft className="w-3 h-3" />
                      <ArrowRight className="w-3 h-3" />
                    </span>
                    <span>or A / D: Switch Lanes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-white border border-slate-200 shadow-2xs">
                      <ArrowUp className="w-3 h-3" />
                    </span>
                    <span>or W / Space: Jump</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-white border border-slate-200 shadow-2xs">
                      <ArrowDown className="w-3 h-3" />
                    </span>
                    <span>or S: Slide</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-amber-50/90 border border-amber-200/80 px-4 py-3 text-xs sm:text-sm text-amber-950 font-medium text-center">
              Collect glowing <strong>Mystery Tokens</strong> (+25 pts each). Speed increases as you run farther—stay sharp!
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  runnerAudio.playClick();
                  setScreen('welcome');
                }}
                className="sm:w-1/3 py-3.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-manrope font-bold text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={startGame}
                className="sm:w-2/3 py-3.5 rounded-full bg-gradient-to-b from-[#66CB1B] to-[#348509] hover:from-[#76D828] hover:to-[#3E9A0E] text-white font-manrope font-extrabold text-xs sm:text-sm uppercase tracking-[0.14em] shadow-lg transition-transform hover:scale-[1.02] active:scale-95 cursor-pointer"
              >
                Start Game
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 3. SUBTLE SWIPE HINT AT START OF RUN ==================== */}
      {screen === 'playing' && hud.distance < 35 && (
        <div className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-slate-950/60 backdrop-blur-md text-white/95 text-[11px] sm:text-xs font-semibold tracking-wide whitespace-nowrap">
          Swipe or use Arrow / WASD keys to dodge &amp; collect tokens
        </div>
      )}

      {/* ==================== 4. PAUSE SCREEN ==================== */}
      {screen === 'paused' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center px-4 bg-slate-950/45 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-[28px] bg-white/92 backdrop-blur-xl shadow-2xl border border-white p-6 sm:p-7 text-center text-slate-900">
            <h2 className="font-manrope font-extrabold text-2xl sm:text-3xl tracking-tight">
              Game Paused
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Score: <strong className="text-slate-900">{hud.score}</strong> · Distance:{' '}
              <strong className="text-slate-900">{hud.distance}m</strong> · Tokens:{' '}
              <strong className="text-[#2F7D0F]">{hud.tokens}</strong>
            </p>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={resumeGame}
                className="w-full py-3.5 rounded-full bg-gradient-to-b from-[#66CB1B] to-[#348509] text-white font-manrope font-extrabold text-xs sm:text-sm uppercase tracking-[0.14em] shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Resume</span>
              </button>
              <button
                type="button"
                onClick={startGame}
                className="w-full py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-900 font-manrope font-bold text-xs uppercase tracking-[0.14em] flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart</span>
              </button>
              <button
                type="button"
                onClick={goToMenu}
                className="w-full py-3 rounded-full bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-manrope font-bold text-xs uppercase tracking-[0.14em] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Main Menu</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 5. GAME-OVER & SCORE SCREEN ==================== */}
      {screen === 'gameover' && (
        <div className="absolute inset-0 z-30 flex items-end sm:items-center justify-center px-4 pb-6 sm:pb-0 bg-gradient-to-t from-slate-950/65 via-slate-950/20 to-transparent">
          <div className="w-full max-w-md rounded-[30px] bg-white/92 backdrop-blur-xl shadow-[0_26px_65px_rgba(12,48,20,0.45)] border-2 border-[#B8FA5E]/80 p-6 sm:p-7 text-center text-slate-900">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EAF9DC] text-[#2B6E0A] text-[10px] font-bold uppercase tracking-[0.2em] mb-2">
              {isNewRecord ? (
                <>
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  <span>New High Score!</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Run Complete</span>
                </>
              )}
            </div>

            <h2 className="font-manrope font-extrabold text-2xl sm:text-3xl tracking-tight text-slate-950">
              THE MYSTERY KEEPS RUNNING!
            </h2>

            <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
              The secret remains safely hidden. Gather more Mystery Tokens and beat your record!
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#F6FAF2] border border-emerald-200/70 p-3">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Final Score
                </span>
                <span className="font-manrope font-extrabold text-2xl text-slate-950">
                  {hud.score}
                </span>
              </div>
              <div className="rounded-2xl bg-[#F6FAF2] border border-emerald-200/70 p-3">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Best Score
                </span>
                <span className="font-manrope font-extrabold text-2xl text-[#2F7D0F]">
                  {bestScore}
                </span>
              </div>
              <div className="rounded-2xl bg-[#F6FAF2] border border-emerald-200/70 p-3">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Distance
                </span>
                <span className="font-manrope font-extrabold text-xl text-slate-950">
                  {hud.distance}m
                </span>
              </div>
              <div className="rounded-2xl bg-[#F6FAF2] border border-emerald-200/70 p-3">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Mystery Tokens
                </span>
                <span className="font-manrope font-extrabold text-xl text-[#2F7D0F]">
                  {hud.tokens}
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={startGame}
                className="sm:w-2/3 py-3.5 rounded-full bg-gradient-to-b from-[#66CB1B] to-[#348509] hover:from-[#76D828] hover:to-[#3E9A0E] text-white font-manrope font-extrabold text-xs sm:text-sm uppercase tracking-[0.14em] shadow-lg flex items-center justify-center gap-2 transition-transform hover:scale-[1.02] active:scale-95 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={goToMenu}
                className="sm:w-1/3 py-3.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-manrope font-bold text-xs uppercase tracking-[0.14em] cursor-pointer"
              >
                Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
