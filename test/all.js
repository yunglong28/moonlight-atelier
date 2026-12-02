/* MOONLIGHT ATELIER — what the README is allowed to claim.
 *
 *   1. every batch prints, and prints the same bytes twice (a plate is its seed)
 *   2. the plates in plates/ are the ones the batches print now
 *   3. the ink table is the one the README names, and nothing else
 *   4. the moon is lit the way the ledger says: new owes, full has given, and
 *      a zero-sum set of balances is printed as a zero-sum set of light
 */
const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFileSync } = require("child_process");
const assert = require("assert");

const ROOT = path.join(__dirname, "..");
const batches = fs.readdirSync(path.join(ROOT, "batches")).filter((f) => /^mk.*\.js$/.test(f));
let ok = 0;
const pass = (m) => { ok++; console.log("ok  " + m); };

/* 1 + 2: print every batch into a scratch copy, twice, and compare */
const scratch = (tag) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "moonlight-" + tag + "-"));
  for (const dir of ["lib", "batches"]) fs.cpSync(path.join(ROOT, dir), path.join(d, dir), { recursive: true });
  for (const b of batches) execFileSync(process.execPath, [path.join(d, "batches", b)], { stdio: "ignore" });
  return path.join(d, "plates");
};
const A = scratch("a"), Bdir = scratch("b");
const svgs = fs.readdirSync(A).filter((f) => f.endsWith(".svg")).sort();
assert.ok(svgs.length >= 24, `expected at least 24 plates, got ${svgs.length}`);
for (const f of svgs) assert.ok(fs.readFileSync(path.join(A, f)).equals(fs.readFileSync(path.join(Bdir, f))), `${f} differs between two runs`);
pass(`${batches.length} batches print ${svgs.length} plates, byte for byte twice`);
for (const f of svgs) {
  const mine = path.join(ROOT, "plates", f);
  assert.ok(fs.existsSync(mine), `plates/${f} is missing: run npm run plates`);
  assert.ok(fs.readFileSync(mine).equals(fs.readFileSync(path.join(A, f))), `plates/${f} is stale: run npm run plates`);
}
pass("plates/ matches what the batches print");

/* 3: the ink table */
const { INK } = require("../lib/_core.js");
assert.deepStrictEqual(
  { night: INK.night, moon: INK.moon, toner: INK.toner, red: INK.red, acid: INK.acid, silver: INK.silver },
  { night: "#0c0e13", moon: "#ece8dd", toner: "#16151a", red: "#e0261d", acid: "#e3da2f", silver: "#9aa1ad" });
pass("ink table: night, moon, toner, red, acid, silver");

/* 4: the moon and the ledger */
const { moon, litOf } = require("../lib/_bodies.js");
const area = (f, R) => { let k = 0, t = 0; for (let y = -R; y <= R; y += 2) for (let x = -R; x <= R; x += 2) { if (x * x + y * y <= R * R) { t++; if (f(x, y) < 0) k++; } } return k / t; };
for (const lit of [0.1, 0.25, 0.5, 0.75, 0.9]) {
  const a = area(moon(0, 0, 100, lit), 100);
  const expect = lit;                                   /* the lit area of a phase is its lit fraction */
  assert.ok(Math.abs(a - expect) < 0.03, `moon(${lit}) lights ${a.toFixed(3)} of the disc`);
}
assert.strictEqual(litOf(-8, 8), 0); assert.strictEqual(litOf(0, 8), 0.5); assert.strictEqual(litOf(8, 8), 1);
const set = [-6, -4, -2.5, -1, 0.5, 2, 4.5, 6.5];
const light = set.reduce((s, h) => s + litOf(h, 8), 0);
assert.ok(Math.abs(light - set.length / 2) < 1e-9, "a zero-sum ledger is printed as half the light of its members");
pass("moon: lit area = lit fraction; a zero-sum ledger is a constant amount of light");

console.log(`\n${ok} claims hold`);
