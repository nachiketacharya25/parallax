// PARALLAX — the twelve chambers.
// Terrain: # concrete   P portal panel   G glass   _ pit   . floor
// Defaults (world.js): S spawn  o cube  a-d button  A-D door  X exit  / \ mirror  ^>v< laser emitter
// Each level's `key` adds or overrides characters. `wear` 0-3 drives decay and flicker.

PX.LEVELS = [
  {
    id: '01', name: 'WAKE UP', portals: false, wear: 0,
    intro: 'GOOD MORNING, SUBJECT 07. PROCEED TO THE EXIT.',
    hint: 'WASD / ARROWS  MOVE      R  RESTART      ESC  PAUSE',
    key: { T: { type: 'terminal', text: 'TEST 01: AMBULATION. RESULT: PENDING.' } },
    map: String.raw`
####T###########
#......##......#
#.S....##......#
#......##......#
#......##..##..#
#......##..##..#
#......##..##..#
#..........##..#
#..........##..X
################`,
  },
  {
    id: '02', name: 'FIRST LINK', portals: true, wear: 0,
    intro: 'PORTAL DEVICE ISSUED. USE THE WHITE PANELS.',
    hint: 'Q/E  FIRE PORTALS     TAP A KEY TO TURN',
    key: { T: { type: 'terminal', text: 'TWO ENDS. ONE PATH. GLASS STOPS ONLY YOU.' } },
    map: String.raw`
##T###PPPP######
#......G.......#
#......G.......#
P..S...G.......P
#......G.......#
#......G.......#
######PPPP#X####`,
  },
  {
    id: '03', name: 'CARRY THE WEIGHT', portals: true, wear: 0,
    intro: 'EXIT LOCKED. THE BUTTON REQUIRES WEIGHT.',
    hint: 'SPACE  GRAB / DROP     WALK INTO CUBE  PUSH',
    key: {
      X: { type: 'exit', need: 'a' },
      T: { type: 'terminal', text: 'THE CUBE IS NOT A FRIEND. IT IS A WEIGHT.' },
    },
    map: String.raw`
###T############
#......#.......#
#.S....G...o...#
#......G.......P
#..a...G.......#
P......G.......#
#......#.......#
####X###########`,
  },
  {
    id: '04', name: 'TWO SIDES', portals: true, wear: 0,
    intro: 'TWO MECHANISMS. ONE CUBE. ORDER MATTERS.',
    key: {
      X: { type: 'exit', need: 'b' },
      T: { type: 'terminal', text: 'OBSERVATION BOOTH 4B. DO NOT TAP THE GLASS.' },
    },
    map: String.raw`
#####T##########
#........#######
#.S......#######
#........#######
P...o....A..GbP#
#........#######
#.a......#######
#........#######
##P####X########`,
  },
  {
    id: '05', name: 'MOMENTUM', portals: true, wear: 1,
    intro: 'LAUNCH PLATES TURN WALKING INTO FLYING.',
    key: {
      L: { type: 'launch', dir: 'U' },
      T: { type: 'terminal', text: 'WHAT GOES IN FAST COMES OUT FAST.' },
    },
    map: String.raw`
#####P############
#........______..#
#.S......______..#
#........______..X
P........______..#
#....L...______..#
#........______..#
##T###############`,
  },
  {
    id: '06', name: "DON'T TOUCH THE LIGHT", portals: true, wear: 1,
    intro: 'CONTAINMENT LASERS ACTIVE. AVOID CONTACT.',
    key: {
      X: { type: 'exit', need: 'a' },
      T: { type: 'terminal', text: 'LIGHT CANNOT BE REASONED WITH. ONLY BLOCKED.' },
    },
    map: String.raw`
#########v########
#........a.......#
#.S..............#
#................#
#....o...........#
#................#
#................X
####T#############`,
  },
  {
    id: '07', name: 'REFLECTION', portals: true, wear: 1,
    intro: 'MIRRORS MAY BE PUSHED. SPACE ROTATES THEM.',
    key: {
      R: { type: 'receiver', ch: 'a' },
      X: { type: 'exit', need: 'a' },
      T: { type: 'terminal', text: 'ANGLES ARE A KINDNESS.' },
    },
    map: String.raw`
##########R#####
#..............#
#.S............#
#..............#
#......\.......#
#..............#
>..............#
#..............#
#..............#
##T########X####`,
  },
  {
    id: '08', name: 'MOVING PARTS', portals: true, wear: 1,
    intro: 'THE FLOOR IS SCHEDULED. ARRIVE ON TIME.',
    key: {
      1: { type: 'platform', dir: 'U', len: 6, mode: 'loop', period: 40, dwell: 60 },
      T: { type: 'terminal', text: 'SUBJECT 06 WAITED FOR A BETTER MOMENT.' },
    },
    map: String.raw`
####################
#.....#............X
#.....#____________#
#.S...#____________#
#.....G____________#
P.....G_____P______#
#.....G____________#
#.....#____________#
#.....#____1_______#
#.....#____________#
##T#################`,
  },
  {
    id: '09', name: 'WEIGHT AND LIGHT', portals: true, wear: 2,
    intro: 'MAINTENANCE CORRIDOR. LASER INTERLOCK: OFF.',
    key: { T: { type: 'terminal', text: 'LOG: SUBJECT 06 ENTERED 09. LOG ENDS.' } },
    map: String.raw`
#####T###########
#...............#
#.S.......o.....#
#...............#
#..##############
P..............<#
##########b######
##########.######
##########B######
#####.........###
#####.........X##
#####.........###
##########P######`,
  },
  {
    id: '10', name: 'THE WRONG WAY', portals: true, wear: 2,
    intro: 'THE SHORTEST PATH IS NOT ALWAYS FORWARD.',
    key: {
      L: { type: 'launch', dir: 'U' },
      v: { type: 'emitter', dir: 'D', cycle: [50, 70] },
      T: { type: 'terminal', text: 'THE EXIT IS AHEAD. THE WAY IS BEHIND YOU.' },
    },
    map: String.raw`
###P################
#.....#####..______#
#.....#####..______#
#..L..#####..______#
#.....##v##..____..#
P..S.........____..X
#.....#####..____..#
#.....#####..______#
#.....####P..______#
#.....#####..______#
##T#################`,
  },
  {
    id: '11', name: 'SYSTEM FAILURE', portals: true, wear: 3,
    intro: 'SYS ERR 0X11: SEQUENCE UNSTABLE. STAY CALM.',
    key: {
      v: { type: 'emitter', dir: 'D', cycle: [90, 60] },
      R: { type: 'receiver', ch: 'a' },
      X: { type: 'exit', need: 'a' },
      1: { type: 'platform', dir: 'R', len: 5, mode: 'button', need: 'b', period: 30,
           rider: { type: 'mirror', orient: '\\', fixed: true } },
      2: { type: 'platform', dir: 'R', len: 9, mode: 'loop', period: 30, dwell: 60 },
      T: { type: 'terminal', text: 'IT IS NOT BROKEN. IT IS WAITING.' },
    },
    map: String.raw`
#T########v#########
#....__________....#
#.S..__________....#
#....1_________....R
P....__________....#
#....__________....#
#..o.__________....X
#....__________....#
#....2_________....#
##G##__________....#
##b##__________....#
##P##__________....#
####################`,
  },
  {
    id: '12', name: 'PARALLAX', portals: true, wear: 3,
    intro: 'FINAL CHAMBER. EVERYTHING, ALL AT ONCE.',
    key: {
      L: { type: 'launch', dir: 'U' },
      R: { type: 'receiver', ch: 'a' },
      X: { type: 'exit', need: 'a' },
      1: { type: 'platform', dir: 'L', len: 3, mode: 'button', need: 'b', period: 30,
           rider: { type: 'mirror', orient: '\\', fixed: true } },
      T: { type: 'terminal', text: 'IF YOU CAN READ THIS, LOOK FROM ELSEWHERE.' },
    },
    map: String.raw`
#T#P#######v########
#......________....#
#.S....________....#
#..L..._______1....R
#......________....#
#......________....#
P......________...b#
#......________....#
#......________....#
#GG####________....X
#.o####________....#
#..####________....#
#P##################`,
  },
];
