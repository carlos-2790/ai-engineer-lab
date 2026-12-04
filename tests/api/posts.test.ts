import { describe, expect, it } from "vitest";
import { api } from "../../src/qa/api-client.js";
import { PostListSchema, PostSchema } from "../../src/qa/schemas.js";

/** Tests de API clásicos (sin IA): la base determinista del proyecto. */
describe("JSONPlaceholder /posts", () => {
  it("GET /posts devuelve 100 posts que cumplen el contrato", async () => {
    const r = await api("GET", "/posts");
    expect(r.status).toBe(200);
    const posts = PostListSchema.parse(r.body);
    expect(posts).toHaveLength(100);
  });

  it("GET /posts/1 cumple el contrato", async () => {
    const r = await api("GET", "/posts/1");
    expect(r.status).toBe(200);
    expect(PostSchema.parse(r.body).id).toBe(1);
  });

  it("GET /posts/999999 devuelve 404", async () => {
    expect((await api("GET", "/posts/999999")).status).toBe(404);
  });

  it("GET /posts?userId=1 filtra correctamente", async () => {
    const r = await api("GET", "/posts?userId=1");
    const posts = PostListSchema.parse(r.body);
    expect(posts.length).toBeGreaterThan(0);
    expect(posts.every((p) => p.userId === 1)).toBe(true);
  });

  it("POST /posts crea y devuelve id", async () => {
    const payload = { title: "qa", body: "ai engineer", userId: 1 };
    const r = await api("POST", "/posts", payload);
    expect(r.status).toBe(201);
    expect(r.body).toMatchObject(payload);
    expect(r.body).toHaveProperty("id");
  });

  it("responde en menos de 2s", async () => {
    expect((await api("GET", "/posts/1")).ms).toBeLessThan(2000);
  });
});
