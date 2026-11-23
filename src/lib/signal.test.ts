import { describe, it, expect } from "vitest";
import { parseSignal } from "./signal";
describe("parseSignal", () => {
  it("extracts buy, target and stop", () => {
    const s = parseSignal("BTC/USDT BUY @ 64000 TP: 67500 SL: 62800");
    expect(s).toMatchObject({ action: "BUY", pair: "BTC", entry: 64000, target: 67500, stop: 62800 });
  });
  it("maps short/vente to SELL", () => {
    expect(parseSignal("SOL vente cible 140 stop 158")?.action).toBe("SELL");
    expect(parseSignal("SOL vente cible 140 stop 158")?.target).toBe(140);
  });
  it("returns null without action", () => { expect(parseSignal("hello")).toBeNull(); });
});
