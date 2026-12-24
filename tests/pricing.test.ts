import { describe, expect, it } from "vitest";
import { computeDeliveryFee, meetsMinimumOrder, orderTotal } from "@/lib/pricing";

const cfg = { deliveryFee: 50, minimumOrder: 200, freeDeliveryThreshold: 600 };

describe("delivery pricing", () => {
  it("charges standard fee below threshold", () => {
    expect(computeDeliveryFee(300, cfg)).toBe(50);
    expect(orderTotal(300, cfg)).toBe(350);
  });
  it("free delivery at/above threshold", () => {
    expect(computeDeliveryFee(600, cfg)).toBe(0);
    expect(computeDeliveryFee(1000, cfg)).toBe(0);
  });
  it("minimum order check", () => {
    expect(meetsMinimumOrder(199, cfg)).toBe(false);
    expect(meetsMinimumOrder(200, cfg)).toBe(true);
  });
  it("no threshold configured", () => {
    expect(computeDeliveryFee(9999, { deliveryFee: 80, minimumOrder: 0, freeDeliveryThreshold: null })).toBe(80);
  });
});
