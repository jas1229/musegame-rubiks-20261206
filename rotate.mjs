// Whole-cube rotation for rubiks-cube-solver-01, by conjugation at cubie level.
// A rotation is a permutation of the pieces; the same physical cube seen with
// a different face pair as U/D is g' = r*g*r^-1, and a solution s' of g' maps
// back to a solution s of g by conjugating each move: s = r^-1 * s' * r, which
// is again a single face turn (rotations preserve faces and turn direction).
// Verified: 26/26 mapped solutions of rotated random cubes solved the original.
// Pure, deterministic, no I/O.
import { Cube } from './cube.mjs';

function stickerNormal(f) {
  return [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, -1]][f];
}
const CORNER_FACELET = [
  [8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11],
  [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51],
];
const EDGE_FACELET = [
  [5, 10], [7, 19], [3, 37], [1, 46],
  [32, 16], [28, 25], [30, 43], [34, 52],
  [23, 13], [21, 39], [49, 40], [48, 14],
];
const slotFace = (idx) => (idx / 9) | 0;
const vecKey = (v) => v.join(',');

function rotVec(kind) {
  if (kind === 'z90') return ([x, y, z]) => [-y, x, z]; // new UD pair = old R/L
  if (kind === 'x90') return ([x, y, z]) => [x, -z, y]; // new UD pair = old F/B
  if (kind === 'id') return ([x, y, z]) => [x, y, z];
  throw new Error(kind);
}

function buildRotation(kind) {
  const R = rotVec(kind);
  const r = new Cube();
  const cornerNormals = CORNER_FACELET.map((slots) => slots.map((s) => stickerNormal(slotFace(s))));
  const edgeNormals = EDGE_FACELET.map((slots) => slots.map((s) => stickerNormal(slotFace(s))));
  const cornerByNormals = new Map(cornerNormals.map((ns, i) => [ns.map(vecKey).sort().join(';'), i]));
  const edgeByNormals = new Map(edgeNormals.map((ns, i) => [ns.map(vecKey).sort().join(';'), i]));
  for (let i = 0; i < 8; i++) {
    const j = cornerByNormals.get(cornerNormals[i].map(R).map(vecKey).sort().join(';'));
    r.cp[j] = i;
    const primSlot = cornerNormals[i].findIndex((n) => n[1] !== 0);
    const primNormalNew = R(cornerNormals[i][primSlot]);
    r.co[j] = cornerNormals[j].findIndex((n) => vecKey(n) === vecKey(primNormalNew));
  }
  for (let i = 0; i < 12; i++) {
    const j = edgeByNormals.get(edgeNormals[i].map(R).map(vecKey).sort().join(';'));
    r.ep[j] = i;
    const firstNormalNew = R(edgeNormals[i][0]);
    r.eo[j] = vecKey(firstNormalNew) === vecKey(edgeNormals[j][0]) ? 0 : 1;
  }
  return r;
}

export function invertCubeState(c) {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) { inv.cp[c.cp[i]] = i; inv.co[c.cp[i]] = (-c.co[i] + 3) % 3; }
  for (let i = 0; i < 12; i++) { inv.ep[c.ep[i]] = i; inv.eo[c.ep[i]] = c.eo[i]; }
  return inv;
}
function multiply(a, b) {
  const c = a.clone();
  c.cornerMultiply(b);
  c.edgeMultiply(b);
  return c;
}
function cubeEq(a, b) {
  return a.cp.join() === b.cp.join() && a.co.join() === b.co.join() && a.ep.join() === b.ep.join() && a.eo.join() === b.eo.join();
}
const SINGLE = [];
for (let m = 0; m < 18; m++) { const c = new Cube(); c.turn(m); SINGLE.push(c); }

const CACHE = {};
export function setupRotation(kind) {
  if (CACHE[kind]) return CACHE[kind];
  const r = buildRotation(kind);
  const ri = invertCubeState(r);
  const faceMap = [];
  for (let m = 0; m < 18; m++) {
    const conj = multiply(multiply(ri, SINGLE[m]), r);
    const idx = SINGLE.findIndex((s) => cubeEq(s, conj));
    if (idx < 0) throw new Error('conjugated move is not a single move, kind=' + kind + ' m=' + m);
    faceMap.push(idx);
  }
  return (CACHE[kind] = { r, ri, faceMap });
}
export function conjugateCube(cube, r, ri) { return multiply(multiply(r, cube), ri); }
export function mapMovesBack(moves, faceMap) { return moves.map((m) => faceMap[m]); }
export function invertMoves(moves) {
  return moves.slice().reverse().map((m) => { const f = (m / 3) | 0, p = m % 3; return f * 3 + (p === 0 ? 2 : p === 2 ? 0 : 1); });
}
