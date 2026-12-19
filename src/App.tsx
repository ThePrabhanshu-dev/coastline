import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { Scene } from './game/World';
import { initInput, isPressed } from './game/input';
import { useGame } from './game/store';
import { Suspense, useEffect } from 'react';

function HUD() {
  const health = useGame((s) => s.health);
  const money = useGame((s) => s.money);
  const wanted = useGame((s) => s.wanted);
  const ammo = useGame((s) => s.ammo);
  const mission = useGame((s) => s.mission);
  const inVehicle = useGame((s) => s.inVehicle);
  const setPhase = useGame((s) => s.setPhase);
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <div className="flex items-start justify-between p-4">
        <div className="rounded-xl bg-black/50 px-4 py-2 backdrop-blur">
          <div className="text-xs uppercase tracking-widest text-orange-300">Health</div>
          <div className="h-2 w-40 rounded bg-white/10">
            <div className="h-2 rounded bg-red-500" style={{ width: `${health}%` }} />
          </div>
          <div className="mt-1 text-xs text-white/70">${money} · Ammo {ammo}</div>
        </div>
        <div className="rounded-xl bg-black/50 px-4 py-2 backdrop-blur text-right">
          <div className="text-xs uppercase tracking-widest text-yellow-300">Wanted</div>
          <div className="text-lg">{'★'.repeat(wanted)}{'☆'.repeat(5 - wanted)}</div>
          <button
            className="pointer-events-auto mt-1 rounded bg-white/10 px-2 py-1 text-xs"
            onClick={() => setPhase('paused')}
          >
            Pause
          </button>
        </div>
      </div>
      <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-black/50 px-4 py-2 backdrop-blur">
        <div className="text-xs uppercase tracking-widest text-cyan-300">Mission</div>
        <div className="text-sm">{mission}</div>
        <div className="mt-1 text-xs text-white/60">
          {inVehicle ? 'Driving — WASD to drive, E to exit' : 'On foot — WASD to move, E to enter car, click to shoot'}
        </div>
      </div>
    </div>
  );
}

function Menu() {
  const reset = useGame((s) => s.reset);
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/70 backdrop-blur">
      <h1 className="text-6xl font-black tracking-tight text-orange-400 drop-shadow-lg">COASTLINE</h1>
      <p className="mt-2 text-white/70">Drive. Shoot. Heist.</p>
      <button
        className="mt-8 rounded-full bg-orange-500 px-8 py-3 text-lg font-bold text-black hover:bg-orange-400"
        onClick={reset}
      >
        Start Heist
      </button>
      <div className="mt-6 max-w-md text-center text-sm text-white/50">
        WASD move/drive · E enter/exit car · Click shoot · Esc pause
      </div>
    </div>
  );
}

function Result() {
  const result = useGame((s) => s.result);
  const reset = useGame((s) => s.reset);
  const setPhase = useGame((s) => s.setPhase);
  if (!result) return null;
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/70 backdrop-blur">
      <h2 className="text-5xl font-black text-orange-400">{result.success ? 'MISSION COMPLETE' : 'MISSION FAILED'}</h2>
      <div className="mt-6 grid grid-cols-2 gap-4 text-center">
        <div className="rounded-xl bg-white/5 px-6 py-3">
          <div className="text-xs text-white/60">Time</div>
          <div className="text-2xl font-bold">{result.time.toFixed(1)}s</div>
        </div>
        <div className="rounded-xl bg-white/5 px-6 py-3">
          <div className="text-xs text-white/60">Kills</div>
          <div className="text-2xl font-bold">{result.kills}</div>
        </div>
        <div className="rounded-xl bg-white/5 px-6 py-3">
          <div className="text-xs text-white/60">Money</div>
          <div className="text-2xl font-bold">${result.money}</div>
        </div>
      </div>
      <button className="mt-8 rounded-full bg-orange-500 px-8 py-3 font-bold text-black" onClick={reset}>
        Play Again
      </button>
      <button className="mt-3 rounded-full bg-white/10 px-6 py-2" onClick={() => setPhase('menu')}>
        Menu
      </button>
    </div>
  );
}

function Pause() {
  const setPhase = useGame((s) => s.setPhase);
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur">
      <h2 className="text-4xl font-bold">Paused</h2>
      <button className="mt-6 rounded-full bg-orange-500 px-6 py-2 font-bold text-black" onClick={() => setPhase('playing')}>
        Resume
      </button>
      <button className="mt-3 rounded-full bg-white/10 px-6 py-2" onClick={() => setPhase('menu')}>
        Quit to Menu
      </button>
    </div>
  );
}

export default function App() {
  const phase = useGame((s) => s.phase);
  const setPhase = useGame((s) => s.setPhase);
  const inVehicle = useGame((s) => s.inVehicle);
  const setInVehicle = useGame((s) => s.setInVehicle);
  useEffect(() => { initInput(); }, []);
  useEffect(() => {
    let last = false;
    const h = () => {
      const e = isPressed('e');
      if (e && !last && phase === 'playing') {
        setInVehicle(!inVehicle);
      }
      last = e;
    };
    const id = setInterval(h, 80);
    return () => clearInterval(id);
  }, [phase, inVehicle, setInVehicle]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (phase === 'playing') setPhase('paused');
        else if (phase === 'paused') setPhase('playing');
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [phase, setPhase]);
  return (
    <div className="relative h-full w-full">
      <Canvas shadows camera={{ position: [0, 12, 16], fov: 60 }}>
        <Suspense fallback={null}>
          <Scene />
          <EffectComposer>
            <Bloom intensity={0.6} luminanceThreshold={0.4} />
          </EffectComposer>
        </Suspense>
      </Canvas>
      {phase === 'menu' && <Menu />}
      {phase === 'playing' && <HUD />}
      {phase === 'paused' && <Pause />}
      {phase === 'result' && <Result />}
    </div>
  );
}
