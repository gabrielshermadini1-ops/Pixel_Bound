Game.Input = class {
  constructor() {
    this.down = new Set(); this.pressed = new Set();
    const block = ['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
    addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT') return;
      if (block.includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.down.add(e.code);
    });
    addEventListener('keyup', e => this.down.delete(e.code));
    addEventListener('blur', () => { this.down.clear(); this.mouse.left = this.mouse.right = false; });
    this.mouse = { x: 0, y: 0, left: false, right: false, wheel: 0 };
    addEventListener('mousemove', e => { this.mouse.x = e.clientX; this.mouse.y = e.clientY; });
    addEventListener('mousedown', e => { if (e.target.id !== 'game') return; if (e.button === 0) this.mouse.left = true; if (e.button === 2) this.mouse.right = true; });
    addEventListener('mouseup', e => { if (e.button === 0) this.mouse.left = false; if (e.button === 2) this.mouse.right = false; });
    addEventListener('contextmenu', e => { if (e.target.id === 'game') e.preventDefault(); });
    addEventListener('wheel', e => { if (e.target.id === 'game') { this.mouse.wheel += Math.sign(e.deltaY); e.preventDefault(); } }, { passive: false });
  }
  isDown(...codes) { return codes.some(c => this.down.has(c)); }
  wasPressed(...codes) { return codes.some(c => this.pressed.has(c)); }
  endFrame() { this.pressed.clear(); }
};
