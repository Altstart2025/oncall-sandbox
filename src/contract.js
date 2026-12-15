// The v2 advisory contract. A record that does not match is rejected (fail closed).
export const RISK_LEVELS = new Set(["low", "elevated", "high"]);

export class ContractError extends Error {
  constructor(message) {
    super(message);
    this.name = "ContractError";
  }
}

/**
 * Normalize a v3 feed advisory to the v2 shape expected by validateAdvisory.
 * Maps severity.level -> risk_level and altitude {from,to,unit} -> alt_band string.
 * Pass-through for v2 advisories that already have risk_level / alt_band.
 */
export function normalizeAdvisory(raw) {
  const copy = { ...raw };
  if (raw.severity?.level !== undefined) {
    copy.risk_level = raw.severity.level;
  }
  if (raw.altitude !== null && typeof raw.altitude === "object" && !Array.isArray(raw.altitude)) {
    const { from, to, unit } = raw.altitude;
    copy.alt_band = `${unit}${from}-${unit}${to}`;
  } else if (typeof raw.altitude === "string") {
    copy.alt_band = raw.altitude;
  }
  return copy;
}

export function validateAdvisory(advisory) {
  if (typeof advisory?.id !== "string") throw new ContractError("id missing");
  if (!RISK_LEVELS.has(advisory.risk_level)) {
    throw new ContractError(`risk_level missing or invalid on ${advisory.id}`);
  }
  if (typeof advisory.alt_band !== "string") throw new ContractError(`alt_band missing on ${advisory.id}`);
  return advisory;
}
