import { useRef, useState, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Box, Sphere, Cylinder, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useGame } from './store';
import { isPressed } from './input';

// --- Player ---
export function Player() {
  const ref = useRef<THREE.Group>(null);
  const [pos, setPos] = useState<[number, number, number]>([0, 0.6, 0]);
  const [rot, setRot] = useState(0);
  const inVehicle = useGame((s) => s.inVehicle);

  useFrame((_, dt) => {
    if (!ref.current || inVehicle) return;
    const speed = isPressed('shift') ? 7 : 3.5;
    let dx = 0, dz = 0;
    if (isPressed('w') || isPressed('arrowup')) dz -= 1;
    if (isPressed('s') || isPressed('arrowdown')) dz += 1;
    if (isPressed('a') || isPressed('arrowleft')) dx -= 1;
    if (isPressed('d') || isPressed('arrowright')) dx += 1;
    const len = Math.hypot(dx, dz) || 1;
    dx /= len; dz /= len;
    const nx = pos[0] + dx * speed * dt;
    const nz = pos[2] + dz * speed * dt;
    setPos([nx, 0.6, nz]);
    if (dx || dz) setRot(Math.atan2(dx, dz));
    ref.current.position.set(nx, 0.6, nz);
    ref.current.rotation.y = rot;
    (window as any).__playerPos = new THREE.Vector3(nx, 0.6, nz);
  });

  if (inVehicle) return null;
  return (
    <group ref={ref} position={pos}>
      <Cylinder args={[0.35, 0.35, 1.2, 12]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#3b82f6" />
      </Cylinder>
      <Sphere args={[0.3, 12, 12]} position={[0, 0.9, 0]}>
        <meshStandardMaterial color="#fbbf24" />
      </Sphere>
    </group>
  );
}

// --- Vehicle ---
export function Vehicle() {
  const ref = useRef<THREE.Group>(null);
  const [pos, setPos] = useState<[number, number, number]>([8, 0.5, 0]);
  const [rot, setRot] = useState(0);
  const inVehicle = useGame((s) => s.inVehicle);

  useFrame((_, dt) => {
    if (!ref.current || !inVehicle) return;
    let throttle = 0, steer = 0;
    if (isPressed('w') || isPressed('arrowup')) throttle += 1;
    if (isPressed('s') || isPressed('arrowdown')) throttle -= 1;
    if (isPressed('a') || isPressed('arrowleft')) steer += 1;
    if (isPressed('d') || isPressed('arrowright')) steer -= 1;
    const speed = 12;
    const newRot = rot + steer * 2.5 * dt;
    const nx = pos[0] + Math.sin(newRot) * throttle * speed * dt;
    const nz = pos[2] + Math.cos(newRot) * throttle * speed * dt;
    setPos([nx, 0.5, nz]);
    setRot(newRot);
    ref.current.position.set(nx, 0.5, nz);
    ref.current.rotation.y = newRot;
    (window as any).__vehiclePos = new THREE.Vector3(nx, 0.5, nz);
  });

  if (!inVehicle) return null;
  return (
    <group ref={ref} position={pos}>
      <Box args={[2, 0.8, 4]} position={[0, 0.4, 0]}>
        <meshStandardMaterial color="#ef4444" />
      </Box>
      <Box args={[1.6, 0.6, 1.6]} position={[0, 1.0, -0.4]}>
        <meshStandardMaterial color="#1f2937" />
      </Box>
    </group>
  );
}

// --- City ---
export function City() {
  const buildings = useMemo(() => {
    const arr: { x: number; z: number; w: number; h: number; d: number; color: string }[] = [];
    for (let x = -40; x <= 40; x += 8) {
      for (let z = -40; z <= 40; z += 8) {
        if (Math.abs(x) < 6 && Math.abs(z) < 6) continue;
        if (Math.random() < 0.3) continue;
        arr.push({
          x, z,
          w: 5 + Math.random() * 2,
          h: 6 + Math.random() * 18,
          d: 5 + Math.random() * 2,
          color: `hsl(${200 + Math.random() * 60}, 20%, ${25 + Math.random() * 15}%)`,
        });
      }
    }
    return arr;
  }, []);

  return (
    <group>
      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#0d1220" roughness={0.3} metalness={0.4} />
      </mesh>
      {/* roads */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[200, 14]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.2} metalness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[14, 200]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.2} metalness={0.6} />
      </mesh>
      {buildings.map((b, i) => (
        <Box key={i} args={[b.w, b.h, b.d]} position={[b.x, b.h / 2, b.z]}>
          <meshStandardMaterial color={b.color} />
        </Box>
      ))}
    </group>
  );
}

