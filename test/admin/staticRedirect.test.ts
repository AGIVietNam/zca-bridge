import { describe, it, expect } from "vitest";
import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import { join } from "node:path";

// Same registration as src/main.ts. A prefix with a trailing slash ('/admin/') leaves the bare /admin without a route (404);
// '/admin' plus `redirect: true` makes it answer 301 to /admin/.
async function build() {
  const app = Fastify();
  await app.register(fastifyStatic, { root: join(process.cwd(), "src/admin/public"), prefix: "/admin", redirect: true });
  return app;
}

describe("admin static mount", () => {
  it("redirects /admin to /admin/", async () => {
    const res = await (await build()).inject({ method: "GET", url: "/admin" });
    expect(res.statusCode).toBe(301);
    expect(res.headers.location).toBe("/admin/");
  });
  it("serves the console at /admin/", async () => {
    const res = await (await build()).inject({ method: "GET", url: "/admin/" });
    expect(res.statusCode).toBe(200);
    expect(res.body).toContain("<html");
  });
});
