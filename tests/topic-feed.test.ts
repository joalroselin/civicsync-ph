import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/feeds/topics/[id]/route";
import { listPolicyAreas, semanticSearch } from "@/lib/batasWatch";

vi.mock("@/lib/batasWatch", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/batasWatch")>(),
  listPolicyAreas: vi.fn(),
  semanticSearch: vi.fn(),
}));

const health = { id: "health", label: "Health", description: "Health and healthcare", primaryBillCount: 10, senatePrimaryBillCount: 4, housePrimaryBillCount: 6 };
const request = () => GET(new Request("https://example.com/feeds/topics/health"), { params: Promise.resolve({ id: "health" }) });

beforeEach(() => vi.resetAllMocks());

describe("topic feeds during source outages", () => {
  it("asks feed readers to retry when the topic catalogue is unavailable", async () => {
    vi.mocked(listPolicyAreas).mockRejectedValue(new Error("Upstream 500"));
    const response = await request();
    expect(response.status).toBe(503);
    expect(response.headers.get("retry-after")).toBe("300");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(semanticSearch).not.toHaveBeenCalled();
  });

  it("does not publish an empty successful feed when bill search fails", async () => {
    vi.mocked(listPolicyAreas).mockResolvedValue([health]);
    vi.mocked(semanticSearch).mockRejectedValue(new Error("Search unavailable"));
    expect((await request()).status).toBe(503);
  });

  it("still returns 404 for an unknown topic in an available catalogue", async () => {
    vi.mocked(listPolicyAreas).mockResolvedValue([]);
    expect((await request()).status).toBe(404);
    expect(semanticSearch).not.toHaveBeenCalled();
  });

  it("returns valid RSS when an available topic has no matching bills", async () => {
    vi.mocked(listPolicyAreas).mockResolvedValue([health]);
    vi.mocked(semanticSearch).mockResolvedValue([]);
    const response = await request();
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("rss+xml");
    expect(await response.text()).toContain("CivicSync PH: Health bills");
  });
});
