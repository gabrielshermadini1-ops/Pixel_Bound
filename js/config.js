window.Game = window.Game || {};
Game.Config = {
  TILE: 16,
  VIEW_H: 220,
  SEED: 1337,            // change this to get a different (but reproducible) world
  CHUNK_W: 32,           // tiles; a chunk is a full-height column slice
  WORLD_H: 200,          // finite depth, infinite width
  SEA: 70,               // sea level row
  UNDERWORLD: 164,       // first row of the underworld layer
  LAVA_Y: 174,
  LOAD_R: 3,             // chunks kept loaded each side of the player
  UNLOAD_R: 5,           // chunks beyond this are unloaded (edits are kept)
  GEN_PER_FRAME: 1,
  DAY_LEN: 240,          // seconds for a full day + night
  PLAYER: {
    W: 10, H: 14, SPEED: 95, ACCEL: 700, FRICTION: 900, AIR_CONTROL: 0.6,
    JUMP: 300, GRAVITY: 900, MAX_FALL: 520, COYOTE: 0.1, BUFFER: 0.12, MAX_HP: 100
  }
};
