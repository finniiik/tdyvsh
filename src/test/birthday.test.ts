import { describe, expect, it } from "vitest";
import { SKINS } from "@/routes/index";
import { wishesOpen } from "@/components/birthday";

describe("Birthday wishes", () => {
  it("adds the Именинник Андрей skin", () => {
    expect(SKINS.find((s) => s.id === "birthday")?.name).toBe("Именинник Андрей");
  });
  it("accepts wishes until 17 December 12:00 Moscow time", () => {
    expect(wishesOpen(Date.parse("2026-12-17T11:59:00+03:00"))).toBe(true);
    expect(wishesOpen(Date.parse("2026-12-17T12:00:00+03:00"))).toBe(false);
  });
});
