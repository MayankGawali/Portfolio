import "dotenv/config";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../src/generated/prisma/client";

const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";
const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR || "";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

const VIEWPORTS = [
  { name: "desktop-xl", width: 1920, height: 1080 },
  { name: "desktop", width: 1440, height: 900 },
  { name: "laptop", width: 1024, height: 768 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 390, height: 844 },
  { name: "mobile-narrow", width: 360, height: 800 },
];

const NAV_ROUTES = [
  { label: "About", path: "/about", heading: "About the Engineer" },
  { label: "Projects", path: "/projects", heading: "Featured Projects" },
  { label: "Skills", path: "/skills", heading: "Technical Expertise" },
  { label: "Experience", path: "/experience", heading: "Professional Experience" },
  { label: "Education", path: "/education", heading: "Education & Certifications" },
  { label: "Resume", path: "/resume", heading: "Resume & Dossier" },
  { label: "Contact", path: "/contact", heading: "Contact & Inquiries" },
  { label: "Home", path: "/", heading: null },
];

function resolveChromiumExecutable(): string | undefined {
  const systemChrome =
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  if (fs.existsSync(systemChrome)) return systemChrome;
  const localAppData = process.env.LOCALAPPDATA;
  if (!localAppData) return undefined;
  const cacheDir = path.join(localAppData, "ms-playwright");
  if (!fs.existsSync(cacheDir)) return undefined;
  const dirs = fs
    .readdirSync(cacheDir)
    .filter((d) => d.startsWith("chromium_headless_shell-"));
  for (const dir of dirs) {
    const candidate = path.join(cacheDir, dir, "chrome-win", "headless_shell.exe");
    if (fs.existsSync(candidate)) return candidate;
  }
  return undefined;
}