// --- Palm trees ---
export function PalmTrees() {
  const trees = useMemo(() => Array.from({ length: 24 }, () => ({
    x: (Math.random() - 0.5) * 70,
    z: (Math.random() - 0.5) * 70,
  })), []);
  return (
    <group>
      {trees.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]}>
          <mesh position={[0, 3, 0]}>
            <cylinderGeometry args={[0.15, 0.25, 6, 8]} />
            <meshStandardMaterial color="#3f2a1a" />
          </mesh>
          <mesh position={[0, 6.2, 0]} rotation={[0.3, 0, 0]}>
            <coneGeometry args={[2.2, 1.6, 8]} />
            <meshStandardMaterial color="#1f7a3d" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// --- NPCs ---
export function NPCs() {
  const group = useRef<THREE.Group>(null);
  const count = 12;
  const positions = useMemo(() => Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * 60,
    z: (Math.random() - 0.5) * 60,
    speed: 0.5 + Math.random() * 1.5,
    dir: Math.random() * Math.PI * 2,
  })), []);

  useFrame((_, dt) => {
    if (!group.current) return;
    group.current.children.forEach((c, i) => {
      const p = positions[i];
      p.x += Math.sin(p.dir) * p.speed * dt;
      p.z += Math.cos(p.dir) * p.speed * dt;
      if (Math.abs(p.x) > 38 || Math.abs(p.z) > 38) p.dir += Math.PI;
      c.position.set(p.x, 0.5, p.z);
    });
  });

  return (
    <group ref={group}>
      {positions.map((p, i) => (
        <Cylinder key={i} args={[0.3, 0.3, 1, 8]} position={[p.x, 0.5, p.z]}>
          <meshStandardMaterial color="#a78bfa" />
        </Cylinder>
      ))}
    </group>
  );
}

// --- Bullets ---
export function Bullets() {
  const [bullets, setBullets] = useState<{ id: number; pos: THREE.Vector3; dir: THREE.Vector3 }[]>([]);
  const nextId = useRef(0);
  const addKill = useGame((s) => s.addKill);

  if (typeof window !== 'undefined' && !(window as any).__shootInit) {
    (window as any).__shootInit = true;
    window.addEventListener('mousedown', () => {
      const cam = (window as any).__camPos;
      if (!cam) return;
      const dir = new THREE.Vector3(0, 0, -1).applyQuaternion((window as any).__camQuat || new THREE.Quaternion());
      setBullets((b) => [...b, { id: nextId.current++, pos: cam.clone(), dir }]);
    });
  }

  useFrame((_, dt) => {
    setBullets((bs) =>
      bs
        .map((b) => {
          b.pos.addScaledVector(b.dir, 40 * dt);
          return b;
        })
        .filter((b) => b.pos.length() < 120),
    );
  });

  return (
    <group>
      {bullets.map((b) => (
        <Sphere key={b.id} args={[0.12, 8, 8]} position={b.pos.toArray()}>
          <meshStandardMaterial color="#fde047" emissive="#fde047" emissiveIntensity={2} />
        </Sphere>
      ))}
    </group>
  );
}

