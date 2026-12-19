import { useRef, useState, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Box, Sphere, Cylinder, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useGame } from './store';

// --- Player ---
export function Player() {
  const ref = useRef<THREE.Group>(null);
  const keys = useRef<Record<string, boolean>>({});
  const [pos, setPos] = useState<[number, number, number]>([0, 0.6, 0]);
  const [rot, setRot] = useState(0);
  const inVehicle = useGame((s) => s.inVehicle);
  const setInVehicle = useGame((s) => s.setInVehicle);

  // keyboard
  if (typeof window !== 'undefined') {
    window.onkeydown = (e) => { keys.current[e.key.toLowerCase()] = true; if (e.key.toLowerCase() === 'e') setInVehicle(!inVehicle); };
    window.onkeyup = (e) => { keys.current[e.key.toLowerCase()] = false; };
  }

  useFrame((_, dt) => {
    if (!ref.current || inVehicle) return;
    const k = keys.current;
    const speed = k['shift'] ? 7 : 3.5;
    let dx = 0, dz = 0;
    if (k['w'] || k['arrowup']) dz -= 1;
    if (k['s'] || k['arrowdown']) dz += 1;
    if (k['a'] || k['arrowleft']) dx -= 1;
    if (k['d'] || k['arrowright']) dx += 1;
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
  const keys = useRef<Record<string, boolean>>({});
  const [pos, setPos] = useState<[number, number, number]>([8, 0.5, 0]);
  const [rot, setRot] = useState(0);
  const inVehicle = useGame((s) => s.inVehicle);
  const setInVehicle = useGame((s) => s.setInVehicle);

  if (typeof window !== 'undefined') {
    // reuse same handlers by appending
  }

  useFrame((_, dt) => {
    if (!ref.current || !inVehicle) return;
    const k = (window as any).__keys || {};
    let throttle = 0, steer = 0;
    if (k['w'] || k['arrowup']) throttle += 1;
    if (k['s'] || k['arrowdown']) throttle -= 1;
    if (k['a'] || k['arrowleft']) steer += 1;
    if (k['d'] || k['arrowright']) steer -= 1;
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

  // capture keys globally
  if (typeof window !== 'undefined' && !(window as any).__keysInit) {
    (window as any).__keysInit = true;
    (window as any).__keys = {};
    window.addEventListener('keydown', (e) => { (window as any).__keys[e.key.toLowerCase()] = true; });
    window.addEventListener('keyup', (e) => { (window as any).__keys[e.key.toLowerCase()] = false; });
  }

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
        <meshStandardMaterial color="#1a1f2e" />
      </mesh>
      {/* roads */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[200, 12]} />
        <meshStandardMaterial color="#0f1320" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[12, 200]} />
        <meshStandardMaterial color="#0f1320" />
      </mesh>
      {buildings.map((b, i) => (
        <Box key={i} args={[b.w, b.h, b.d]} position={[b.x, b.h / 2, b.z]}>
          <meshStandardMaterial color={b.color} />
        </Box>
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

// --- Scene wrapper ---
export function Scene() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[20, 30, 10]} intensity={1.2} castShadow />
      <fog attach="fog" args={['#0a0f1f', 30, 120]} />
      <City />
      <Player />
      <Vehicle />
      <NPCs />
      <Bullets />
      <CameraRig />
    </>
  );
}
