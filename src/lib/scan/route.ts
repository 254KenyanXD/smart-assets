export type ScanPhase = "asset" | "student";

export interface RouteLoan {
  readonly assetId: string;

  readonly assetTag: string;
}

export type ScanRejection = "student-at-asset" | "asset-at-student" | "unknown";

export type ScanRoute =
  | { readonly kind: "student"; readonly value: string }
  | { readonly kind: "loan"; readonly assetId: string; readonly value: string }
  | { readonly kind: "tag"; readonly value: string }
  | {
      readonly kind: "rejected";
      readonly reason: ScanRejection;
      readonly value: string;
      readonly message: string;
    };

export type ScanPayloadKind = "admission" | "email" | "tag" | "unknown";

const admissionPattern = /^\d{2}-\d{4}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const tagPattern = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;

export function classifyScan(text: string): ScanPayloadKind {
  const value = text.trim();
  if (admissionPattern.test(value)) {
    return "admission";
  }
  if (emailPattern.test(value)) {
    return "email";
  }
  if (tagPattern.test(value)) {
    return "tag";
  }
  return "unknown";
}

export function isAdmissionNumber(text: string): boolean {
  return admissionPattern.test(text.trim());
}

export function routeScan(phase: ScanPhase, text: string, loans: readonly RouteLoan[]): ScanRoute {
  const value = text.trim();
  const payload = classifyScan(value);
  if (phase === "student") {
    if (payload === "admission" || payload === "email") {
      return { kind: "student", value };
    }
    if (payload === "tag") {
      return {
        kind: "rejected",
        reason: "asset-at-student",
        value,
        message: `That is an asset tag (${value}). Scan a student badge.`,
      };
    }
    return {
      kind: "rejected",
      reason: "unknown",
      value,
      message: "That is not an admission number or a student email.",
    };
  }
  if (payload === "admission") {
    return {
      kind: "rejected",
      reason: "student-at-asset",
      value,
      message: `That is a student badge (${value}). Scan an asset tag.`,
    };
  }
  if (payload === "email") {
    return {
      kind: "rejected",
      reason: "student-at-asset",
      value,
      message: `That is a student email (${value}). Scan an asset tag.`,
    };
  }
  if (payload === "unknown") {
    return {
      kind: "rejected",
      reason: "unknown",
      value,
      message: "That is not an asset tag.",
    };
  }
  for (const loan of loans) {
    if (loan.assetTag === value) {
      return { kind: "loan", assetId: loan.assetId, value };
    }
  }
  return { kind: "tag", value };
}