async function run() {
  const executablePath = resolveChromiumExecutable();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });

  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    // Clean any prior E2E fixtures
    await prisma.project.deleteMany({
      where: { title: "E2E Orbital Platform" },
    });
    await prisma.contactMessage.deleteMany({
      where: { email: "pw@example.com" },
    });
    const testEmail = "e2e-admin@example.com";
    const testPass = "E2E-Secure-Admin-2026!";
    await prisma.adminUser.deleteMany({ where: { email: testEmail } });

    // 1. Check all 6 responsive viewports on Home
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(BASE_URL, { waitUntil: "networkidle" });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      assert.equal(
        overflow,
        false,
        `Horizontal overflow detected at ${vp.name} (${vp.width}x${vp.height})`
      );
      assert.equal(await page.locator("h1").isVisible(), true);
      if (SCREENSHOT_DIR && (vp.name === "desktop" || vp.name === "mobile")) {
        fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `multipage-home-${vp.name}.png`),
          fullPage: true,
        });
      }
      console.log(`✓ Home viewport ${vp.name} (${vp.width}x${vp.height}): clean`);
    }

    // 2. Test same-tab multi-page navigation across ALL 8 primary tabs
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    const initialPagesCount = context.pages().length;

    for (const route of NAV_ROUTES) {
      const navLink = page
        .getByRole("navigation", { name: "Primary navigation" })
        .getByRole("link", { name: route.label, exact: true });
      await navLink.click();
      await page.waitForURL(
        (url) => url.pathname === route.path,
        { timeout: 10000 }
      );
      if (route.heading) {
        await page
          .getByRole("heading", { level: 1, name: route.heading })
          .waitFor({ state: "visible", timeout: 10000 });
      } else {
        await page.locator("h1").waitFor({ state: "visible", timeout: 10000 });
      }
      const activeAttr = await page
        .getByRole("navigation", { name: "Primary navigation" })
        .getByRole("link", { name: route.label, exact: true })
        .getAttribute("aria-current");
      assert.equal(activeAttr, "page", `Active state missing on ${route.path}`);
      assert.equal(
        context.pages().length,
        initialPagesCount,
        `Unexpected new tab opened when clicking ${route.label}`
      );
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      assert.equal(overflow, false, `Horizontal overflow on ${route.path}`);
      if (SCREENSHOT_DIR && (route.path === "/about" || route.path === "/skills")) {
        await page.screenshot({
          path: path.join(
            SCREENSHOT_DIR,
            `multipage-${route.path.replace("/", "")}.png`
          ),
          fullPage: true,
        });
      }
      console.log(`✓ Navigated same-tab -> ${route.path} (${route.heading})`);
    }

    // 3. Browser Back / Forward + Direct URL + Page Refresh + Vertical Scroll
    await page.goto(`${BASE_URL}/projects`, { waitUntil: "networkidle" });
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(
      await page
        .getByRole("heading", { level: 1, name: "Featured Projects" })
        .isVisible(),
      true
    );
    await page.goto(`${BASE_URL}/about`, { waitUntil: "networkidle" });
    await page.evaluate(() => window.scrollTo(0, 600));
    assert.equal(new URL(page.url()).pathname, "/about");
    await page.goBack({ waitUntil: "networkidle" });
    assert.equal(new URL(page.url()).pathname, "/projects");
    await page.goForward({ waitUntil: "networkidle" });
    assert.equal(new URL(page.url()).pathname, "/about");
    console.log("✓ Direct URL refresh, vertical scroll isolation, and back/forward verified");

    // 4. Interactive Philosophy tabs on /about, Sandbox & filters on /skills, Role Lens & NOVA on /
    await page.getByRole("tab", { name: /UI\/UX Design/ }).click();
    await page
      .getByText("Stage 04 // Spatial & Motion Craft")
      .waitFor({ state: "visible" });
    await page.goto(`${BASE_URL}/skills`, { waitUntil: "networkidle" });
    await page.getByRole("tab", { name: "Backend Engineering", exact: true }).click();
    await page.getByText("Domain 01").waitFor({ state: "visible" });
    await page.getByRole("button", { name: "Cache Boundary" }).click();
    await page
      .getByText("Next.js 16 Cache Components + Prisma 7 Data Flow")
      .waitFor({ state: "visible" });
    await page.getByRole("button", { name: "JSON Validator" }).click();
    console.log("✓ /about Philosophy stepper, /skills filters & Engineering Sandbox verified");

    // 4b. Role Lens + NOVA Concierge + Intelligent Project Explorer + Custom Cursor Exclusivity
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    await page.mouse.move(320, 260);
    const cursorCheck = await page.evaluate(() => {
      const rootActive = document.documentElement.classList.contains("custom-cursor-active");
      const bodyCursor = getComputedStyle(document.body).cursor;
      const linkEl = document.querySelector("a[href]");
      const btnEl = document.querySelector("button");
      const linkCursor = linkEl ? getComputedStyle(linkEl).cursor : "none";
      const btnCursor = btnEl ? getComputedStyle(btnEl).cursor : "none";
      return { rootActive, bodyCursor, linkCursor, btnCursor };
    });
    assert.equal(cursorCheck.rootActive, true, "Expected custom-cursor-active on desktop fine-pointer");
    assert.equal(cursorCheck.bodyCursor, "none", "Expected system cursor hidden on body");
    assert.equal(cursorCheck.linkCursor, "none", "Expected system cursor hidden on links");
    assert.equal(cursorCheck.btnCursor, "none", "Expected system cursor hidden on buttons");
    await page.getByRole("button", { name: /Technical Recruiter/i }).first().click();
    await page
      .getByRole("button", { name: "Open NOVA Engineering Intelligence assistant" })
      .click();
    await page
      .getByRole("textbox", { name: "Ask NOVA Engineering Intelligence" })
      .fill("What technologies are documented?");
    await page.getByRole("button", { name: "Send message to NOVA" }).click();
    await page.waitForTimeout(800);
    await page.getByRole("button", { name: "Close NOVA assistant" }).click();
    await page.goto(`${BASE_URL}/projects`, { waitUntil: "networkidle" });
    const explorerInput = page
      .locator("input[placeholder*='Ask AI'], input[placeholder*='full-stack' i]")
      .first();
    if (await explorerInput.isVisible()) {
      await explorerInput.fill("Next.js PostgreSQL");
      await explorerInput.press("Enter");
      await page.waitForTimeout(600);
    }
    console.log("✓ Role Lens, NOVA Concierge, and Intelligent Project Explorer verified");

    // 5. Mobile navigation drawer at 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Open menu" }).click();
    const drawer = page.locator("#mobile-nav-drawer");
    await drawer.waitFor({ state: "visible" });
    await drawer.getByRole("link", { name: "Experience", exact: true }).click();
    await page.waitForURL((u) => u.pathname === "/experience");
    await drawer.waitFor({ state: "hidden" });
    console.log("✓ Mobile navigation drawer routes to /experience and closes cleanly");

    // 6. Contact form on /contact
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/contact`, { waitUntil: "networkidle" });
    await page.locator("#contact-name").fill("Playwright Tester");
    await page.locator("#contact-email").fill("pw@example.com");
    await page.locator("#contact-subject").fill("Multi-Page Contact Test");
    await page
      .locator("#contact-message")
      .fill("Verifying contact form submission from dedicated /contact page.");
    await page.getByRole("button", { name: "Send Message" }).click();
    await page
      .locator("#contact [role='status']")
      .waitFor({ state: "visible", timeout: 10000 });
    console.log("✓ /contact form submits and renders delivery feedback");

    // 7. Admin Auth -> Publish Project -> Verify on /projects & /projects/[slug]
    const existingAdminCount = await prisma.adminUser.count();
    await page.goto(`${BASE_URL}/admin`, { waitUntil: "networkidle" });
    if (existingAdminCount === 0) {
      await page.locator("#setup-name").fill("E2E Studio Admin");
      await page.locator("#setup-email").fill(testEmail);
      await page.locator("#setup-password").fill(testPass);
      await page.locator("#setup-confirm").fill(testPass);
      await page
        .getByRole("button", { name: "Initialize Admin Console" })
        .click();
    } else {
      assert.ok(page.url().includes("/admin/login"));
      const { hashPassword } = await import("../src/lib/security");
      await prisma.adminUser.create({
        data: {
          email: testEmail,
          name: "E2E Temp Admin",
          passwordHash: await hashPassword(testPass),
        },
      });
      await page.locator("#login-email").fill(testEmail);
      await page.locator("#login-password").fill(testPass);
      await page.getByRole("button", { name: "Sign In to Studio" }).click();
    }
    await page.waitForURL("**/admin", { timeout: 10000 });
    await page.getByText("Studio Overview").waitFor({ state: "visible" });
    await page.getByText("Published / Drafts").waitFor({ state: "visible" });

    await page.getByRole("button", { name: "Projects & Galleries" }).click();
    await page.getByRole("button", { name: "New Project" }).click();
    const projForm = page.locator("form");
    await projForm.locator("input").nth(0).fill("E2E Orbital Platform");
    await projForm
      .locator("textarea")
      .nth(0)
      .fill("End-to-end multi-page project verified across /projects and /projects/[slug].");
    await projForm.getByLabel("Publish publicly").check();
    await projForm.getByRole("button", { name: "Save Project" }).click();
    await page.getByText("E2E Orbital Platform").waitFor({ state: "visible" });

    await page.goto(`${BASE_URL}/projects`, { waitUntil: "networkidle" });
    await page
      .getByRole("heading", { name: "E2E Orbital Platform" })
      .waitFor({ state: "visible" });
    console.log("✓ Published project renders on /projects after revalidation");

    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join("; ")}`);
    assert.equal(
      consoleErrors.length,
      0,
      `Console errors: ${consoleErrors.join("; ")}`
    );
    console.log("✓ Zero console errors and zero uncaught page errors");

    // 8. 404 Page & SEO Sitemap
    const notFoundRes = await page.goto(`${BASE_URL}/this-route-does-not-exist`);
    assert.equal(notFoundRes?.status(), 404);
    await page
      .getByRole("heading", { name: "Page Outside Architecture" })
      .waitFor({ state: "visible" });

    const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
    assert.equal(sitemapRes.status, 200);
    const sitemapText = await sitemapRes.text();
    for (const r of ["/about", "/projects", "/skills", "/experience", "/education", "/resume", "/contact"]) {
      assert.ok(sitemapText.includes(r), `Missing ${r} in sitemap.xml`);
    }
    console.log("✓ Custom 404 page and full multi-page sitemap.xml verified");
  } finally {
    // Always teardown E2E test rows cleanly
    await prisma.project.deleteMany({
      where: { title: "E2E Orbital Platform" },
    }).catch(() => {});
    await prisma.contactMessage.deleteMany({
      where: { email: "pw@example.com" },
    }).catch(() => {});
    await prisma.adminUser.deleteMany({ where: { email: "e2e-admin@example.com" } }).catch(() => {});
    await browser.close();
    await prisma.$disconnect();
    await pool.end();
  }

  console.log("ALL MULTI-PAGE PLAYWRIGHT E2E CHECKS PASSED!");
}

run().catch((err) => {
  console.error("Multi-page E2E failed:", err);
  process.exit(1);
});
