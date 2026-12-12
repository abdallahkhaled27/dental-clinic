import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Appointment } from "@prisma/client";

const stripeMock = {
  checkout: { sessions: { retrieve: vi.fn(), expire: vi.fn() } },
  refunds: { create: vi.fn() },
};
const prismaMock = { appointment: { update: vi.fn(), updateMany: vi.fn() } };

vi.mock("server-only", () => ({}));
vi.mock("@/lib/stripe", () => ({ getStripe: () => stripeMock }));
vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }));

const { closePendingDeposit, refundDeposit, markDepositPaid } = await import("@/lib/payments");

const base = { id: "appt_1", stripeSessionId: "cs_1" } as Appointment;

describe("closePendingDeposit", () => {
  beforeEach(() => vi.clearAllMocks());

  it("expires a still-open Checkout session so the link stops working", async () => {
    stripeMock.checkout.sessions.retrieve.mockResolvedValue({ id: "cs_1", status: "open" });
    await closePendingDeposit({ ...base, depositStatus: "pending" });
    expect(stripeMock.checkout.sessions.expire).toHaveBeenCalledWith("cs_1");
    expect(stripeMock.refunds.create).not.toHaveBeenCalled();
  });

  it("refunds a session that was paid moments before the cancellation", async () => {
    stripeMock.checkout.sessions.retrieve.mockResolvedValue({
      id: "cs_1",
      status: "complete",
      payment_status: "paid",
      payment_intent: { id: "pi_9" },
    });
    await closePendingDeposit({ ...base, depositStatus: "pending" });
    expect(stripeMock.refunds.create).toHaveBeenCalledWith({ payment_intent: "pi_9" });
  });

  it("does nothing for an appointment that isn't pending", async () => {
    await closePendingDeposit({ ...base, depositStatus: "paid" });
    expect(stripeMock.checkout.sessions.retrieve).not.toHaveBeenCalled();
  });
});

describe("refundDeposit", () => {
  beforeEach(() => vi.clearAllMocks());

  it("refunds a paid deposit and records it as refunded", async () => {
    stripeMock.checkout.sessions.retrieve.mockResolvedValue({ payment_intent: "pi_1" });
    await refundDeposit({ ...base, depositStatus: "paid" });
    expect(stripeMock.refunds.create).toHaveBeenCalledWith({ payment_intent: "pi_1" });
    expect(prismaMock.appointment.update).toHaveBeenCalledWith({
      where: { id: "appt_1" },
      data: { depositStatus: "refunded" },
    });
  });

  it("throws (so the caller keeps the booking) when there is no payment to refund", async () => {
    stripeMock.checkout.sessions.retrieve.mockResolvedValue({ payment_intent: null });
    await expect(refundDeposit({ ...base, depositStatus: "paid" })).rejects.toThrow();
    expect(prismaMock.appointment.update).not.toHaveBeenCalled();
  });
});

describe("markDepositPaid", () => {
  it("reports whether the appointment still existed", async () => {
    prismaMock.appointment.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
    expect(await markDepositPaid("a")).toBe(true);
    expect(await markDepositPaid("b")).toBe(false);
  });
});
