import test from "node:test";
import assert from "node:assert/strict";
import { evaluatePackageGuard } from "./worker.mjs";

test("blocks hallucinated 404 package", () => {
  const res = evaluatePackageGuard("express-mongoose-helper-utils", { exists: false });
  assert.equal(res.block, true);
  assert.equal(res.reason, "SLOPSQUAT_404_NOT_FOUND");
});

test("blocks newly registered low-download slopsquat", () => {
  const res = evaluatePackageGuard("huggingface-cli-fake", { exists: true, ageDays: 11, weeklyDownloads: 40 });
  assert.equal(res.block, true);
  assert.equal(res.reason, "NEW_LOW_TRUST_SQUAT_CANDIDATE");
});

test("blocks 1-char typosquat", () => {
  const res = evaluatePackageGuard("fastapj", { exists: true, ageDays: 120, weeklyDownloads: 200 });
  assert.equal(res.block, true);
  assert.match(res.reason, /TYPOSQUAT_NEAR_fastapi/);
});

test("allows legitimate popular package", () => {
  const res = evaluatePackageGuard("fastapi", { exists: true, ageDays: 2000, weeklyDownloads: 5000000 });
  assert.equal(res.block, false);
});
