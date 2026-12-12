import { beforeEach, describe, expect, it, vi } from "vitest";

// The webhook is the only place a deposit becomes "paid", and the only
// place an orphaned payment gets refunded — so both outcomes are tested
// against a mocked Stripe client rather than trusted to manual checks.
const stripeMock = {
  webhooks: { constructEventAsync: vi.fn() },
  refunds: { create: vi.fn() },
};
const markDepositPaid = vi.fn();

vi.mock("server-only", () => ({}));
vi.mock("@/lib/stripe", () => ({ getStripe: () => stripeMock }));
vi.mock("@/lib/payments", () => ({ markDepositPaid: (id: string) => markDepositPaid(id) }));

const { POST } = await import("@/app/api/stripe/webhook/route");

function webhookRequest(signature: string | null = "t=1,v1=sig") {
  const headers = new Headers();
  if (signature) headers.set("stripe-signature", signature);
  return new Request("http://localhost/api/stripe/webhook", { method: "POST", headers, body: "{}" });
}

function completedEvent(metadata: Record<string, string>, paymentIntent: string | null = "pi_123") {
  return {
    type: "checkout.session.completed",
    data: { object: { id: "cs_1", metadata, payment_intent: paymentIntent } },
  };
}

describe("Stripe webhook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("rejects a request with no signature", async () => {
    const response = await POST(webhookRequest(null));
    expect(response.status).toBe(400);
    expect(markDepositPaid).not.toHaveBeenCalled();
  });

  it("rejects a forged event whose signature doesn't verify", async () => {
    stripeMock.webhooks.constructEventAsync.mockRejectedValue(new Error("bad signature"));
    const response = await POST(webhookRequest());
    expect(response.status).toBe(400);
    expect(markDepositPaid).not.toHaveBeenCalled();
  });

  it("marks the appointment's deposit paid on a completed checkout", async () => {
    stripeMock.webhooks.constructEventAsync.mockResolvedValue(completedEvent({ appointmentId: "appt_1" }));
    markDepositPaid.mockResolvedValue(true);

    const response = await POST(webhookRequest());

    expect(response.status).toBe(200);
    expect(markDepositPaid).toHaveBeenCalledWith("appt_1");
    expect(stripeMock.refunds.create).not.toHaveBeenCalled();
  });

  it("refunds the payment when the appointment was cancelled meanwhile, and still answers 200", async () => {
    stripeMock.webhooks.constructEventAsync.mockResolvedValue(completedEvent({ appointmentId: "gone" }));
    markDepositPaid.mockResolvedValue(false);

    const response = await POST(webhookRequest());

    expect(response.status).toBe(200);
    expect(stripeMock.refunds.create).toHaveBeenCalledWith({ payment_intent: "pi_123" });
  });

  it("ignores events of other types", async () => {
    stripeMock.webhooks.constructEventAsync.mockResolvedValue({ type: "charge.updated", data: { object: {} } });
    const response = await POST(webhookRequest());
    expect(response.status).toBe(200);
    expect(markDepositPaid).not.toHaveBeenCalled();
  });

  it("does nothing for a completed checkout with no appointment id", async () => {
    stripeMock.webhooks.constructEventAsync.mockResolvedValue(completedEvent({}));
    const response = await POST(webhookRequest());
    expect(response.status).toBe(200);
    expect(markDepositPaid).not.toHaveBeenCalled();
    expect(stripeMock.refunds.create).not.toHaveBeenCalled();
  });
});
