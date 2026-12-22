import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isValidEmail,
  isValidObjectId,
  isValidSlotDate,
  validateBookingInput,
  validateRegisterInput,
} from "../middleware/validate.js";

describe("Prescripto validation helpers", () => {
  it("validates email addresses accurately", () => {
    assert.equal(isValidEmail("patient@example.com"), true);
    assert.equal(isValidEmail("not-an-email"), false);
    assert.equal(isValidEmail(""), false);
  });

  it("validates MongoDB ObjectIds", () => {
    assert.equal(isValidObjectId("507f1f77bcf86cd799439011"), true);
    assert.equal(isValidObjectId("bad-id"), false);
  });

  it("validates slot date strings (D_M_YYYY)", () => {
    assert.equal(isValidSlotDate("24_3_2025"), true);
    assert.equal(isValidSlotDate("2025-03-24"), false);
  });

  it("rejects weak registration input and accepts valid input", () => {
    assert.ok(
      validateRegisterInput({ name: "A", email: "bad", password: "123" })
        .length >= 3
    );
    assert.equal(
      validateRegisterInput({
        name: "Balyam Tilak",
        email: "tilak@example.com",
        password: "strongPassword1",
      }).length,
      0
    );
  });

  it("validates appointment booking payloads", () => {
    assert.equal(
      validateBookingInput({
        docId: "507f1f77bcf86cd799439011",
        slotDate: "24_3_2025",
        slotTime: "10:30 AM",
      }).length,
      0
    );
    assert.ok(
      validateBookingInput({ docId: "123", slotDate: "bad", slotTime: "" })
        .length >= 3
    );
  });
});
