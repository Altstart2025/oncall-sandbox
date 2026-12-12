import assert from "node:assert/strict";
import { test } from "node:test";
import { ContractError, validateAdvisory, normalizeAdvisory } from "../src/contract.js";

const v2 = { id: "ADV-1001", region: "EU-EAST", risk_level: "elevated", alt_band: "FL200-FL300", issued_at: "2026-11-20T10:00:00Z" };

test("a v2 advisory passes the contract", () => {
  assert.deepEqual(validateAdvisory(v2), v2);
});

test("an advisory without risk_level is rejected", () => {
  const { risk_level, ...rest } = v2;
  assert.throws(() => validateAdvisory(rest), ContractError);
});

test("an advisory without alt_band is rejected", () => {
  const { alt_band, ...rest } = v2;
  assert.throws(() => validateAdvisory(rest), ContractError);
});

const v3advisory = { id: "ADV-V3", region: "US-WEST", severity: { level: "high" }, altitude: "FL200-FL300", issued_at: "2026-12-01T22:10:00Z" };

test("normalizeAdvisory maps severity.level to risk_level and altitude to alt_band", () => {
  const result = normalizeAdvisory(v3advisory);
  assert.equal(result.risk_level, "high");
  assert.equal(result.alt_band, "FL200-FL300");
});

test("a v3 advisory passes through normalizeAdvisory then validateAdvisory without throwing", () => {
  assert.doesNotThrow(() => validateAdvisory(normalizeAdvisory(v3advisory)));
});

test("a v3 advisory with an invalid severity level throws ContractError after normalisation", () => {
  const badV3 = { id: "X", region: "R", severity: { level: "unknown" }, altitude: "FL200", issued_at: "2026-01-01T00:00:00Z" };
  assert.throws(() => validateAdvisory(normalizeAdvisory(badV3)), ContractError);
});
