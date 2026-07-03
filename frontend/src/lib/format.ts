// Small formatting + presentation helpers.

export function berry(n: number): string {
  if (n === null || n === undefined) return "—";
  if (n === 0) return "Unknown";
  return "฿" + n.toLocaleString("en-US");
}

/** compact bounty like ฿3.0B for tight spaces */
export function berryShort(n: number): string {
  if (!n) return "—";
  if (n >= 1_000_000_000) return "฿" + (n / 1_000_000_000).toFixed(n % 1_000_000_000 === 0 ? 0 : 2) + "B";
  if (n >= 1_000_000) return "฿" + (n / 1_000_000).toFixed(0) + "M";
  return "฿" + n.toLocaleString();
}

export const CANON_LABEL: Record<string, string> = {
  confirmed: "Canon",
  sbs: "SBS",
  databook: "Databook",
  implied: "Implied",
  fan: "Fan theory",
};

export const CANON_STYLE: Record<string, string> = {
  confirmed: "border-marine/40 text-marine-deep bg-marine/5",
  sbs: "border-treasure/50 text-treasure bg-treasure/10",
  databook: "border-marine-bright/40 text-marine-bright bg-marine-bright/5",
  implied: "border-ink/30 text-ink-soft bg-parchment-200/40",
  fan: "border-pirate/40 text-pirate bg-pirate/5",
};

export const HAKI_COLOR: Record<string, string> = {
  observation: "text-marine-bright",
  armament: "text-ink",
  conquerors: "text-pirate",
};

export const DF_TYPE_STYLE: Record<string, string> = {
  Paramecia: "border-pirate/40 text-pirate bg-pirate/5",
  Zoan: "border-treasure/50 text-treasure bg-treasure/10",
  Logia: "border-marine/40 text-marine-deep bg-marine/5",
};

export const ORG_LABEL: Record<string, string> = {
  pirate_crew: "Pirate Crew",
  marines: "Marines",
  government: "World Government",
  revolutionary: "Revolutionary",
  cipher_pol: "Cipher Pol",
  grouping: "Grouping",
  other: "Other",
};

export function gradeLabel(grade: string): string {
  return (
    {
      Saijo_O_Wazamono: "Supreme Grade (Saijo O Wazamono)",
      O_Wazamono: "Great Grade (O Wazamono)",
      Ryo_Wazamono: "Skillful Grade (Ryo Wazamono)",
      Wazamono: "Grade (Wazamono)",
      unranked: "Unranked",
      unknown: "Unknown",
    }[grade] || grade
  );
}

export function statusDot(status: string): string {
  if (status === "deceased") return "bg-pirate";
  if (status === "unknown") return "bg-ink-faint";
  return "bg-marine";
}
