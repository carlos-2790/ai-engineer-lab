import { afterAll, describe, expect, it } from "vitest";
import { api } from "../../src/qa/api-client.js";
import { BUGS, startMockApi, type BugId } from "../../src/qa/evals/mock-api.js";

/** Sin IA ni red externa: garantiza que la "verdad conocida" del eval es confiable. */
describe("mock API (verdad conocida para evals)", () => {
  const servers: Array<() => Promise<void>> = [];
  afterAll(async () => {
    for (const close of servers) await close();
  });

  async function start(bugs: BugId[] = []) {
    const s = await startMockApi(bugs);
    servers.push(s.close);
    return s.url;
  }

  it("API sana cumple la spec", async () => {
    const u = await start();
    expect((await api("GET", "/posts", undefined, u)).status).toBe(200);
    expect((await api("GET", "/posts/1", undefined, u)).status).toBe(200);
    expect((await api("GET", "/posts/999", undefined, u)).status).toBe(404);
    expect((await api("GET", "/posts/abc", undefined, u)).status).toBe(400);
    expect((await api("POST", "/posts", { title: "t", body: "b", userId: 1 }, u)).status).toBe(201);
    expect((await api("POST", "/posts", { body: "b", userId: 1 }, u)).status).toBe(400);
    expect((await api("DELETE", "/posts/999", undefined, u)).status).toBe(404);
    const filtered = await api("GET", "/posts?userId=1", undefined, u);
    expect((filtered.body as { userId: number }[]).every((p) => p.userId === 1)).toBe(true);
  });

  it.each(Object.keys(BUGS) as BugId[])("el bug %s realmente rompe la API", async (bug) => {
    const clean = await start();
    const buggy = await start([bug]);
    const probes: Record<BugId, () => Promise<[number | unknown, number | unknown]>> = {
      "no-validation": async () => [
        (await api("POST", "/posts", { body: "b" }, clean)).status,
        (await api("POST", "/posts", { body: "b" }, buggy)).status,
      ],
      "not-found-200": async () => [
        (await api("GET", "/posts/999", undefined, clean)).status,
        (await api("GET", "/posts/999", undefined, buggy)).status,
      ],
      "bad-id-500": async () => [
        (await api("GET", "/posts/abc", undefined, clean)).status,
        (await api("GET", "/posts/abc", undefined, buggy)).status,
      ],
      "delete-missing-200": async () => [
        (await api("DELETE", "/posts/999", undefined, clean)).status,
        (await api("DELETE", "/posts/999", undefined, buggy)).status,
      ],
      "wrong-create-status": async () => [
        (await api("POST", "/posts", { title: "t", body: "b", userId: 1 }, clean)).status,
        (await api("POST", "/posts", { title: "t", body: "b", userId: 1 }, buggy)).status,
      ],
      "filter-ignored": async () => [
        (((await api("GET", "/posts?userId=1", undefined, clean)).body as unknown[]).length),
        (((await api("GET", "/posts?userId=1", undefined, buggy)).body as unknown[]).length),
      ],
    };
    const [good, bad] = await probes[bug]();
    expect(bad).not.toEqual(good);
  });
});
