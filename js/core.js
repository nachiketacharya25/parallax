// PARALLAX — shared namespace and constants.
// Classic scripts (no ES modules) so index.html runs straight from file://.
var PX = {};

PX.TILE = 16;
PX.MOVE_TICKS = 8;    // ticks per walked tile
PX.FLY_TICKS = 4;     // ticks per tile while launched
PX.DEATH_TICKS = 26;  // flash + respawn, well under a second

// Directions are indices: 0 up, 1 right, 2 down, 3 left.
PX.DX = [0, 1, 0, -1];
PX.DY = [-1, 0, 1, 0];
PX.DIR = { U: 0, R: 1, D: 2, L: 3 };
PX.opp = function (d) { return (d + 2) % 4; };

// Laser direction after hitting a mirror, indexed by incoming direction.
PX.MIRROR = { '/': [1, 0, 3, 2], '\\': [3, 2, 1, 0] };

PX.isWall = function (t) { return t === '#' || t === 'P' || t === 'G'; };
