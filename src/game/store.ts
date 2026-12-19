import { create } from 'zustand';

export type GamePhase = 'menu' | 'playing' | 'paused' | 'result';

export interface MissionResult {
  success: boolean;
  time: number;
  kills: number;
  money: number;
}

export interface GameState {
  phase: GamePhase;
  health: number;
  maxHealth: number;
  armor: number;
  money: number;
  wanted: number; // 0-5
  ammo: number;
  maxAmmo: number;
  inVehicle: boolean;
  mission: string;
  missionProgress: number;
  missionTarget: [number, number, number] | null;
  missionActive: boolean;
  result: MissionResult | null;
  kills: number;
  time: number;
  setPhase: (p: GamePhase) => void;
  setHealth: (h: number) => void;
  setWanted: (w: number) => void;
  setMoney: (m: number) => void;
  setAmmo: (a: number) => void;
  setInVehicle: (v: boolean) => void;
  setMission: (m: string, progress?: number) => void;
  setMissionTarget: (t: [number, number, number] | null) => void;
  setMissionActive: (a: boolean) => void;
  setResult: (r: MissionResult | null) => void;
  addKill: () => void;
  tick: (dt: number) => void;
  reset: () => void;
}

export const useGame = create<GameState>((set) => ({
  phase: 'menu',
  health: 100,
  maxHealth: 100,
  armor: 0,
  money: 500,
  wanted: 0,
  ammo: 30,
  maxAmmo: 30,
  inVehicle: false,
  mission: 'Reach the docks and steal the briefcase.',
  missionProgress: 0,
  missionTarget: [40, 0, -30],
  missionActive: true,
  result: null,
  kills: 0,
  time: 0,
  setPhase: (p) => set({ phase: p }),
  setHealth: (h) => set({ health: Math.max(0, Math.min(100, h)) }),
  setWanted: (w) => set({ wanted: Math.max(0, Math.min(5, w)) }),
  setMoney: (m) => set({ money: m }),
  setAmmo: (a) => set({ ammo: Math.max(0, a) }),
  setInVehicle: (v) => set({ inVehicle: v }),
  setMission: (m, progress = 0) => set({ mission: m, missionProgress: progress }),
  setMissionTarget: (t) => set({ missionTarget: t }),
  setMissionActive: (a) => set({ missionActive: a }),
  setResult: (r) => set({ result: r }),
  addKill: () => set((s) => ({ kills: s.kills + 1 })),
  tick: (dt) => set((s) => ({ time: s.time + dt })),
  reset: () =>
    set({
      phase: 'playing',
      health: 100,
      armor: 0,
      money: 500,
      wanted: 0,
      ammo: 30,
      inVehicle: false,
      mission: 'Reach the docks and steal the briefcase.',
      missionProgress: 0,
      missionTarget: [40, 0, -30],
      missionActive: true,
      result: null,
      kills: 0,
      time: 0,
    }),
}));
