import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  DEFAULT_HOME_INTERIOR,
  HOME_CATALOG,
  VEHICLE_CATALOG,
  type AvatarConfig,
  type HomeId,
  type HomeInteriorDesign,
  type LifeAnimation,
  type MissionCheckpoint,
  type PetSpeciesId,
  type PlayerState,
  type PoliticalOfficeId,
  type VehicleModelId,
  type WorldInteractiveState,
} from '../shared/types.ts';
import {
  createAvatarRig,
  disposeAvatarRig,
  updateAvatarNameplate,
  updateAvatarOfficeRegalia,
  type AvatarRig,
} from '../three/AvatarBuilder.ts';
import { updateAvatarAnimation } from '../three/AvatarAnimator.ts';
import {
  buildPlazaWorld,
  WORLD_BOUND,
  type ObstacleBox,
  type SeatSpot,
  type WorldHandles,
} from '../three/WorldBuilder.ts';
import {
  buildHouseInteriorStage,
  INTERIOR_HALF_D,
  INTERIOR_HALF_W,
  INTERIOR_ORIGIN_X,
  INTERIOR_ORIGIN_Z,
  type HouseInteriorHandle,
} from '../three/HouseInteriorBuilder.ts';
import { createVehicleMesh, type VehicleRig } from '../three/VehicleBuilder.ts';
import {
  animateAnimalRig,
  createPetCompanionRig,
  type AnimalRig,
} from '../three/AnimalBuilder.ts';
import { createContactShadowTexture } from '../three/ProceduralTextures.ts';
import { soundEffects } from '../audio/SoundEffects.ts';

export type CameraMode = 'follow' | 'first-person' | 'free';

export interface PlazaViewportHandle {
  triggerEmote: (anim: LifeAnimation) => void;
  interactNearby: () => void;
  bustGangster: () => boolean;
  shootBasketball: () => void;
  teleportTo: (x: number, z: number, rotY?: number) => void;
  enterHome: (homeId: HomeId) => void;
  exitHome: () => void;
  resetCamera: () => void;
}

interface PlazaViewportProps {
  localPlayerId: string | null;
  localAvatar: AvatarConfig;
  localOfficeTitle: PoliticalOfficeId | null;
  ownedHomes: HomeId[];
  insideHomeId: HomeId | null;
  activeInteriorDesign?: HomeInteriorDesign;
  activeVehicleId: VehicleModelId | null;
  activeVehicleColor: string;
  activePetId: PetSpeciesId | null;
  activeCheckpoint: MissionCheckpoint | null;
  remotePlayers: PlayerState[];
  worldState: WorldInteractiveState;
  entered: boolean;
  studioOpen: boolean;
  cameraMode: CameraMode;
  localSpeakingLevel: number;
  localMicEnabled: boolean;
  localChatBubble: { text: string; expiresAt: number } | null;
  onLocalMove: (payload: {
    x: number;
    y: number;
    z: number;
    rotY: number;
    vx: number;
    vz: number;
    anim: LifeAnimation;
    seatId: string | null;
    vehicleId: VehicleModelId | null;
    vehicleColor: string;
    activePetId: PetSpeciesId | null;
    insideHomeId: HomeId | null;
  }) => void;
  wantedLevel: number;
  onTelemetryUpdate: (payload: {
    x: number;
    z: number;
    rotY: number;
    speedKmh: number;
    altitudeM: number;
    checkpointDist: number | null;
    canBustGangster: boolean;
    npcDots: Array<{ x: number; z: number; kind: 'police' | 'gangster' }>;
  }) => void;
  onSpeedingNearPolice: () => void;
  onPoliceCaught: () => void;
  onNearbyPromptChange: (prompt: string | null) => void;
  onEnterHomeRequest: (homeId: HomeId) => void;
  onExitHomeRequest: () => void;
  onCheckpointReached: () => void;
  onBasketballGrab: () => void;
  onBasketballShoot: (payload: {
    vx: number;
    vy: number;
    vz: number;
    startX: number;
    startY: number;
    startZ: number;
  }) => void;
  onFountainWish: () => void;
  onSpatialListenerUpdate: (
    listener: { x: number; z: number; yaw: number },
    remotePositions: Map<string, { x: number; z: number }>,
  ) => void;
}

const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _deltaMove = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();
const _up = new THREE.Vector3(0, 1, 0);

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function resolveOutdoorCollision(
  nx: number,
  nz: number,
  obstacles: ObstacleBox[],
  radius = 0.48,
): { x: number; z: number } {
  let x = THREE.MathUtils.clamp(nx, -WORLD_BOUND, WORLD_BOUND);
  let z = THREE.MathUtils.clamp(nz, -WORLD_BOUND, WORLD_BOUND);
  for (const box of obstacles) {
    const minX = box.minX - radius;
    const maxX = box.maxX + radius;
    const minZ = box.minZ - radius;
    const maxZ = box.maxZ + radius;
    if (x > minX && x < maxX && z > minZ && z < maxZ) {
      const dLeft = Math.abs(x - minX);
      const dRight = Math.abs(maxX - x);
      const dTop = Math.abs(z - minZ);
      const dBot = Math.abs(maxZ - z);
      const m = Math.min(dLeft, dRight, dTop, dBot);
      if (m === dLeft) x = minX;
      else if (m === dRight) x = maxX;
      else if (m === dTop) z = minZ;
      else z = maxZ;
    }
  }
  return { x, z };
}

function resolveYachtOceanBounds(nx: number, nz: number): { x: number; z: number } {
  let x = THREE.MathUtils.clamp(nx, -2450, 2450);
  let z = THREE.MathUtils.clamp(nz, -2450, 2450);
  // Keep superyachts safely offshore outside continental shoreline (±1222)
  const margin = 1222;
  if (Math.abs(x) < margin && Math.abs(z) < margin) {
    const dx = margin - Math.abs(x);
    const dz = margin - Math.abs(z);
    if (dx < dz) x = x >= 0 ? margin : -margin;
    else z = z >= 0 ? margin : -margin;
  }
  return { x, z };
}

