import { beforeEach, describe, expect, it, vi } from "vitest";

// Cancelling is where money can go wrong: a paid deposit must be refunded
// (with enough notice) or kept (without), an unpaid link must be closed,
// and the booking must NOT be deleted if either Stripe step fails.
const verifySession = vi.fn();
const getAppointmentById = vi.fn();
const deleteAppointment = vi.fn();
const refundDeposit = vi.fn();
const closePendingDeposit = vi.fn();
const hoursUntilAppointment = vi.fn();

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth", () => ({ verifySession: () => verifySession() }));
vi.mock("@/lib/appointments-db", () => ({
  getAppointmentById: (id: string) => getAppointmentById(id),
  deleteAppointment: (id: string) => deleteAppointment(id),
  updateAppointment: vi.fn(),
  getSlotConflictKind: vi.fn(),
}));
vi.mock("@/lib/dentists", () => ({ getDentists: vi.fn() }));
vi.mock("@/lib/payments", () => ({
  refundDeposit: (a: unknown) => refundDeposit(a),
  closePendingDeposit: (a: unknown) => closePendingDeposit(a),
}));
vi.mock("@/lib/appointments", () => ({
  validateAppointmentEdit: vi.fn(),
  hoursUntilAppointment: () => hoursUntilAppointment(),
}));

const { DELETE } = await import("@/app/api/admin/appointments/[id]/route");
const { cancellationNoticeHours } = await import("@/lib/clinic-data");

function cancel(id = "appt_1") {
  return DELETE(new Request(`http://localhost/api/admin/appointments/${id}`, { method: "DELETE" }), {
    params: Promise.resolve({ id }),
  });
}

function appointment(depositStatus: string | null) {
  return { id: "appt_1", date: "2027-01-10", time: "10:00", depositStatus, stripeSessionId: "cs_1" };
}

describe("admin cancel appointment", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    verifySession.mockResolvedValue({ id: "staff" });
    deleteAppointment.mockResolvedValue(undefined);
    hoursUntilAppointment.mockReturnValue(cancellationNoticeHours + 1);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("refuses without a staff session", async () => {
    verifySession.mockResolvedValue(null);
    const response = await cancel();
    expect(response.status).toBe(401);
    expect(deleteAppointment).not.toHaveBeenCalled();
  });

  it("returns 404 for an unknown appointment", async () => {
    getAppointmentById.mockResolvedValue(null);
    expect((await cancel()).status).toBe(404);
  });

  it("refunds a paid deposit when cancelled with enough notice", async () => {
    getAppointmentById.mockResolvedValue(appointment("paid"));
    const response = await cancel();
    expect(response.status).toBe(200);
    expect(refundDeposit).toHaveBeenCalledOnce();
    expect(deleteAppointment).toHaveBeenCalledWith("appt_1");
    expect(await response.json()).toMatchObject({ depositForfeited: false });
  });

  it("keeps a paid deposit when cancelled too late, and says it was forfeited", async () => {
    getAppointmentById.mockResolvedValue(appointment("paid"));
    hoursUntilAppointment.mockReturnValue(cancellationNoticeHours - 1);
    const response = await cancel();
    expect(refundDeposit).not.toHaveBeenCalled();
    expect(deleteAppointment).toHaveBeenCalled();
    expect(await response.json()).toMatchObject({ depositForfeited: true });
  });

  it("does not delete the booking if the refund fails", async () => {
    getAppointmentById.mockResolvedValue(appointment("paid"));
    refundDeposit.mockRejectedValue(new Error("stripe down"));
    const response = await cancel();
    expect(response.status).toBe(502);
    expect(deleteAppointment).not.toHaveBeenCalled();
  });

  it("closes the payment link of an unpaid deposit before deleting", async () => {
    getAppointmentById.mockResolvedValue(appointment("pending"));
    const response = await cancel();
    expect(response.status).toBe(200);
    expect(closePendingDeposit).toHaveBeenCalledOnce();
    expect(deleteAppointment).toHaveBeenCalled();
  });

  it("does not delete the booking if the payment link can't be closed", async () => {
    getAppointmentById.mockResolvedValue(appointment("pending"));
    closePendingDeposit.mockRejectedValue(new Error("stripe down"));
    const response = await cancel();
    expect(response.status).toBe(502);
    expect(deleteAppointment).not.toHaveBeenCalled();
  });
});