// --- Camera rig ---
export function CameraRig() {
  const { camera } = useThree();
  const inVehicle = useGame((s) => s.inVehicle);
  useFrame(() => {
    const target = (inVehicle ? (window as any).__vehiclePos : (window as any).__playerPos) as THREE.Vector3 | undefined;
    const t = target || new THREE.Vector3(0, 0, 0);
    const offset = new THREE.Vector3(0, 12, 16);
    const desired = t.clone().add(offset);
    camera.position.lerp(desired, 0.08);
    camera.lookAt(t.x, 0, t.z);
    (window as any).__camPos = camera.position.clone();
    (window as any).__camQuat = camera.quaternion.clone();
  });
  return null;
}

// --- Mission marker ---
export function MissionMarker() {
  const target = useGame((s) => s.missionTarget);
  const active = useGame((s) => s.missionActive);
  if (!active || !target) return null;
  return (
    <group position={target}>
      <mesh position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.6, 16, 16]} />
        <meshStandardMaterial color="#ffd166" emissive="#ffd166" emissiveIntensity={2} />
      </mesh>
      <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.2, 1.6, 32]} />
        <meshBasicMaterial color="#ffd166" transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

// --- Police ---
export function Police() {
  const active = useGame((s) => s.missionActive);
  const wanted = useGame((s) => s.wanted);
  const count = wanted > 0 ? 3 : 0;
  const positions = useRef<THREE.Vector3[]>([]);
  const group = useRef<THREE.Group>(null);
  if (positions.current.length === 0) {
    for (let i = 0; i < 3; i++) positions.current.push(new THREE.Vector3(20 + i * 4, 0.5, 20));
  }
  useFrame((_, dt) => {
    if (!group.current || !active) return;
    const target = (window as any).__vehiclePos || (window as any).__playerPos;
    if (!target) return;
    group.current.children.forEach((c, i) => {
      const p = positions.current[i];
      const dx = target.x - p.x;
      const dz = target.z - p.z;
      const d = Math.hypot(dx, dz) || 0.001;
      p.x += (dx / d) * 8 * dt;
      p.z += (dz / d) * 8 * dt;
      c.position.set(p.x, 0.5, p.z);
      c.lookAt(target.x, 0.5, target.z);
    });
  });
  if (!active || count === 0) return null;
  return (
    <group ref={group}>
      {positions.current.slice(0, count).map((p, i) => (
        <mesh key={i} position={p.toArray()}>
          <boxGeometry args={[2, 0.8, 3.5]} />
          <meshStandardMaterial color="#1e3a8a" emissive="#1d4ed8" emissiveIntensity={0.4} />
        </mesh>
      ))}
    </group>
  );
}

// --- Mission system ---
export function MissionSystem() {
  const target = useGame((s) => s.missionTarget);
  const active = useGame((s) => s.missionActive);
  const result = useGame((s) => s.result);
  const time = useGame((s) => s.time);
  const kills = useGame((s) => s.kills);
  const money = useGame((s) => s.money);
  const setMissionActive = useGame((s) => s.setMissionActive);
  const setResult = useGame((s) => s.setResult);
  const setPhase = useGame((s) => s.setPhase);
  const setWanted = useGame((s) => s.setWanted);
  useFrame(() => {
    if (!active || result || !target) return;
    setWanted(2);
    const pos = (window as any).__vehiclePos || (window as any).__playerPos;
    if (!pos) return;
    const d = Math.hypot(pos.x - target[0], pos.z - target[2]);
    if (d < 4) {
      setMissionActive(false);
      setResult({ success: true, time, kills, money: money + 5000 });
      setPhase('result');
    }
    // fail if health 0
    const health = useGame.getState().health;
    if (health <= 0 && !result) {
      setMissionActive(false);
      setResult({ success: false, time, kills, money });
      setPhase('result');
    }
  });
  return null;
}

// --- Scene wrapper ---
export function Scene() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[20, 30, 10]} intensity={1.4} castShadow />
      <hemisphereLight args={['#ff9a3c', '#1a1f2e', 0.6]} />
      <fog attach="fog" args={['#ff7a3c', 40, 130]} />
      <City />
      <PalmTrees />
      <Player />
      <Vehicle />
      <NPCs />
      <Police />
      <Bullets />
      <MissionMarker />
      <MissionSystem />
      <CameraRig />
    </>
  );
}