export const PlazaViewport = forwardRef<PlazaViewportHandle, PlazaViewportProps>(
  function PlazaViewport(props, ref) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const propsRef = useRef(props);
    propsRef.current = props;

    const stateRef = useRef<{
      scene: THREE.Scene | null;
      camera: THREE.PerspectiveCamera | null;
      controls: OrbitControls | null;
      world: WorldHandles | null;
      interior: HouseInteriorHandle | null;
      shadowTex: THREE.Texture | null;
      localRig: AvatarRig | null;
      localVehicleRig: VehicleRig | null;
      localVehicleKey: string;
      localPetRig: AnimalRig | null;
      localPetKey: string;
      localPetPos: { x: number; z: number; rotY: number };
      remoteRigs: Map<
        string,
        {
          rig: AvatarRig;
          vehicleRig: VehicleRig | null;
          vehicleKey: string;
          petRig: AnimalRig | null;
          petKey: string;
          petPos: { x: number; z: number; rotY: number };
          targetX: number;
          targetY: number;
          targetZ: number;
          targetRotY: number;
          configHash: string;
        }
      >;
      localPos: { x: number; y: number; z: number; vy: number; rotY: number };
      localVel: { x: number; z: number; forwardSpeed: number; steerSmooth: number };
      savedOutdoorPos: { x: number; z: number; rotY: number };
      walkTarget: THREE.Vector3 | null;
      walkMarker: THREE.Mesh | null;
      seatId: string | null;
      manualAnim: LifeAnimation | null;
      lastMoveSentAt: number;
      lastTelemetryAt: number;
      footstepCooldown: number;
      checkpointCooldown: number;
      nearbyAction:
        | { type: 'seat'; seat: SeatSpot }
        | { type: 'fountain' }
        | { type: 'ball_grab' }
        | { type: 'ball_shoot' }
        | { type: 'enter_home'; homeId: HomeId }
        | { type: 'exit_home' }
        | null;
      lastPrompt: string | null;
    }>({
      scene: null,
      camera: null,
      controls: null,
      world: null,
      interior: null,
      shadowTex: null,
      localRig: null,
      localVehicleRig: null,
      localVehicleKey: '',
      localPetRig: null,
      localPetKey: '',
      localPetPos: { x: 1.4, z: 12.6, rotY: Math.PI },
      remoteRigs: new Map(),
      localPos: { x: 0, y: 0, z: 12, vy: 0, rotY: Math.PI },
      localVel: { x: 0, z: 0, forwardSpeed: 0, steerSmooth: 0 },
      savedOutdoorPos: { x: 0, z: 12, rotY: Math.PI },
      walkTarget: null,
      walkMarker: null,
      seatId: null,
      manualAnim: null,
      lastMoveSentAt: 0,
      lastTelemetryAt: 0,
      footstepCooldown: 0,
      checkpointCooldown: 0,
      nearbyAction: null,
      lastPrompt: null,
    });

    const moveCameraBehind = (x: number, z: number, rotY: number, dist = 7.2, height = 3.2) => {
      const s = stateRef.current;
      if (!s.camera || !s.controls) return;
      s.controls.target.set(x, 1.35, z);
      s.camera.position.set(x - Math.sin(rotY) * dist, height, z - Math.cos(rotY) * dist);
    };

    const shootCurrentBasketball = () => {
      const s = stateRef.current;
      const world = s.world;
      if (!world) return;
      const dx = world.hoopPos.x - s.localPos.x;
      const dz = world.hoopPos.z - s.localPos.z;
      const horizDist = Math.max(1.5, Math.hypot(dx, dz));
      const flightTime = Math.min(1.15, Math.max(0.65, horizDist * 0.085));
      const vx = dx / flightTime;
      const vz = dz / flightTime;
      const startY = s.localPos.y + 1.55;
      const vy = (world.hoopPos.y - startY + 0.5 * 14.5 * flightTime * flightTime) / flightTime;
      propsRef.current.onBasketballShoot({
        vx,
        vy,
        vz,
        startX: s.localPos.x + Math.sin(s.localPos.rotY) * 0.55,
        startY,
        startZ: s.localPos.z + Math.cos(s.localPos.rotY) * 0.55,
      });
      soundEffects.playBounce();
      s.manualAnim = 'cheer';
      if (s.localRig) {
        s.localRig.currentAnim = 'cheer';
        s.localRig.emoteOnceTimer = 0;
      }
    };

    const performNearbyInteraction = () => {
      const s = stateRef.current;
      const action = s.nearbyAction;
      if (!action) return;

      if (action.type === 'enter_home') {
        propsRef.current.onEnterHomeRequest(action.homeId);
      } else if (action.type === 'exit_home') {
        propsRef.current.onExitHomeRequest();
      } else if (action.type === 'seat') {
        if (s.seatId === action.seat.id) {
          s.seatId = null;
          s.manualAnim = null;
          s.localPos.x += Math.sin(action.seat.rotY) * 0.75;
          s.localPos.z += Math.cos(action.seat.rotY) * 0.75;
          s.localPos.y = 0;
        } else {
          s.seatId = action.seat.id;
          s.walkTarget = null;
          s.localPos.x = action.seat.x;
          s.localPos.y = action.seat.y;
          s.localPos.z = action.seat.z;
          s.localPos.rotY = action.seat.rotY;
          s.manualAnim = 'sit';
          if (s.localRig) s.localRig.currentAnim = 'sit';
          soundEffects.playUiPop();
        }
      } else if (action.type === 'fountain') {
        propsRef.current.onFountainWish();
        soundEffects.playFountainCoin();
        s.manualAnim = 'cheer';
        if (s.localRig) {
          s.localRig.currentAnim = 'cheer';
          s.localRig.emoteOnceTimer = 0;
        }
      } else if (action.type === 'ball_grab') {
        propsRef.current.onBasketballGrab();
        soundEffects.playBounce();
      } else if (action.type === 'ball_shoot') {
        shootCurrentBasketball();
      }
    };

    useImperativeHandle(ref, () => ({
      triggerEmote(anim: LifeAnimation) {
        const s = stateRef.current;
        if (anim !== 'sit' && anim !== 'lounge') s.seatId = null;
        s.manualAnim = anim;
        if (s.localRig) {
          s.localRig.currentAnim = anim;
          s.localRig.emoteOnceTimer = 0;
        }
        soundEffects.playUiPop();
      },
      interactNearby() {
        performNearbyInteraction();
      },
      bustGangster() {
        const s = stateRef.current;
        if (!s.world || propsRef.current.insideHomeId) return false;
        return s.world.continent.bustNearestGangster(s.localPos.x, s.localPos.z);
      },
      shootBasketball() {
        shootCurrentBasketball();
      },
      teleportTo(x: number, z: number, rotY = Math.PI) {
        const s = stateRef.current;
        s.walkTarget = null;
        s.seatId = null;
        s.manualAnim = null;
        s.localVel.forwardSpeed = 0;
        s.localPos.x = x;
        s.localPos.y = 0;
        s.localPos.z = z;
        s.localPos.rotY = rotY;
        s.localPetPos = { x: x + 1.3, z: z + 0.9, rotY };
        moveCameraBehind(x, z, rotY, propsRef.current.activeVehicleId ? 9.5 : 6.8, 3.4);
        soundEffects.playUiPop();
      },
      enterHome(homeId: HomeId) {
        const s = stateRef.current;
        const home = HOME_CATALOG.find((h) => h.id === homeId);
        const door = s.world?.homeDoors.find((d) => d.homeId === homeId);
        if (!home || !s.interior) return;
        s.savedOutdoorPos = door
          ? { x: door.exitX, z: door.exitZ, rotY: door.exitRotY }
          : { x: s.localPos.x, z: s.localPos.z, rotY: s.localPos.rotY };
        s.interior.setHomeTheme(home, propsRef.current.localAvatar.name);
        s.interior.applyDesign(propsRef.current.activeInteriorDesign || DEFAULT_HOME_INTERIOR);
        s.interior.group.visible = true;
        s.walkTarget = null;
        s.seatId = null;
        s.manualAnim = null;
        s.localVel.forwardSpeed = 0;
        s.localPos.x = s.interior.spawnPos.x;
        s.localPos.y = 0;
        s.localPos.z = s.interior.spawnPos.z;
        s.localPos.rotY = s.interior.spawnPos.rotY;
        s.localPetPos = { x: s.localPos.x + 1.1, z: s.localPos.z - 0.8, rotY: Math.PI };
        moveCameraBehind(s.localPos.x, s.localPos.z, Math.PI, 4.8, 2.7);
        soundEffects.playDoorChime();
      },
      exitHome() {
        const s = stateRef.current;
        if (s.interior) s.interior.group.visible = false;
        s.walkTarget = null;
        s.seatId = null;
        s.manualAnim = null;
        const out = s.savedOutdoorPos;
        s.localPos.x = out.x;
        s.localPos.y = 0;
        s.localPos.z = out.z;
        s.localPos.rotY = out.rotY;
        s.localPetPos = { x: out.x + 1.3, z: out.z + 0.9, rotY: out.rotY };
        moveCameraBehind(out.x, out.z, out.rotY, 7.2, 3.3);
        soundEffects.playDoorChime();
      },
      resetCamera() {
        const p = stateRef.current.localPos;
        moveCameraBehind(p.x, p.z, p.rotY, 7.2, 3.2);
      },
    }));

    // Mount Three.js scene once
    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = detectSoftwareGl();
      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.appendChild(renderer.domElement);

      const handleContextLost = (e: Event) => e.preventDefault();
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(
        52,
        container.clientWidth / Math.max(1, container.clientHeight),
        0.1,
        3800,
      );
      camera.position.set(2.4, 2.2, 16.0);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.08;
      controls.maxPolarAngle = Math.PI * 0.485;
      controls.minPolarAngle = 0.14;
      controls.minDistance = 2.0;
      controls.maxDistance = 56;
      controls.enablePan = false;
      controls.target.set(0, 1.35, 12);

      const world = buildPlazaWorld(scene, renderer, isSoftwareGl);
      const interior = buildHouseInteriorStage(scene, renderer.capabilities.getMaxAnisotropy());
      const shadowTex = createContactShadowTexture();

      const walkMarker = new THREE.Mesh(
        new THREE.RingGeometry(0.28, 0.4, 24),
        new THREE.MeshBasicMaterial({
          color: '#10b981',
          transparent: true,
          opacity: 0.85,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      walkMarker.rotation.x = -Math.PI / 2;
      walkMarker.position.y = 0.05;
      walkMarker.visible = false;
      scene.add(walkMarker);

      const localRig = createAvatarRig(
        propsRef.current.localAvatar,
        shadowTex,
        true,
        propsRef.current.localOfficeTitle,
      );
      localRig.root.position.set(0, 0, 12);
      localRig.root.rotation.y = Math.PI;
      scene.add(localRig.root);

      stateRef.current.scene = scene;
      stateRef.current.camera = camera;
      stateRef.current.controls = controls;
      stateRef.current.world = world;
      stateRef.current.interior = interior;
      stateRef.current.shadowTex = shadowTex;
      stateRef.current.localRig = localRig;
      stateRef.current.walkMarker = walkMarker;

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      const keys = new Set<string>();
      const isTyping = (t: EventTarget | null) =>
        t instanceof HTMLInputElement ||
        t instanceof HTMLTextAreaElement ||
        t instanceof HTMLSelectElement;

      const onKeyDown = (e: KeyboardEvent) => {
        if (isTyping(e.target)) return;
        keys.add(e.code);
        if (e.code === 'KeyE' && propsRef.current.entered && !propsRef.current.studioOpen) {
          performNearbyInteraction();
        }
        if (e.code === 'KeyG' && propsRef.current.activeVehicleId && !e.repeat) {
          soundEffects.playHorn();
        }
      };
      const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);

      let downX = 0;
      let downY = 0;
      const onPointerDown = (e: PointerEvent) => {
        downX = e.clientX;
        downY = e.clientY;
      };
      const onPointerUp = (e: PointerEvent) => {
        if (!propsRef.current.entered || propsRef.current.studioOpen) return;
        if (propsRef.current.activeVehicleId || propsRef.current.insideHomeId) return;
        if (e.button !== 0 || Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;

        const rect = renderer.domElement.getBoundingClientRect();
        _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        _raycaster.setFromCamera(_pointer, camera);

        const hits = _raycaster.intersectObject(world.clickableGround, false);
        if (hits.length > 0) {
          const pt = hits[0].point;
          const res = resolveOutdoorCollision(pt.x, pt.z, world.obstacles);
          stateRef.current.walkTarget = new THREE.Vector3(res.x, 0, res.z);
          stateRef.current.seatId = null;
          stateRef.current.manualAnim = null;
          walkMarker.position.set(res.x, 0.05, res.z);
          walkMarker.visible = true;
        }
      };
      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);

      const onResize = () => {
        if (!container) return;
        camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
      };
      window.addEventListener('resize', onResize);

      const clock = new THREE.Clock();
      let frameId = 0;
      let disposed = false;

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (st === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      function tick() {
        if (disposed) return;
        const dt = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();
        const cp = propsRef.current;
        const s = stateRef.current;
        let currentSpeedKmh = 0;

        if (s.localRig) {
          const allowMove = cp.entered && !cp.studioOpen;
          const isInside = Boolean(cp.insideHomeId);
          const drivingId = !isInside ? cp.activeVehicleId : null;

          if (drivingId && s.localVehicleRig) {
            // Hide character mesh completely inside vehicle/aircraft/yacht cabin
            s.localRig.root.visible = false;

            const spec = VEHICLE_CATALOG.find((v) => v.id === drivingId);
            const craftType = s.localVehicleRig.craftType || spec?.craftType || 'car';
            const isAircraft = craftType === 'jet' || craftType === 'plane' || craftType === 'helicopter';
            const isYacht = craftType === 'yacht';

            const boost = keys.has('ShiftLeft') || keys.has('ShiftRight') ? (isAircraft ? 1.45 : 1.38) : 1.0;
            const maxSpd = (spec?.maxSpeed ?? 28) * (isAircraft ? 1.55 : isYacht ? 1.35 : 1.48) * boost;
            let throttle = 0;
            let steer = 0;
            let climb = 0;
            if (allowMove) {
              if (keys.has('KeyW') || keys.has('ArrowUp')) throttle += 1;
              if (keys.has('KeyS') || keys.has('ArrowDown')) throttle -= 0.55;
              if (keys.has('KeyA') || keys.has('ArrowLeft')) steer += 1;
              if (keys.has('KeyD') || keys.has('ArrowRight')) steer -= 1;
              if (isAircraft) {
                if (keys.has('Space') || keys.has('KeyQ')) climb += 1;
                if (keys.has('KeyC') || keys.has('ControlLeft')) climb -= 1;
              }
            }

            const accelLambda = throttle !== 0 ? (isAircraft ? 2.1 : 3.2) : (isAircraft ? 0.9 : 2.3);
            s.localVel.forwardSpeed = THREE.MathUtils.damp(
              s.localVel.forwardSpeed,
              throttle * maxSpd,
              accelLambda,
              dt,
            );
            s.localVel.steerSmooth = THREE.MathUtils.damp(s.localVel.steerSmooth, steer, isYacht ? 4.2 : 8.5, dt);

            if (Math.abs(s.localVel.forwardSpeed) > 0.35 || (isAircraft && s.localPos.y > 0.4)) {
              const dir = s.localVel.forwardSpeed >= -0.2 ? 1 : -1;
              const speedFactor = THREE.MathUtils.clamp(
                1.18 - Math.abs(s.localVel.forwardSpeed) / 140,
                0.52,
                1.0,
              );
              const yawRate = isYacht ? 1.05 : isAircraft ? 1.45 : 2.1;
              s.localPos.rotY += s.localVel.steerSmooth * yawRate * speedFactor * dir * dt;
            }

            const vx = Math.sin(s.localPos.rotY) * s.localVel.forwardSpeed;
            const vz = Math.cos(s.localPos.rotY) * s.localVel.forwardSpeed;
            s.localVel.x = vx;
            s.localVel.z = vz;

            const prevX = s.localPos.x;
            const prevY = s.localPos.y;
            const prevZ = s.localPos.z;

            let nextX = prevX + vx * dt;
            let nextZ = prevZ + vz * dt;
            if (isYacht) {
              const oceanRes = resolveYachtOceanBounds(nextX, nextZ);
              nextX = oceanRes.x;
              nextZ = oceanRes.z;
              s.localPos.y = -0.25 + Math.sin(elapsed * 1.9) * 0.14;
            } else if (isAircraft) {
              nextX = THREE.MathUtils.clamp(nextX, -2450, 2450);
              nextZ = THREE.MathUtils.clamp(nextZ, -2450, 2450);
              if (s.localPos.y < 14 && Math.abs(nextX) < WORLD_BOUND && Math.abs(nextZ) < WORLD_BOUND) {
                const res = resolveOutdoorCollision(nextX, nextZ, world.obstacles, 2.2);
                nextX = res.x;
                nextZ = res.z;
              }
              const climbRate = craftType === 'jet' ? 24 : 18;
              s.localPos.vy = THREE.MathUtils.damp(s.localPos.vy, climb * climbRate, 4.5, dt);
              s.localPos.y = THREE.MathUtils.clamp(s.localPos.y + s.localPos.vy * dt, 0, 290);
            } else {
              const res = resolveOutdoorCollision(nextX, nextZ, world.obstacles, 1.45);
              nextX = res.x;
              nextZ = res.z;
              s.localPos.y = 0;
            }

            s.localPos.x = nextX;
            s.localPos.z = nextZ;

            s.localVehicleRig.root.position.set(s.localPos.x, s.localPos.y, s.localPos.z);
            s.localVehicleRig.root.rotation.y = s.localPos.rotY;

            // Smooth front-wheel steering & aerodynamic/hydrodynamic pitch + roll
            const targetSteerAngle = s.localVel.steerSmooth * 0.42;
            for (const sp of s.localVehicleRig.frontSteerPivots) {
              sp.rotation.y = targetSteerAngle;
            }
            const speedNorm = Math.min(1, Math.abs(s.localVel.forwardSpeed) / 45);
            const targetRoll = isAircraft
              ? -s.localVel.steerSmooth * 0.36
              : isYacht
                ? -s.localVel.steerSmooth * 0.08 * speedNorm + Math.sin(elapsed * 1.3) * 0.018
                : -s.localVel.steerSmooth * 0.03 * speedNorm;
            const targetPitch = isAircraft
              ? -THREE.MathUtils.clamp(s.localPos.vy / 22, -0.42, 0.42)
              : isYacht
                ? -throttle * 0.032 + Math.cos(elapsed * 1.7) * 0.015
                : -throttle * 0.016;

            s.localVehicleRig.bodyGroup.rotation.z = THREE.MathUtils.damp(
              s.localVehicleRig.bodyGroup.rotation.z,
              targetRoll,
              isAircraft ? 5.5 : 8,
              dt,
            );
            s.localVehicleRig.bodyGroup.rotation.x = THREE.MathUtils.damp(
              s.localVehicleRig.bodyGroup.rotation.x,
              targetPitch,
              isAircraft ? 5.5 : 7,
              dt,
            );
            s.localVehicleRig.bodyGroup.position.y = isAircraft || isYacht
              ? 0
              : Math.sin(elapsed * 22) * 0.004 * speedNorm;

            for (const wm of s.localVehicleRig.wheels) {
              wm.rotation.x += s.localVel.forwardSpeed * dt * 2.5;
            }
            if (s.localVehicleRig.rotors) {
              for (const r of s.localVehicleRig.rotors) {
                if (r.position.z < -2) r.rotation.x += 26 * dt;
                else if (craftType === 'helicopter') r.rotation.y += 22 * dt;
                else r.rotation.z += 32 * dt;
              }
            }
            if (s.localVehicleRig.landingGear) {
              const gearVisible = s.localPos.y <= 4.0;
              for (const g of s.localVehicleRig.landingGear) {
                g.visible = gearVisible;
              }
            }

            s.localRig.root.position.set(s.localPos.x, s.localPos.y, s.localPos.z);
            s.localRig.root.rotation.y = s.localPos.rotY;
            s.localRig.currentAnim = 'drive';

            const denom = (spec?.maxSpeed ?? 30) * (isAircraft ? 1.55 : isYacht ? 1.35 : 1.48);
            const ratio = Math.min(1, Math.abs(s.localVel.forwardSpeed) / denom);
            currentSpeedKmh = Math.round(ratio * (spec?.topSpeedKmh ?? 300) * (boost > 1 ? 1.12 : 1));

            // Dynamic FOV widening during high-speed driving/flight
            const targetFov = 52 + ratio * (isAircraft ? 20 : 15);
            if (Math.abs(camera.fov - targetFov) > 0.05) {
              camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 4.5, dt);
              camera.updateProjectionMatrix();
            }

            if (cp.cameraMode !== 'free') {
              _deltaMove.set(nextX - prevX, s.localPos.y - prevY, nextZ - prevZ);
              camera.position.add(_deltaMove);
              controls.target.add(_deltaMove);
              if (cp.cameraMode === 'follow' && (Math.abs(s.localVel.forwardSpeed) > 3.5 || isAircraft || isYacht)) {
                const baseBack = isYacht ? 28 : craftType === 'jet' ? 22 : isAircraft ? 15 : 6.2;
                const dist = Math.max(
                  baseBack,
                  Math.hypot(camera.position.x - controls.target.x, camera.position.z - controls.target.z),
                );
                const targetCamY = isYacht
                  ? s.localPos.y + 9.5
                  : isAircraft
                    ? s.localPos.y + 6.5
                    : Math.max(2.6, Math.min(4.8, camera.position.y));
                _desiredCamPos.set(
                  s.localPos.x - Math.sin(s.localPos.rotY) * dist,
                  targetCamY,
                  s.localPos.z - Math.cos(s.localPos.rotY) * dist,
                );
                camera.position.lerp(_desiredCamPos, 1 - Math.exp(-2.4 * dt));
              }
            }
          } else {
            // Smoothly restore normal FOV when on foot
            if (Math.abs(camera.fov - 52) > 0.05) {
              camera.fov = THREE.MathUtils.damp(camera.fov, 52, 6, dt);
              camera.updateProjectionMatrix();
            }

            let inputF = 0;
            let inputR = 0;
            const running = keys.has('ShiftLeft') || keys.has('ShiftRight');
            if (allowMove) {
              if (keys.has('KeyW') || keys.has('ArrowUp')) inputF += 1;
              if (keys.has('KeyS') || keys.has('ArrowDown')) inputF -= 1;
              if (keys.has('KeyD') || keys.has('ArrowRight')) inputR += 1;
              if (keys.has('KeyA') || keys.has('ArrowLeft')) inputR -= 1;
            }

            if (inputF !== 0 || inputR !== 0) {
              s.walkTarget = null;
              s.seatId = null;
              s.manualAnim = null;
              if (s.walkMarker) s.walkMarker.visible = false;
              camera.getWorldDirection(_camForward);
              _camForward.y = 0;
              if (_camForward.lengthSq() < 0.0001) _camForward.set(0, 0, -1);
              _camForward.normalize();
              _camRight.crossVectors(_camForward, _up).normalize();
              _moveDir
                .set(0, 0, 0)
                .addScaledVector(_camForward, inputF)
                .addScaledVector(_camRight, inputR)
                .normalize();
            } else if (s.walkTarget && allowMove && !isInside) {
              const dx = s.walkTarget.x - s.localPos.x;
              const dz = s.walkTarget.z - s.localPos.z;
              const dist = Math.hypot(dx, dz);
              if (dist < 0.3) {
                s.walkTarget = null;
                if (s.walkMarker) s.walkMarker.visible = false;
                _moveDir.set(0, 0, 0);
              } else {
                _moveDir.set(dx / dist, 0, dz / dist);
              }
            } else {
              _moveDir.set(0, 0, 0);
            }

            const spd = running ? 8.2 : 4.2;
            const moving = _moveDir.lengthSq() > 0.001;
            if (moving) {
              s.localVel.x = THREE.MathUtils.damp(s.localVel.x, _moveDir.x * spd, 14, dt);
              s.localVel.z = THREE.MathUtils.damp(s.localVel.z, _moveDir.z * spd, 14, dt);
              const prevX = s.localPos.x;
              const prevZ = s.localPos.z;
              let nextX = prevX + s.localVel.x * dt;
              let nextZ = prevZ + s.localVel.z * dt;
              if (isInside) {
                nextX = THREE.MathUtils.clamp(
                  nextX,
                  INTERIOR_ORIGIN_X - INTERIOR_HALF_W,
                  INTERIOR_ORIGIN_X + INTERIOR_HALF_W,
                );
                nextZ = THREE.MathUtils.clamp(
                  nextZ,
                  INTERIOR_ORIGIN_Z - INTERIOR_HALF_D,
                  INTERIOR_ORIGIN_Z + INTERIOR_HALF_D,
                );
              } else {
                const r = resolveOutdoorCollision(nextX, nextZ, world.obstacles);
                nextX = r.x;
                nextZ = r.z;
              }
              s.localPos.x = nextX;
              s.localPos.z = nextZ;

              const targetRot = Math.atan2(_moveDir.x, _moveDir.z);
              let diff = targetRot - s.localPos.rotY;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              s.localPos.rotY += diff * (1 - Math.exp(-12 * dt));

              if (cp.cameraMode !== 'free') {
                _deltaMove.set(nextX - prevX, 0, nextZ - prevZ);
                camera.position.add(_deltaMove);
                controls.target.add(_deltaMove);
              }

              s.footstepCooldown -= dt;
              if (s.footstepCooldown <= 0 && s.localPos.y <= 0.02) {
                soundEffects.playFootstep(running);
                s.footstepCooldown = running ? 0.26 : 0.4;
              }
            } else {
              s.localVel.x = THREE.MathUtils.damp(s.localVel.x, 0, 14, dt);
              s.localVel.z = THREE.MathUtils.damp(s.localVel.z, 0, 14, dt);
            }

            if (allowMove && keys.has('Space') && s.localPos.y <= 0.01 && !s.seatId) {
              s.localPos.vy = 6.0;
              s.manualAnim = null;
            }
            if (s.localPos.y > 0 || s.localPos.vy > 0) {
              s.localPos.vy -= 16.5 * dt;
              s.localPos.y += s.localPos.vy * dt;
              if (s.localPos.y <= 0) {
                s.localPos.y = 0;
                s.localPos.vy = 0;
              }
            }

            let nextAnim: LifeAnimation = 'idle';
            if (s.localPos.y > 0.06) nextAnim = 'jump';
            else if (moving) nextAnim = running ? 'run' : 'walk';
            else if (s.seatId) nextAnim = 'sit';
            else if (s.manualAnim) nextAnim = s.manualAnim;

            if (s.localRig.currentAnim !== nextAnim) s.localRig.currentAnim = nextAnim;
            if (s.manualAnim && s.localRig.currentAnim === 'idle') s.manualAnim = null;

            s.localRig.root.position.set(s.localPos.x, s.localPos.y, s.localPos.z);
            s.localRig.root.rotation.y = s.localPos.rotY;
          }

          s.localRig.speakingLevel = cp.localSpeakingLevel;
          s.localRig.micEnabled = cp.localMicEnabled;
          s.localRig.chatMessage = cp.localChatBubble?.text ?? null;
          s.localRig.chatExpiresAt = cp.localChatBubble?.expiresAt ?? 0;
          updateAvatarAnimation(s.localRig, dt);
          updateAvatarNameplate(s.localRig, Date.now());

          // Update local following 3D companion pet
          if (s.localPetRig) {
            const hidePet = Boolean(drivingId);
            s.localPetRig.root.visible = !hidePet;
            if (!hidePet) {
              const goalX = s.localPos.x - Math.sin(s.localPos.rotY) * 1.45 + Math.cos(s.localPos.rotY) * 0.95;
              const goalZ = s.localPos.z - Math.cos(s.localPos.rotY) * 1.45 - Math.sin(s.localPos.rotY) * 0.95;
              const dx = goalX - s.localPetPos.x;
              const dz = goalZ - s.localPetPos.z;
              const dist = Math.hypot(dx, dz);
              if (dist > 28) {
                s.localPetPos.x = goalX;
                s.localPetPos.z = goalZ;
              } else if (dist > 0.35) {
                const pSpd = Math.min(10, dist * 3.5);
                s.localPetPos.x += (dx / dist) * pSpd * dt;
                s.localPetPos.z += (dz / dist) * pSpd * dt;
                const tr = Math.atan2(dx, dz);
                let rd = tr - s.localPetPos.rotY;
                while (rd > Math.PI) rd -= Math.PI * 2;
                while (rd < -Math.PI) rd += Math.PI * 2;
                s.localPetPos.rotY += rd * (1 - Math.exp(-8 * dt));
                animateAnimalRig(s.localPetRig, pSpd, dt);
              } else {
                animateAnimalRig(s.localPetRig, 0, dt);
              }
              s.localPetRig.root.position.set(s.localPetPos.x, 0, s.localPetPos.z);
              s.localPetRig.root.rotation.y = s.localPetPos.rotY;
            }
          }

          if (s.walkMarker && s.walkMarker.visible) {
            s.walkMarker.rotation.z = elapsed * 2.0;
          }

          // Active Mission Checkpoint Beacon & Arrival check
          let checkpointDist: number | null = null;
          if (cp.activeCheckpoint && !isInside) {
            world.missionBeacon.visible = true;
            world.missionBeacon.position.set(cp.activeCheckpoint.x, 0, cp.activeCheckpoint.z);
            s.checkpointCooldown = Math.max(0, s.checkpointCooldown - dt);
            checkpointDist = Math.hypot(
              s.localPos.x - cp.activeCheckpoint.x,
              s.localPos.z - cp.activeCheckpoint.z,
            );
            const craftT = s.localVehicleRig?.craftType;
            const triggerRadius =
              craftT === 'jet' || craftT === 'plane' || craftT === 'helicopter' || craftT === 'yacht'
                ? 26
                : drivingId
                  ? 6.2
                  : 4.2;
            if (checkpointDist < triggerRadius && s.checkpointCooldown <= 0) {
              s.checkpointCooldown = 1.6;
              cp.onCheckpointReached();
            }
          } else {
            world.missionBeacon.visible = false;
          }

          // Camera choreography
          if (!cp.entered || cp.studioOpen) {
            _desiredTarget.set(s.localPos.x + 0.55, s.localPos.y + 1.15, s.localPos.z);
            _desiredCamPos.set(
              s.localPos.x + Math.sin(s.localPos.rotY) * 2.8 + 0.72,
              s.localPos.y + 1.45,
              s.localPos.z + Math.cos(s.localPos.rotY) * 2.8,
            );
            controls.target.lerp(_desiredTarget, 1 - Math.exp(-7 * dt));
            camera.position.lerp(_desiredCamPos, 1 - Math.exp(-7 * dt));
            s.localRig.nameplateSprite.visible = false;
          } else if (cp.cameraMode === 'first-person') {
            s.localRig.bodyGroup.visible = false;
            s.localRig.nameplateSprite.visible = false;
            const eyeY = s.localPos.y + (drivingId ? 1.15 : 1.58);
            _desiredCamPos.set(s.localPos.x, eyeY, s.localPos.z);
            camera.position.lerp(_desiredCamPos, 1 - Math.exp(-16 * dt));
            _desiredTarget.set(
              s.localPos.x + Math.sin(s.localPos.rotY) * 6,
              eyeY - 0.1,
              s.localPos.z + Math.cos(s.localPos.rotY) * 6,
            );
            controls.target.lerp(_desiredTarget, 1 - Math.exp(-16 * dt));
          } else {
            s.localRig.bodyGroup.visible = true;
            s.localRig.nameplateSprite.visible = true;
            if (cp.cameraMode === 'follow') {
              _desiredTarget.set(s.localPos.x, s.localPos.y + (drivingId ? 1.1 : 1.35), s.localPos.z);
              controls.target.lerp(_desiredTarget, 1 - Math.exp(-12 * dt));
            }
          }

          // Nearby context prompt detection
          let prompt: string | null = null;
          let nearbyAction: typeof s.nearbyAction = null;

          if (cp.entered && !cp.studioOpen && !drivingId) {
            if (isInside && s.interior) {
              if (
                Math.hypot(
                  s.localPos.x - s.interior.exitDoorPos.x,
                  s.localPos.z - s.interior.exitDoorPos.z,
                ) < 2.6
              ) {
                prompt = 'Press E to Exit Home back to the City';
                nearbyAction = { type: 'exit_home' };
              } else {
                for (const seat of s.interior.seats) {
                  if (Math.hypot(s.localPos.x - seat.x, s.localPos.z - seat.z) < 2.1) {
                    prompt =
                      s.seatId === seat.id
                        ? `Press E to stand up from ${seat.label}`
                        : `Press E to relax on ${seat.label}`;
                    nearbyAction = { type: 'seat', seat };
                    break;
                  }
                }
              }
            } else {
              // Check owned home front doors
              for (const door of world.homeDoors) {
                if (Math.hypot(s.localPos.x - door.x, s.localPos.z - door.z) < 3.1) {
                  const hMeta = HOME_CATALOG.find((h) => h.id === door.homeId);
                  if (cp.ownedHomes.includes(door.homeId)) {
                    prompt = `Press E to Enter ${hMeta?.name ?? 'Your Home'}`;
                    nearbyAction = { type: 'enter_home', homeId: door.homeId };
                  } else {
                    prompt = `${hMeta?.name} is For Sale — Open World Hub to Buy`;
                  }
                  break;
                }
              }

              if (!prompt) {
                const ball = cp.worldState.basketball;
                if (ball.holderId === cp.localPlayerId) {
                  prompt = 'Press E or Shoot button to shoot toward the hoop';
                  nearbyAction = { type: 'ball_shoot' };
                } else if (
                  !ball.holderId &&
                  Math.hypot(s.localPos.x - ball.x, s.localPos.z - ball.z) < 2.4
                ) {
                  prompt = 'Press E to pick up basketball';
                  nearbyAction = { type: 'ball_grab' };
                } else if (Math.hypot(s.localPos.x, s.localPos.z) < 5.6) {
                  prompt = 'Press E to toss a lucky coin in Freedom Fountain';
                  nearbyAction = { type: 'fountain' };
                } else {
                  for (const seat of world.seats) {
                    if (Math.hypot(s.localPos.x - seat.x, s.localPos.z - seat.z) < 2.4) {
                      prompt =
                        s.seatId === seat.id
                          ? `Press E to stand up from ${seat.label}`
                          : `Press E to sit on ${seat.label}`;
                      nearbyAction = { type: 'seat', seat };
                      break;
                    }
                  }
                }
              }
            }
          }

          s.nearbyAction = nearbyAction;
          if (prompt !== s.lastPrompt) {
            s.lastPrompt = prompt;
            cp.onNearbyPromptChange(prompt);
          }

          const nowMs = performance.now();
          if (cp.entered && nowMs - s.lastMoveSentAt > 55) {
            s.lastMoveSentAt = nowMs;
            cp.onLocalMove({
              x: Number(s.localPos.x.toFixed(2)),
              y: Number(s.localPos.y.toFixed(2)),
              z: Number(s.localPos.z.toFixed(2)),
              rotY: Number(s.localPos.rotY.toFixed(3)),
              vx: Number(s.localVel.x.toFixed(2)),
              vz: Number(s.localVel.z.toFixed(2)),
              anim: s.localRig.currentAnim,
              seatId: s.seatId,
              vehicleId: drivingId,
              vehicleColor: cp.activeVehicleColor,
              activePetId: cp.activePetId,
              insideHomeId: cp.insideHomeId,
            });
          }

          // Ensure avatar is visible whenever NOT driving
          if (!drivingId) {
            s.localRig.root.visible = true;
          }

          // Update continent Police, Gangsters & National Zoo animals
          const npcStatus = world.continent.update(
            dt,
            elapsed,
            isInside ? s.savedOutdoorPos.x : s.localPos.x,
            isInside ? s.savedOutdoorPos.z : s.localPos.z,
            currentSpeedKmh,
            cp.wantedLevel,
            isInside,
          );
          if (npcStatus.speedingNearPolice && cp.entered) {
            cp.onSpeedingNearPolice();
          }
          if (npcStatus.policeCaughtPlayer && cp.entered && cp.wantedLevel > 0) {
            cp.onPoliceCaught();
          }

          if (cp.entered && nowMs - s.lastTelemetryAt > 140) {
            s.lastTelemetryAt = nowMs;
            cp.onTelemetryUpdate({
              x: isInside ? s.savedOutdoorPos.x : s.localPos.x,
              z: isInside ? s.savedOutdoorPos.z : s.localPos.z,
              rotY: s.localPos.rotY,
              speedKmh: currentSpeedKmh,
              altitudeM: Math.max(0, Math.round(s.localPos.y)),
              checkpointDist: checkpointDist !== null ? Math.round(checkpointDist) : null,
              canBustGangster: !isInside && npcStatus.nearestGangsterDist < 7.5,
              npcDots: world.continent.getRadarDots(),
            });
          }
        }

        // Update remote players, vehicles, aircraft, yachts, and following pets
        const remotePositions = new Map<string, { x: number; z: number }>();
        const nowEpoch = Date.now();
        for (const [id, entry] of s.remoteRigs.entries()) {
          const prevX = entry.rig.root.position.x;
          const prevZ = entry.rig.root.position.z;
          const nx = THREE.MathUtils.damp(prevX, entry.targetX, 12, dt);
          const ny = THREE.MathUtils.damp(entry.rig.root.position.y, entry.targetY, 12, dt);
          const nz = THREE.MathUtils.damp(prevZ, entry.targetZ, 12, dt);

          let rotDiff = entry.targetRotY - entry.rig.root.rotation.y;
          while (rotDiff > Math.PI) rotDiff -= Math.PI * 2;
          while (rotDiff < -Math.PI) rotDiff += Math.PI * 2;
          const nRotY = entry.rig.root.rotation.y + rotDiff * (1 - Math.exp(-12 * dt));

          if (entry.vehicleRig) {
            entry.vehicleRig.root.position.set(nx, ny, nz);
            entry.vehicleRig.root.rotation.y = nRotY;
            const moveDist = Math.hypot(nx - prevX, nz - prevZ);
            for (const wm of entry.vehicleRig.wheels) wm.rotation.x += moveDist * 2.4;
            if (entry.vehicleRig.rotors) {
              for (const r of entry.vehicleRig.rotors) {
                if (r.position.z < -2) r.rotation.x += 26 * dt;
                else if (entry.vehicleRig.craftType === 'helicopter') r.rotation.y += 22 * dt;
                else r.rotation.z += 32 * dt;
              }
            }
            if (entry.vehicleRig.landingGear) {
              const gearVis = ny <= 4.0;
              for (const g of entry.vehicleRig.landingGear) g.visible = gearVis;
            }
            const off = entry.vehicleRig.seatOffset;
            const sinR = Math.sin(nRotY);
            const cosR = Math.cos(nRotY);
            entry.rig.root.position.set(
              nx + off.x * cosR + off.z * sinR,
              ny + off.y,
              nz - off.x * sinR + off.z * cosR,
            );
            entry.rig.root.rotation.y = nRotY;
          } else {
            entry.rig.root.position.set(nx, ny, nz);
            entry.rig.root.rotation.y = nRotY;
          }

          if (entry.petRig) {
            entry.petRig.root.visible = !entry.vehicleRig;
            if (!entry.vehicleRig) {
              const gx = nx - Math.sin(nRotY) * 1.4 + Math.cos(nRotY) * 0.9;
              const gz = nz - Math.cos(nRotY) * 1.4 - Math.sin(nRotY) * 0.9;
              entry.petPos.x = THREE.MathUtils.damp(entry.petPos.x, gx, 5, dt);
              entry.petPos.z = THREE.MathUtils.damp(entry.petPos.z, gz, 5, dt);
              const pd = Math.hypot(gx - entry.petPos.x, gz - entry.petPos.z);
              entry.petRig.root.position.set(entry.petPos.x, 0, entry.petPos.z);
              entry.petRig.root.rotation.y = nRotY;
              animateAnimalRig(entry.petRig, pd * 3, dt);
            }
          }

          updateAvatarAnimation(entry.rig, dt);
          updateAvatarNameplate(entry.rig, nowEpoch);
          remotePositions.set(id, { x: nx, z: nz });
        }

        camera.getWorldDirection(_camForward);
        cp.onSpatialListenerUpdate(
          { x: s.localPos.x, z: s.localPos.z, yaw: Math.atan2(_camForward.x, _camForward.z) },
          remotePositions,
        );

        const ball = cp.worldState.basketball;
        world.basketballMesh.position.x = THREE.MathUtils.damp(world.basketballMesh.position.x, ball.x, 18, dt);
        world.basketballMesh.position.y = THREE.MathUtils.damp(world.basketballMesh.position.y, ball.y, 18, dt);
        world.basketballMesh.position.z = THREE.MathUtils.damp(world.basketballMesh.position.z, ball.z, 18, dt);

        world.updateWorld(dt, elapsed, cp.worldState.timeOfDay);
        controls.update();
        renderer.render(scene, camera);

        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('resize', onResize);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        controls.dispose();
        if (stateRef.current.localRig) disposeAvatarRig(stateRef.current.localRig);
        stateRef.current.localVehicleRig?.dispose();
        stateRef.current.localPetRig?.dispose();
        for (const entry of stateRef.current.remoteRigs.values()) {
          disposeAvatarRig(entry.rig);
          entry.vehicleRig?.dispose();
          entry.petRig?.dispose();
        }
        stateRef.current.remoteRigs.clear();
        world.dispose();
        interior.dispose();
        shadowTex.dispose();
        walkMarker.geometry.dispose();
        (walkMarker.material as THREE.Material).dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }, []);

    // Rebuild local avatar on customization
    useEffect(() => {
      const s = stateRef.current;
      if (!s.scene || !s.shadowTex) return;
      const prevAnim = s.localRig?.currentAnim ?? 'idle';
      if (s.localRig) {
        s.scene.remove(s.localRig.root);
        disposeAvatarRig(s.localRig);
      }
      const next = createAvatarRig(props.localAvatar, s.shadowTex, true, props.localOfficeTitle);
      next.currentAnim = prevAnim;
      next.root.position.set(s.localPos.x, s.localPos.y, s.localPos.z);
      next.root.rotation.y = s.localPos.rotY;
      s.scene.add(next.root);
      s.localRig = next;
    }, [props.localAvatar]);

    // Update local elected regalia
    useEffect(() => {
      if (stateRef.current.localRig) {
        updateAvatarOfficeRegalia(stateRef.current.localRig, props.localOfficeTitle);
      }
    }, [props.localOfficeTitle]);

    // Sync local 3D vehicle
    useEffect(() => {
      const s = stateRef.current;
      if (!s.scene || !s.shadowTex) return;
      const effectiveId = props.insideHomeId ? null : props.activeVehicleId;
      const nextKey = effectiveId ? `${effectiveId}|${props.activeVehicleColor}` : '';
      if (nextKey === s.localVehicleKey) return;

      if (s.localVehicleRig) {
        s.scene.remove(s.localVehicleRig.root);
        s.localVehicleRig.dispose();
        s.localVehicleRig = null;
      }
      s.localVehicleKey = nextKey;

      if (effectiveId) {
        const vRig = createVehicleMesh(effectiveId, props.activeVehicleColor, s.shadowTex);
        if (vRig.craftType === 'yacht') {
          // Automatically moor superyacht offshore by Eko Superyacht Marina if currently on land
          if (Math.max(Math.abs(s.localPos.x), Math.abs(s.localPos.z)) < 1222) {
            s.localPos.x = 1272;
            s.localPos.z = -260;
            s.localPos.rotY = Math.PI * 0.5;
          }
          s.localPos.y = -0.25;
          moveCameraBehind(s.localPos.x, s.localPos.z, s.localPos.rotY, 26, 9.5);
        } else if (vRig.craftType === 'jet' || vRig.craftType === 'plane' || vRig.craftType === 'helicopter') {
          if (Math.max(Math.abs(s.localPos.x), Math.abs(s.localPos.z)) > WORLD_BOUND) {
            s.localPos.x = 1090;
            s.localPos.z = -90;
            s.localPos.rotY = 0;
          }
          s.localPos.y = Math.max(0, s.localPos.y);
          moveCameraBehind(
            s.localPos.x,
            s.localPos.z,
            s.localPos.rotY,
            vRig.craftType === 'jet' ? 21 : 14,
            6.5,
          );
        }
        if (s.controls) {
          s.controls.maxDistance =
            vRig.craftType === 'yacht' || vRig.craftType === 'jet' || vRig.craftType === 'plane' || vRig.craftType === 'helicopter'
              ? 120
              : 56;
        }
        vRig.root.position.set(s.localPos.x, s.localPos.y, s.localPos.z);
        vRig.root.rotation.y = s.localPos.rotY;
        s.scene.add(vRig.root);
        s.localVehicleRig = vRig;
        s.seatId = null;
        s.walkTarget = null;
      } else {
        if (Math.max(Math.abs(s.localPos.x), Math.abs(s.localPos.z)) > WORLD_BOUND - 5) {
          // Safely dock & step onto Eko Superyacht Marina Pier
          s.localPos.x = 1152;
          s.localPos.z = -260;
          s.localPos.rotY = -Math.PI * 0.5;
        }
        s.localPos.y = 0;
        s.localPos.vy = 0;
        s.localVel.forwardSpeed = 0;
        if (s.controls) s.controls.maxDistance = 56;
        moveCameraBehind(s.localPos.x, s.localPos.z, s.localPos.rotY, 7.2, 3.3);
      }
    }, [props.activeVehicleId, props.activeVehicleColor, props.insideHomeId]);

    // Sync local 3D pet companion
    useEffect(() => {
      const s = stateRef.current;
      if (!s.scene || !s.shadowTex) return;
      const key = props.activePetId ?? '';
      if (key === s.localPetKey) return;
      if (s.localPetRig) {
        s.scene.remove(s.localPetRig.root);
        s.localPetRig.dispose();
        s.localPetRig = null;
      }
      s.localPetKey = key;
      if (props.activePetId) {
        const pRig = createPetCompanionRig(props.activePetId, s.shadowTex);
        s.localPetPos = { x: s.localPos.x + 1.2, z: s.localPos.z + 1.0, rotY: s.localPos.rotY };
        pRig.root.position.set(s.localPetPos.x, 0, s.localPetPos.z);
        s.scene.add(pRig.root);
        s.localPetRig = pRig;
      }
    }, [props.activePetId]);

    // Sync 3D Home & Land signboards
    useEffect(() => {
      stateRef.current.world?.updateHomeSigns(props.worldState.homeOwners);
    }, [props.worldState.homeOwners]);

    useEffect(() => {
      stateRef.current.world?.updateLandSigns(props.worldState.landOwners);
    }, [props.worldState.landOwners]);

    useEffect(() => {
      stateRef.current.world?.continent.syncLandBuilds(props.worldState.landBuilds || {});
    }, [props.worldState.landBuilds]);

    useEffect(() => {
      if (stateRef.current.interior && props.activeInteriorDesign) {
        stateRef.current.interior.applyDesign(props.activeInteriorDesign);
      }
    }, [props.activeInteriorDesign]);

    // Sync remote players, vehicles & pets
    useEffect(() => {
      const s = stateRef.current;
      if (!s.scene || !s.shadowTex) return;
      const activeIds = new Set<string>();

      for (const player of props.remotePlayers) {
        if (player.id === props.localPlayerId) continue;
        // Only show remote players in the same interior if either is inside
        const sameZone = (player.insideHomeId ?? null) === (props.insideHomeId ?? null);
        activeIds.add(player.id);

        const cfgHash = JSON.stringify(player.avatar);
        let entry = s.remoteRigs.get(player.id);

        if (!entry) {
          const rig = createAvatarRig(player.avatar, s.shadowTex, false, player.officeTitle);
          rig.root.position.set(player.x, player.y, player.z);
          rig.root.rotation.y = player.rotY;
          s.scene.add(rig.root);
          entry = {
            rig,
            vehicleRig: null,
            vehicleKey: '',
            petRig: null,
            petKey: '',
            petPos: { x: player.x + 1.1, z: player.z + 0.9, rotY: player.rotY },
            targetX: player.x,
            targetY: player.y,
            targetZ: player.z,
            targetRotY: player.rotY,
            configHash: cfgHash,
          };
          s.remoteRigs.set(player.id, entry);
        } else if (entry.configHash !== cfgHash) {
          s.scene.remove(entry.rig.root);
          disposeAvatarRig(entry.rig);
          const rig = createAvatarRig(player.avatar, s.shadowTex, false, player.officeTitle);
          rig.root.position.set(player.x, player.y, player.z);
          rig.root.rotation.y = player.rotY;
          s.scene.add(rig.root);
          entry.rig = rig;
          entry.configHash = cfgHash;
        }

        entry.rig.root.visible = sameZone && !player.vehicleId;

        const vKey = sameZone && player.vehicleId ? `${player.vehicleId}|${player.vehicleColor}` : '';
        if (vKey !== entry.vehicleKey) {
          if (entry.vehicleRig) {
            s.scene.remove(entry.vehicleRig.root);
            entry.vehicleRig.dispose();
            entry.vehicleRig = null;
          }
          entry.vehicleKey = vKey;
          if (sameZone && player.vehicleId) {
            const vRig = createVehicleMesh(player.vehicleId, player.vehicleColor, s.shadowTex);
            vRig.root.position.set(player.x, 0, player.z);
            s.scene.add(vRig.root);
            entry.vehicleRig = vRig;
          }
        }

        const pKey = sameZone && player.activePetId ? player.activePetId : '';
        if (pKey !== entry.petKey) {
          if (entry.petRig) {
            s.scene.remove(entry.petRig.root);
            entry.petRig.dispose();
            entry.petRig = null;
          }
          entry.petKey = pKey;
          if (sameZone && player.activePetId) {
            const pRig = createPetCompanionRig(player.activePetId, s.shadowTex);
            entry.petPos = { x: player.x + 1.2, z: player.z + 0.9, rotY: player.rotY };
            pRig.root.position.set(entry.petPos.x, 0, entry.petPos.z);
            s.scene.add(pRig.root);
            entry.petRig = pRig;
          }
        }

        updateAvatarOfficeRegalia(entry.rig, player.officeTitle);
        entry.targetX = player.x;
        entry.targetY = player.y;
        entry.targetZ = player.z;
        entry.targetRotY = player.rotY;
        entry.rig.currentAnim = player.anim;
        entry.rig.speakingLevel = player.speakingLevel;
        entry.rig.micEnabled = player.micEnabled;
        entry.rig.chatMessage = player.chatMessage;
        entry.rig.chatExpiresAt = player.chatExpiresAt;
      }

      for (const [id, entry] of Array.from(s.remoteRigs.entries())) {
        if (!activeIds.has(id)) {
          s.scene.remove(entry.rig.root);
          disposeAvatarRig(entry.rig);
          entry.vehicleRig?.dispose();
          if (entry.vehicleRig) s.scene.remove(entry.vehicleRig.root);
          entry.petRig?.dispose();
          if (entry.petRig) s.scene.remove(entry.petRig.root);
          s.remoteRigs.delete(id);
        }
      }
    }, [props.remotePlayers, props.localPlayerId, props.insideHomeId]);

    return <div ref={mountRef} className="w-full h-full relative" />;
  },
);
