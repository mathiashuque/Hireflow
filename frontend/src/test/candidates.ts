import type { Candidate } from "@/lib/api/candidates";

export function candidate(id: string, overrides: Partial<Candidate> = {}): Candidate {
  return {
    id,
    workspaceId: "w1",
    jobOpeningId: "j1",
    name: `Candidate ${id}`,
    email: `${id}@example.com`,
    stage: "Applied",
    createdByUserId: "u1",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
    version: "v1",
    ...overrides,
  };
}
