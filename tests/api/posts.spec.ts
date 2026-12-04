import { expect, test } from "@playwright/test";
import { PostListSchema, PostSchema } from "../../src/qa/schemas.js";

/** Tests de API deterministas con Playwright (sin IA): contrato Zod, CRUD y latencia. */
test.describe("JSONPlaceholder /posts", () => {
  test("GET /posts devuelve 100 posts que cumplen el contrato", async ({ request }) => {
    const res = await request.get("/posts");
    expect(res.status()).toBe(200);
    const posts = PostListSchema.parse(await res.json());
    expect(posts).toHaveLength(100);
  });

  test("GET /posts/1 cumple el contrato", async ({ request }) => {
    const res = await request.get("/posts/1");
    expect(res.status()).toBe(200);
    expect(PostSchema.parse(await res.json()).id).toBe(1);
  });

  test("GET /posts/999999 devuelve 404", async ({ request }) => {
    const res = await request.get("/posts/999999");
    expect(res.status()).toBe(404);
  });

  test("GET /posts?userId=1 filtra correctamente", async ({ request }) => {
    const res = await request.get("/posts", { params: { userId: 1 } });
    expect(res.status()).toBe(200);
    const posts = PostListSchema.parse(await res.json());
    expect(posts.length).toBeGreaterThan(0);
    expect(posts.every((p) => p.userId === 1)).toBe(true);
  });

  test("POST /posts crea y devuelve id", async ({ request }) => {
    const payload = { title: "qa", body: "ai engineer", userId: 1 };
    const res = await request.post("/posts", { data: payload });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body).toMatchObject(payload);
    expect(body).toHaveProperty("id");
  });

  test("responde en menos de 2s", async ({ request }) => {
    const start = performance.now();
    const res = await request.get("/posts/1");
    expect(res.status()).toBe(200);
    expect(performance.now() - start).toBeLessThan(2000);
  });
});
