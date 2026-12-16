import { describe, expect, it } from "vitest";
import { SKINS } from "@/routes/index";
import { BD_FRAMES, birthdayPose, wishesOpen } from "@/components/birthday";

describe("Birthday wishes", () => {
  it("adds the Именинник Андрей skin", () => {
    expect(SKINS.find((s) => s.id === "birthday")?.name).toBe("Именинник Андрей");
  });
  it("accepts wishes until 17 December 12:00 Moscow time", () => {
    expect(wishesOpen(Date.parse("2026-12-17T11:59:00+03:00"))).toBe(true);
    expect(wishesOpen(Date.parse("2026-12-17T12:00:00+03:00"))).toBe(false);
  });
});

 describe("Birthday skin positions", () => {
  it("offers the three birthday images as fixed tap positions", () => {
    expect(BD_FRAMES).toHaveLength(3);
    expect([0, 1, 2].map(birthdayPose)).toEqual([0, 1, 2]);
    expect(new Set(BD_FRAMES).size).toBe(3);
  });
  it("restores a saved position and rejects an invalid one", () => {
    expect(birthdayPose("2")).toBe(2);
    expect(birthdayPose("1")).toBe(1);
    expect(birthdayPose("3")).toBe(0);
    expect(birthdayPose("-1")).toBe(0);
    expect(birthdayPose("broken")).toBe(0);
  });
});
