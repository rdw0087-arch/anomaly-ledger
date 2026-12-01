import { describe, it, expect } from "vitest";
import { dbConfigured } from "@/lib/records";
describe("records service", () => {
  it("no DATABASE_URL means fallback mode", () => { const old = process.env.DATABASE_URL; delete process.env.DATABASE_URL; expect(dbConfigured()).toBe(false); if (old) process.env.DATABASE_URL = old; });
  it("a real postgres URL is configured", () => { const old = process.env.DATABASE_URL; process.env.DATABASE_URL = "postgresql://user:secret@db.internal:5432/postgres"; expect(dbConfigured()).toBe(true); if (old) process.env.DATABASE_URL = old; else delete process.env.DATABASE_URL; });
});
