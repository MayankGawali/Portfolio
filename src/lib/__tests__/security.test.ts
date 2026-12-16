import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  checkRateLimit,
  hashPassword,
  inspectFileBuffer,
  isSafeContactUrl,
  isSafeHttpUrl,
  verifyPassword,
} from "../security";
import { contactSubmissionSchema, projectSchema } from "../validators";

describe("security primitives", () => {
  it("hashes and verifies passwords with scrypt", async () => {
    const hash = await hashPassword("Sup3rS3cure!Passphrase2026");
    assert.ok(hash.startsWith("scrypt$"));
    assert.equal(
      await verifyPassword("Sup3rS3cure!Passphrase2026", hash),
      true
    );
    assert.equal(await verifyPassword("wrong-password", hash), false);
  });

  it("enforces sliding-window rate limits", () => {
    const key = `test-limit-${Date.now()}`;
    assert.equal(checkRateLimit(key, 2, 60_000).allowed, true);
    assert.equal(checkRateLimit(key, 2, 60_000).allowed, true);
    const blocked = checkRateLimit(key, 2, 60_000);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds >= 1);
  });

  it("rejects dangerous URL schemes", () => {
    assert.equal(isSafeHttpUrl("https://github.com/octocat"), true);
    assert.equal(isSafeHttpUrl("/api/media/abc.png"), true);
    assert.equal(isSafeHttpUrl("javascript:alert(1)"), false);
    assert.equal(
      isSafeHttpUrl("data:text/html,<script>alert(1)</script>"),
      false
    );
    assert.equal(isSafeHttpUrl("//evil.example.com"), false);
    assert.equal(isSafeContactUrl("mailto:dev@example.com"), true);
  });

  it("detects authentic PNG and PDF magic bytes and rejects spoofed buffers", () => {
    const spoofed = Buffer.from("not actually a png file at all");
    assert.equal(inspectFileBuffer(spoofed), null);

    const png = Buffer.alloc(24);
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(png, 0);
    png.writeUInt32BE(120, 16);
    png.writeUInt32BE(80, 20);
    assert.deepEqual(inspectFileBuffer(png), {
      mimeType: "image/png",
      extension: "png",
      width: 120,
      height: 80,
    });

    const pdf = Buffer.from("%PDF-1.7\n1 0 obj\n<<>>\nendobj\n");
    assert.deepEqual(inspectFileBuffer(pdf), {
      mimeType: "application/pdf",
      extension: "pdf",
    });
  });
});

describe("zod schema validation", () => {
  it("validates contact form submissions", () => {
    const valid = contactSubmissionSchema.safeParse({
      name: "Grace Hopper",
      email: "grace@example.com",
      subject: "Architecture Inquiry",
      message: "Would love to discuss distributed systems collaboration.",
    });
    assert.equal(valid.success, true);

    const invalid = contactSubmissionSchema.safeParse({
      name: "A",
      email: "bad-email",
      subject: "Hi",
      message: "short",
    });
    assert.equal(invalid.success, false);
  });

  it("rejects unsafe project URLs", () => {
    const res = projectSchema.safeParse({
      title: "Telemetry Core",
      description: "Real-time ingestion pipeline built with TypeScript.",
      category: "Systems",
      status: "PRODUCTION",
      techStack: ["TypeScript", "PostgreSQL"],
      liveUrl: "javascript:alert(1)",
    });
    assert.equal(res.success, false);
  });
});
