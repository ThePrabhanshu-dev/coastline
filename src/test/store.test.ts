import { describe, it, expect } from 'vitest';
import { useGame } from '../game/store';

describe('game store', () => {
  it('starts on menu with full health', () => {
    const s = useGame.getState();
    expect(s.phase).toBe('menu');
    expect(s.health).toBe(100);
    expect(s.money).toBe(500);
  });

  it('reset switches to playing and clears result', () => {
    useGame.getState().reset();
    const s = useGame.getState();
    expect(s.phase).toBe('playing');
    expect(s.result).toBeNull();
    expect(s.missionActive).toBe(true);
  });

  it('setWanted clamps to 0-5', () => {
    useGame.getState().setWanted(10);
    expect(useGame.getState().wanted).toBe(5);
    useGame.getState().setWanted(-3);
    expect(useGame.getState().wanted).toBe(0);
  });
});
