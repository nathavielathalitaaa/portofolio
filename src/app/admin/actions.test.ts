import { beforeEach, describe, expect, it, vi } from "vitest";

const mockRevalidatePath = vi.fn();
const mockRequireAdminUser = vi.fn();
const mockAdminFrom = vi.fn();
const mockCreateAdminClient = vi.fn(() => ({
  from: mockAdminFrom,
}));

vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args),
}));

vi.mock("@/lib/supabase/server", async () => {
  const actual = await vi.importActual<typeof import("@/lib/supabase/server")>(
    "@/lib/supabase/server"
  );
  return {
    ...actual,
    requireAdminUser: () => mockRequireAdminUser(),
  };
});

vi.mock("@/lib/supabase/admin", () => ({
  isSupabaseAdminConfigured: vi.fn(() => true),
  createSupabaseAdminClient: () => mockCreateAdminClient(),
}));

import { assertAdminEmail } from "@/lib/supabase/server";
import { DEFAULT_PORTFOLIO_DATA } from "@/data/defaults";
import {
  deleteExperience,
  deleteMessage,
  deleteProject,
  deleteSkill,
  markMessageRead,
  saveSemester2Section,
  saveSiteConfig,
  upsertExperience,
  upsertProject,
  upsertSkill,
} from "./actions";

describe("admin auth guard & actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("assertAdminEmail accepts case-insensitive match and rejects mismatches", () => {
    expect(assertAdminEmail("Admin@Nathaviela.dev", "admin@nathaviela.dev")).toBe(
      "admin@nathaviela.dev"
    );
    expect(() => assertAdminEmail(null, "admin@nathaviela.dev")).toThrow(
      "Unauthorized"
    );
    expect(() =>
      assertAdminEmail("other@example.com", "admin@nathaviela.dev")
    ).toThrow("Unauthorized");
    expect(() => assertAdminEmail("admin@nathaviela.dev", undefined)).toThrow(
      "Unauthorized"
    );
  });

  it("rejects all server actions with Unauthorized before touching Supabase writes", async () => {
    mockRequireAdminUser.mockRejectedValue(new Error("Unauthorized"));

    await expect(saveSiteConfig(DEFAULT_PORTFOLIO_DATA.config)).rejects.toThrow(
      "Unauthorized"
    );
    await expect(upsertSkill(DEFAULT_PORTFOLIO_DATA.skills[0])).rejects.toThrow(
      "Unauthorized"
    );
    await expect(deleteSkill("skill-1")).rejects.toThrow("Unauthorized");
    await expect(
      upsertExperience(DEFAULT_PORTFOLIO_DATA.experiences[0])
    ).rejects.toThrow("Unauthorized");
    await expect(deleteExperience("exp-1")).rejects.toThrow("Unauthorized");
    await expect(
      upsertProject(DEFAULT_PORTFOLIO_DATA.projects[0])
    ).rejects.toThrow("Unauthorized");
    await expect(deleteProject("proj-1")).rejects.toThrow("Unauthorized");
    await expect(
      saveSemester2Section("cover", DEFAULT_PORTFOLIO_DATA.semester2.cover)
    ).rejects.toThrow("Unauthorized");
    await expect(markMessageRead("msg-1", true)).rejects.toThrow(
      "Unauthorized"
    );
    await expect(deleteMessage("msg-1")).rejects.toThrow("Unauthorized");

    expect(mockCreateAdminClient).not.toHaveBeenCalled();
    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });

  it("revalidates layout and /semester-2 after authorized write", async () => {
    mockRequireAdminUser.mockResolvedValue({ email: "admin@nathaviela.dev" });
    mockAdminFrom.mockReturnValue({
      upsert: vi.fn().mockResolvedValue({ error: null }),
    });

    const result = await saveSemester2Section(
      "cover",
      DEFAULT_PORTFOLIO_DATA.semester2.cover
    );

    expect(result).toEqual({ ok: true });
    expect(mockRevalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/xi-semester-2");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/semester-2");
  });

  it("retries upsertProject without is_published when DB returns 42703 missing column", async () => {
    mockRequireAdminUser.mockResolvedValue({ email: "admin@nathaviela.dev" });
    const upsertMock = vi
      .fn()
      .mockResolvedValueOnce({
        error: {
          code: "42703",
          message: "column projects.is_published does not exist",
        },
      })
      .mockResolvedValueOnce({ error: null });

    mockAdminFrom.mockReturnValue({
      upsert: upsertMock,
    });

    const result = await upsertProject(DEFAULT_PORTFOLIO_DATA.projects[0]);

    expect(result).toEqual({ ok: true });
    expect(upsertMock).toHaveBeenCalledTimes(2);
    expect(upsertMock.mock.calls[0][0]).toHaveProperty("is_published");
    expect(upsertMock.mock.calls[1][0]).not.toHaveProperty("is_published");
  });
});
