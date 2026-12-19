// Single source of truth for keyboard input. Both the player and the vehicle read
// from this module so key state is never split across components.

export const pressed = new Set<string>();

let initialised = false;

export function initInput() {
  if (initialised) return;
  initialised = true;
  const down = (e: KeyboardEvent) => {
    pressed.add(e.key.toLowerCase());
  };
  const up = (e: KeyboardEvent) => {
    pressed.delete(e.key.toLowerCase());
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', () => pressed.clear());
}

export function isPressed(key: string): boolean {
  return pressed.has(key.toLowerCase());
}
