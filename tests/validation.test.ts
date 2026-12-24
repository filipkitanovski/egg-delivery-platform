import { describe, expect, it } from "vitest";
import { checkoutSchema, registerSchema } from "@/lib/validation";

const validCheckout = {
  customerName: "Марија Стојанова",
  customerPhone: "070 123 456",
  customerCity: "Скопје",
  deliveryAddress: "Улица Пример 12",
  apartmentDetails: "",
  deliveryNotes: "",
  items: [{ productId: "0568aba6-509b-4eff-b481-66fdfdbb50ec", quantity: 2 }],
  idempotencyKey: "test-key-123456",
};

describe("checkout validation", () => {
  it("accepts a valid guest checkout payload", () => {
    expect(checkoutSchema.safeParse(validCheckout).success).toBe(true);
  });
  it("rejects empty cart", () => {
    expect(checkoutSchema.safeParse({ ...validCheckout, items: [] }).success).toBe(false);
  });
  it("rejects invalid phone", () => {
    expect(checkoutSchema.safeParse({ ...validCheckout, customerPhone: "123" }).success).toBe(false);
  });
  it("rejects non-uuid product id (client cannot invent products)", () => {
    const bad = { ...validCheckout, items: [{ productId: "not-a-uuid", quantity: 1 }] };
    expect(checkoutSchema.safeParse(bad).success).toBe(false);
  });
});

describe("register validation", () => {
  const base = {
    fullName: "Тест Купувач",
    email: "test@example.mk",
    phone: "071234567",
    password: "password123",
    confirmPassword: "password123",
  };
  it("accepts matching passwords", () => {
    expect(registerSchema.safeParse(base).success).toBe(true);
  });
  it("rejects mismatched passwords", () => {
    expect(registerSchema.safeParse({ ...base, confirmPassword: "other12345" }).success).toBe(false);
  });
  it("rejects short password", () => {
    expect(registerSchema.safeParse({ ...base, password: "short", confirmPassword: "short" }).success).toBe(false);
  });
});
