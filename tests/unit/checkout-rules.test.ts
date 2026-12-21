import { describe, expect, it } from "vitest";
import { validateAddress, validateCustomer } from "@/lib/checkout-rules";

const address = { line1: "12 MG Road", line2: "", city: "Pune", state: "Maharashtra", postalCode: "411017" };

describe("checkout validation", () => {
  it("accepts a complete address", () => {
    expect(validateAddress(address)).toEqual({});
  });
  it("rejects a 5-digit PIN code", () => {
    expect(validateAddress({ ...address, postalCode: "41101" }).postalCode).toBeDefined();
  });
  it("rejects a short phone number and a bad email", () => {
    const errors = validateCustomer({ name: "Asha", email: "nope", phone: "123" });
    expect(errors.email).toBeDefined();
    expect(errors.phone).toBeDefined();
  });
});
