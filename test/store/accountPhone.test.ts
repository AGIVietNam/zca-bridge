import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createPool } from "../../src/store/db.js";
import { runMigrations } from "../../src/store/migrate.js";
import { AccountRepo } from "../../src/store/accountRepo.js";
import type { Pool } from "pg";

const url = process.env.DATABASE_URL;
const d = url ? describe : describe.skip;
let pool: Pool;

beforeAll(async () => {
  if (!url) return;
  await runMigrations(url);
  pool = createPool(url);
  await pool.query("TRUNCATE zalo_accounts RESTART IDENTITY CASCADE");
});
afterAll(async () => { if (pool) await pool.end(); });

d("AccountRepo phone", () => {
  it("is null until set, then returned by findById and listAll", async () => {
    const repo = new AccountRepo(pool);
    const acc = await repo.create({ label: "Ph", chatwootInboxIdentifier: "ci-ph1" });
    expect(acc.phone).toBeNull();
    await repo.setPhone(acc.id, "84901234567");
    expect((await repo.findById(acc.id))?.phone).toBe("84901234567");
    expect((await repo.listAll()).find((a) => a.id === acc.id)?.phone).toBe("84901234567");
  });

  it("keeps the phone across a status update", async () => {
    const repo = new AccountRepo(pool);
    const acc = await repo.create({ label: "Ph2", chatwootInboxIdentifier: "ci-ph2" });
    await repo.setPhone(acc.id, "84900000001");
    await repo.updateStatus(acc.id, "reconnecting");
    expect((await repo.findById(acc.id))?.phone).toBe("84900000001");
  });
});
