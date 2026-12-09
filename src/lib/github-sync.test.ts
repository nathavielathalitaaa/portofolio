import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_PORTFOLIO_DATA } from "@/data/defaults";
import {
  fetchGithubUserRepos,
  mapGithubReposToDraftProjects,
  type GithubRepoSummary,
} from "./github-sync";

describe("github-sync", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("skips forks, archived repos, and repos already in existingProjects", () => {
    const repos: GithubRepoSummary[] = [
      {
        id: 1,
        name: "BQIS",
        full_name: "nathavielathalitaaa/BQIS",
        html_url: "https://github.com/nathavielathalitaaa/bqis", // case-insensitive match
        homepage: null,
        description: "Already curated",
        language: "Python",
        topics: ["fastapi"],
        fork: false,
        archived: false,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-02-01T00:00:00Z",
      },
      {
        id: 2,
        name: "forked-repo",
        full_name: "nathavielathalitaaa/forked-repo",
        html_url: "https://github.com/nathavielathalitaaa/forked-repo",
        homepage: null,
        description: "A fork",
        language: "TypeScript",
        topics: [],
        fork: true,
        archived: false,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-02-01T00:00:00Z",
      },
      {
        id: 3,
        name: "archived-repo",
        full_name: "nathavielathalitaaa/archived-repo",
        html_url: "https://github.com/nathavielathalitaaa/archived-repo",
        homepage: null,
        description: "Archived",
        language: "Python",
        topics: [],
        fork: false,
        archived: true,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-02-01T00:00:00Z",
      },
      {
        id: 4,
        name: "vision-lab",
        full_name: "nathavielathalitaaa/vision-lab",
        html_url: "https://github.com/nathavielathalitaaa/vision-lab",
        homepage: "https://vision-lab.vercel.app",
        description: "Real-time YOLO & OpenCV experiment",
        language: "Python",
        topics: ["yolov8", "opencv", "react", "tailwindcss"],
        fork: false,
        archived: false,
        created_at: "2026-03-01T00:00:00Z",
        updated_at: "2026-04-01T00:00:00Z",
      },
    ];

    const drafts = mapGithubReposToDraftProjects(
      repos,
      DEFAULT_PORTFOLIO_DATA.projects,
      "nathavielathalitaaa"
    );

    expect(drafts).toHaveLength(1);
    const draft = drafts[0];
    expect(draft.slug).toBe("vision-lab");
    expect(draft.isPublished).toBe(false);
    expect(draft.coverImage).toBe(
      "https://opengraph.githubassets.com/1/nathavielathalitaaa/vision-lab"
    );
    expect(draft.liveUrl).toBe("https://vision-lab.vercel.app");
    expect(draft.frontendSkills).toContain("react");
    expect(draft.frontendSkills).toContain("tailwind");
    expect(draft.backendSkills).toContain("python");
    expect(draft.backendSkills).toContain("yolov8");
    expect(draft.backendSkills).toContain("opencv");
  });

  it("fetchGithubUserRepos handles non-OK responses cleanly", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 403,
      })
    );

    await expect(fetchGithubUserRepos("nathavielathalitaaa")).rejects.toThrow(
      "GitHub API responded with status 403"
    );
  });
});
