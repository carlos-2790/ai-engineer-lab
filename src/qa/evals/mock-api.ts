import { createServer, type Server } from "node:http";

/** Bugs que se pueden "sembrar" en la API para medir si la IA los detecta. */
export const BUGS = {
  "no-validation": "POST acepta bodies inválidos (devuelve 201 en vez de 400)",
  "not-found-200": "GET /posts/{id} inexistente devuelve 200 en vez de 404",
  "bad-id-500": "GET /posts/abc devuelve 500 en vez de 400",
  "delete-missing-200": "DELETE de un id inexistente devuelve 200 en vez de 404",
  "wrong-create-status": "POST válido devuelve 200 en vez de 201",
  "filter-ignored": "?userId= se ignora y devuelve todos los posts (no detectable solo con status)",
} as const;
export type BugId = keyof typeof BUGS;

interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
}

function seed(): Post[] {
  return [
    { id: 1, userId: 1, title: "uno", body: "a" },
    { id: 2, userId: 1, title: "dos", body: "b" },
    { id: 3, userId: 2, title: "tres", body: "c" },
    { id: 4, userId: 2, title: "cuatro", body: "d" },
    { id: 5, userId: 3, title: "cinco", body: "e" },
  ];
}

/** API simulada que cumple qa/specs/mock-posts.openapi.json, salvo los bugs activados. */
export async function startMockApi(bugs: BugId[] = []): Promise<{ url: string; close: () => Promise<void> }> {
  const has = (b: BugId) => bugs.includes(b);
  const posts = seed();
  let nextId = 6;

  const server: Server = createServer((req, res) => {
    const send = (status: number, body: unknown) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(body));
    };
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => {
      const url = new URL(req.url ?? "/", "http://localhost");
      const method = req.method ?? "GET";
      let body: Record<string, unknown> = {};
      try {
        body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {};
      } catch {
        body = { __invalid: true };
      }

      if (url.pathname === "/posts") {
        if (method === "GET") {
          const uid = url.searchParams.get("userId");
          if (uid !== null && !has("filter-ignored")) {
            return send(200, posts.filter((p) => String(p.userId) === uid));
          }
          return send(200, posts);
        }
        if (method === "POST") {
          const valid =
            typeof body.title === "string" &&
            typeof body.body === "string" &&
            Number.isInteger(body.userId);
          if (!valid && !has("no-validation")) return send(400, { error: "invalid body" });
          const post = { id: nextId++, ...body } as Post;
          return send(has("wrong-create-status") ? 200 : 201, post);
        }
      }

      const m = url.pathname.match(/^\/posts\/([^/]+)$/);
      if (m && (method === "GET" || method === "DELETE")) {
        const raw = m[1]!;
        if (!/^-?\d+$/.test(raw)) {
          return has("bad-id-500") && method === "GET"
            ? send(500, { error: "internal" })
            : send(400, { error: "id must be integer" });
        }
        const post = posts.find((p) => p.id === Number(raw));
        if (!post) {
          if (method === "GET" && has("not-found-200")) return send(200, {});
          if (method === "DELETE" && has("delete-missing-200")) return send(200, {});
          return send(404, { error: "not found" });
        }
        return send(200, method === "GET" ? post : {});
      }

      send(404, { error: "route not found" });
    });
  });

  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const addr = server.address();
  const port = typeof addr === "object" && addr ? addr.port : 0;
  return {
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise<void>((r) => server.close(() => r())),
  };
}
