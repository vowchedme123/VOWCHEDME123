export type RoleTier =
  | "CEO_FOUNDER"
  | "EXEC"
  | "DIRECTOR"
  | "MANAGER"
  | "PEER"
  | "INTERN";

export type VowchCategory =
  | "Coworker / Peer"
  | "Manager"
  | "Direct Report"
  | "Client"
  | "Partner";

export type VowchInput = {
  person: string; // receiver display
  headline: string; // “Super Power” label
  category: VowchCategory;
  voucherRoleTier: RoleTier;
  verified: boolean;

  createdAt: string; // ISO
  refreshedAt: string | null; // ISO if renewed
  revokedAt: string | null; // ISO if revoked

  pinned: boolean;
};

export function roleWeight(tier: RoleTier) {
  switch (tier) {
    case "CEO_FOUNDER":
      return 55;
    case "EXEC":
      return 40;
    case "DIRECTOR":
      return 28;
    case "MANAGER":
      return 20;
    case "PEER":
      return 12;
    case "INTERN":
      return 6;
    default:
      return 10;
  }
}

// decay after 60 days: slowly drops toward 0 impact
export function ageMultiplier(createdAtIso: string) {
  const created = new Date(createdAtIso).getTime();
  const now = Date.now();
  const days = (now - created) / (1000 * 60 * 60 * 24);

  if (days <= 60) return 1;
  if (days >= 180) return 0.25; // still counts, but much less
  // linear decay between day 60 and 180
  const t = (days - 60) / (180 - 60);
  return 1 - t * 0.75;
}

export function computeReputationSignal(vowches: VowchInput[]) {
  // before 3 verified vowches: “signal still forming” (no numeric)
  const verified = vowches.filter((v) => v.verified && !v.revokedAt);

  if (verified.length < 3) {
    return {
      forming: true,
      score: null as number | null,
      verifiedCount: verified.length,
    };
  }

  // base score = 300 (like credit)
  let score = 300;

  for (const v of verified) {
    const w = roleWeight(v.voucherRoleTier);
    const mult = ageMultiplier(v.createdAt);
    score += Math.round(w * mult);
  }

  // cap at 1000
  score = Math.max(300, Math.min(1000, score));

  return {
    forming: false,
    score,
    verifiedCount: verified.length,
  };
}

export function buildSignalHistory(currentScore: number | null) {
  // demo history – stable, “investor presentable”
  // if forming, show a gentle ramp
  const s = currentScore ?? 260;

  return [
    { label: "0-3 mo", value: Math.max(0, Math.round(s * 0.05)) },
    { label: "3-6 mo", value: Math.round(s * 0.75) },
    { label: "6-9 mo", value: s },
  ];
}
