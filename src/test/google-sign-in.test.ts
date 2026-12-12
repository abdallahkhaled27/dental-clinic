import { beforeEach, describe, expect, it, vi } from "vitest";

// Google sign-in links to an existing account by email. If that account
// also had a password, someone could have registered the address before
// its real owner — so the password and every session are wiped when the
// verified Google owner arrives. These tests pin that behaviour down.
const cookieStore = { set: vi.fn() };
const prismaMock = {
  patient: { findUnique: vi.fn(), upsert: vi.fn(), update: vi.fn() },
  patientSession: { create: vi.fn(), deleteMany: vi.fn() },
  passwordResetToken: { deleteMany: vi.fn() },
  $transaction: vi.fn(),
};

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => cookieStore }));
vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }));

const { findOrCreatePatientFromGoogle } = await import("@/lib/patient-auth");

describe("findOrCreatePatientFromGoogle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.patientSession.create.mockResolvedValue({});
  });

  it("creates a password-less account for a new email and signs it in", async () => {
    prismaMock.patient.findUnique.mockResolvedValue(null);
    prismaMock.patient.upsert.mockResolvedValue({ id: "p_new" });

    const result = await findOrCreatePatientFromGoogle("new@example.com", "New Patient");

    expect(result).toEqual({ patientId: "p_new" });
    expect(prismaMock.patient.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ create: { email: "new@example.com", name: "New Patient", passwordHash: null } }),
    );
    expect(prismaMock.patientSession.create).toHaveBeenCalledOnce();
    expect(cookieStore.set).toHaveBeenCalledOnce();
  });

  it("wipes the password, sessions and reset links of an existing password account", async () => {
    prismaMock.patient.findUnique.mockResolvedValue({ id: "p_1", passwordHash: "$2a$hash" });

    await findOrCreatePatientFromGoogle("owner@example.com", "Owner");

    expect(prismaMock.$transaction).toHaveBeenCalledOnce();
    expect(prismaMock.patient.update).toHaveBeenCalledWith({ where: { id: "p_1" }, data: { passwordHash: null } });
    expect(prismaMock.patientSession.deleteMany).toHaveBeenCalledWith({ where: { patientId: "p_1" } });
    expect(prismaMock.passwordResetToken.deleteMany).toHaveBeenCalledWith({ where: { patientId: "p_1" } });
    // ...and only then starts the owner's own session.
    expect(prismaMock.patientSession.create).toHaveBeenCalledOnce();
  });

  it("just signs in an existing Google-only account without touching it", async () => {
    prismaMock.patient.findUnique.mockResolvedValue({ id: "p_2", passwordHash: null });

    const result = await findOrCreatePatientFromGoogle("g@example.com", "G");

    expect(result).toEqual({ patientId: "p_2" });
    expect(prismaMock.$transaction).not.toHaveBeenCalled();
    expect(prismaMock.patient.upsert).not.toHaveBeenCalled();
    expect(prismaMock.patientSession.create).toHaveBeenCalledOnce();
  });
});
