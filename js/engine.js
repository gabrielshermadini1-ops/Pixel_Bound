// Canvas engine: integer pixel scaling (crisp art), fixed-timestep loop.
Game.hitstop = 0; Game.freeze = sec => { Game.hitstop = Math.max(Game.hitstop, sec); };      // brief freeze-frame on heavy hits
Game.Engine = class {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.input = new Game.Input();
    this.step = 1 / 60; this.time = 0;
    this.update = () => {}; this.render = () => {}; this.onResize = null;
    this.resize();
    addEventListener('resize', () => this.resize());
  }
  resize() {
    const dpr = window.devicePixelRatio || 1;
    const scale = Math.max(1, Math.round(innerHeight * dpr / Game.Config.VIEW_H)); // device px per art px
    this.scale = scale; this.dpr = dpr;
    this.w = Math.ceil(innerWidth * dpr / scale);
    this.h = Math.ceil(innerHeight * dpr / scale);
    this.canvas.width = this.w; this.canvas.height = this.h;
    this.canvas.style.width = (this.w * scale / dpr) + 'px';
    this.canvas.style.height = (this.h * scale / dpr) + 'px';
    this.ctx.imageSmoothingEnabled = false;
    if (this.onResize) this.onResize(this.w, this.h);
  }
  start() {
    let last = performance.now(), acc = 0;
    const frame = now => {
      const real = Math.min(0.1, (now - last) / 1000); last = now;
      if (Game.hitstop > 0) { Game.hitstop -= real; this.ctx.imageSmoothingEnabled = false; this.render(this.ctx, acc / this.step); requestAnimationFrame(frame); return; }
      acc += real;
      while (acc >= this.step) { this.time += this.step; this.update(this.step); this.input.endFrame(); acc -= this.step; }
      this.ctx.imageSmoothingEnabled = false;
      this.render(this.ctx, acc / this.step);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
};
