import { describe, expect, it } from "vitest";
import { CalcError, evaluate, formatNumber } from "@/domain/calc";

const ev = (s: string, angle: "DEG" | "RAD" = "DEG", ans?: number) => evaluate(s, { angle, ans });

describe("scientific calculator", () => {
  it("respects precedence, brackets and right-associative powers", () => {
    expect(ev("2 + 3 * 4")).toBe(14);
    expect(ev("(2 + 3) * 4")).toBe(20);
    expect(ev("2^3^2")).toBe(512);
    expect(ev("-2^2")).toBe(-4);
    expect(ev("(-2)^2")).toBe(4);
    expect(ev("10 - 4 - 3")).toBe(3);
    expect(ev("8 / 4 / 2")).toBe(1);
  });
  it("handles scientific notation, constants and implicit multiplication", () => {
    expect(ev("1.5e3 + 2E-2")).toBeCloseTo(1500.02, 10);
    expect(ev("2pi")).toBeCloseTo(2 * Math.PI, 12);
    expect(ev("3(4+1)")).toBe(15);
    expect(ev("e^1")).toBeCloseTo(Math.E, 12);
    expect(ev("6.674e-11 × 5.97e24 ÷ (6.37e6)^2")).toBeCloseTo(9.82, 2); // g at Earth's surface
  });
  it("trig in DEG and RAD, with inverses", () => {
    expect(ev("sin(30)")).toBeCloseTo(0.5, 12);
    expect(ev("cos(180)")).toBe(-1);
    expect(ev("sin(180)")).toBe(0);
    expect(ev("sin(pi/2)", "RAD")).toBe(1);
    expect(ev("asin(0.5)")).toBeCloseTo(30, 10);
    expect(ev("atan(1)", "RAD")).toBeCloseTo(Math.PI / 4, 12);
    expect(ev("2sin(30)")).toBeCloseTo(1, 12);
  });
  it("roots, logs, exponentials, factorial, percent, Ans", () => {
    expect(ev("sqrt(16) + √9")).toBe(7);
    expect(ev("log(1000)")).toBeCloseTo(3, 12);
    expect(ev("ln(e^2)")).toBeCloseTo(2, 12);
    expect(ev("exp(0)")).toBe(1);
    expect(ev("5!")).toBe(120);
    expect(ev("50%")).toBe(0.5);
    expect(ev("ans * 2", "DEG", 21)).toBe(42);
  });
  it("gives meaningful errors and never executes code", () => {
    const msg = (s: string) => {
      try {
        ev(s);
        return "no error";
      } catch (e) {
        expect(e).toBeInstanceOf(CalcError);
        return (e as Error).message;
      }
    };
    expect(msg("1/0")).toMatch(/divide by zero/);
    expect(msg("sqrt(-4)")).toMatch(/negative/);
    expect(msg("ln(0)")).toMatch(/positive/);
    expect(msg("(2+3")).toMatch(/bracket/);
    expect(msg("2+3)")).toMatch(/bracket/);
    expect(msg("tan(90)")).toMatch(/undefined/);
    expect(msg("asin(2)")).toMatch(/between/);
    expect(msg("alert(1)")).toMatch(/isn't a function/);
    expect(msg("process.exit()")).toMatch(/understands|isn't/);
    expect(msg("2 +")).toMatch(/ends too early/);
    expect(msg("ans")).toMatch(/previous answer/);
  });
  it("formats results", () => {
    expect(formatNumber(0.1 + 0.2)).toBe("0.3");
    expect(formatNumber(1234567890123)).toBe("1.234567890×10^12".replace("1.234567890", "1.23456789"));
    expect(formatNumber(0.00000012)).toBe("1.2×10^-7");
    expect(formatNumber(42, true)).toBe("4.2×10^1");
  });
});

describe("engineering constants", () => {
  it("knows g, G, c, Nₐ, qₑ and k_B, and multiplies them implicitly", () => {
    expect(ev("g")).toBe(9.80665);
    expect(ev("2g")).toBeCloseTo(19.6133, 10);
    expect(ev("gc")).toBe(6.6743e-11);
    expect(ev("c")).toBe(299792458);
    expect(ev("na*qe")).toBeCloseTo(96485.33212, 3); // Faraday constant
    expect(ev("kb")).toBe(1.380649e-23);
    expect(ev("acos(0)")).toBe(90); // identifiers are read whole: "acos" is not a·c·os
  });
});
