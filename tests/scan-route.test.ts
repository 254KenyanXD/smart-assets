import { describe, expect, test } from "bun:test";

import { classifyScan, routeScan } from "@/lib/scan/route";

const loans = [{ assetId: "asset_1", assetTag: "SA-0001" }];

describe("classifyScan", () => {
  test("separates an admission number, an email, a tag and junk", () => {
    expect(classifyScan("23-1943")).toBe("admission");
    expect(classifyScan(" 23-0001 ")).toBe("admission");
    expect(classifyScan("student@daystar.ac.ke")).toBe("email");
    expect(classifyScan("WALK-001")).toBe("tag");
    expect(classifyScan("Display")).toBe("tag");
    expect(classifyScan("23-194")).toBe("tag");
    expect(classifyScan("two words")).toBe("unknown");
  });
});

describe("routeScan", () => {
  test("the asset phase matches an open loan by its exact tag", () => {
    expect(routeScan("asset", "SA-0001", loans)).toEqual({ kind: "loan", assetId: "asset_1", value: "SA-0001" });
  });

  test("the asset phase accepts a tag that is not on loan", () => {
    expect(routeScan("asset", "SA-0002", loans)).toEqual({ kind: "tag", value: "SA-0002" });
  });

  test("the asset phase rejects a student badge instead of filling the tag field", () => {
    const route = routeScan("asset", "23-0001", loans);
    expect(route.kind).toBe("rejected");
    if (route.kind !== "rejected") throw new Error("expected a rejection");
    expect(route.reason).toBe("student-at-asset");
    expect(route.message).toContain("23-0001");
    expect(route.message).toContain("asset tag");
  });

  test("the asset phase rejects a student email", () => {
    const route = routeScan("asset", "student@daystar.ac.ke", loans);
    expect(route.kind).toBe("rejected");
    if (route.kind !== "rejected") throw new Error("expected a rejection");
    expect(route.reason).toBe("student-at-asset");
  });

  test("the asset phase rejects junk", () => {
    const route = routeScan("asset", "two words", loans);
    expect(route.kind).toBe("rejected");
    if (route.kind !== "rejected") throw new Error("expected a rejection");
    expect(route.reason).toBe("unknown");
  });

  test("the student phase accepts an admission number and an email", () => {
    expect(routeScan("student", "23-1943", loans)).toEqual({ kind: "student", value: "23-1943" });
    expect(routeScan("student", "student@daystar.ac.ke", loans)).toEqual({
      kind: "student",
      value: "student@daystar.ac.ke",
    });
  });

  test("the student phase rejects an asset tag instead of writing the student field", () => {
    const route = routeScan("student", "SA-0001", loans);
    expect(route.kind).toBe("rejected");
    if (route.kind !== "rejected") throw new Error("expected a rejection");
    expect(route.reason).toBe("asset-at-student");
    expect(route.message).toContain("student badge");
  });

  test("trims the payload before matching", () => {
    expect(routeScan("asset", "  SA-0001\n", loans)).toEqual({ kind: "loan", assetId: "asset_1", value: "SA-0001" });
    expect(routeScan("student", "  23-1943  ", loans)).toEqual({ kind: "student", value: "23-1943" });
  });

  test("a tag is matched as stored, so a different case is a new checkout tag", () => {
    expect(routeScan("asset", "sa-0001", loans)).toEqual({ kind: "tag", value: "sa-0001" });
  });
});
