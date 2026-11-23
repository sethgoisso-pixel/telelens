import { describe, expect, it } from "vitest";
import { simulateTelegramSignal } from "./simulation";

describe("signal Telegram au toucher", () => {
  it("utilise le prix réel reçu comme entrée", () => {
    expect(simulateTelegramSignal(97321.45)?.entry).toBe(97321.45);
    expect(simulateTelegramSignal(97400)?.entry).toBe(97400);
  });
  it("ne crée pas de signal sans prix réel disponible", () => {
    expect(simulateTelegramSignal(undefined)).toBeNull();
    expect(simulateTelegramSignal(NaN)).toBeNull();
    expect(simulateTelegramSignal(0)).toBeNull();
  });
});
