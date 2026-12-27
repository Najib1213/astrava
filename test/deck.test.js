import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

let browser;
before(async () => {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
});
after(async () => browser?.close());

async function open(t, offline = false) {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  page.setDefaultTimeout(4000);
  if (offline) {
    execFileSync(process.execPath, ["scripts/offline.js"]);
    await page.route("**/*", (route) => {
      errors.push(route.request().url());
      return route.abort();
    });
    await page.setContent(await readFile("Astrava.html", "utf8"));
  } else {
    await page.route("**/*", (route) => {
      const file = new URL(route.request().url()).pathname.slice(1);
      if (
        !/^(index.html|demo.js|src\/astrava-deck.js|style.css|images\/(sky|[0-5]).webp)$/.test(
          file,
        )
      )
        return route.abort();
      return route.fulfill({ path: file });
    });
    await page.goto("http://localhost/index.html");
  }
  await page.waitForSelector("h1:visible");
  return page;
}

test("keyboard, wraparound, active thumbnail and live event", async (t) => {
  const page = await open(t);
  const deck = page.locator("astrava-deck");
  await deck.evaluate((d) => {
    window.changes = [];
    d.addEventListener("slidechange", (e) =>
      window.changes.push(e.detail.index),
    );
  });
  await deck.focus();
  for (const key of ["ArrowLeft", "ArrowRight", "End", "Home"])
    await page.keyboard.press(key);
  await page.getByRole("button", { name: "Iska" }).click();
  assert.deepEqual(await page.evaluate(() => window.changes), [4, 0, 4, 0, 3]);
  assert.equal(await page.locator("[aria-current=true]").textContent(), "Iska");
  assert.equal(await page.locator("article:visible").count(), 1);
});

test("child mutations, negative indices and empty state", async (t) => {
  const page = await open(t);
  const actual = await page.evaluate(async () => {
    const d = document.createElement("astrava-deck");
    document.body.append(d);
    d.next();
    d.innerHTML = "<div>A</div><div>B</div>";
    await Promise.resolve();
    d.index = -1;
    const values = [d.index, d.length, d.firstChild.hidden];
    d.lastChild.remove();
    await Promise.resolve();
    values.push(
      d.index,
      d.firstChild.hidden,
      d.shadowRoot.querySelector("nav").hidden,
    );
    d.replaceChildren();
    await Promise.resolve();
    return [...values, d.length];
  });
  assert.deepEqual(actual, [1, 2, true, 0, false, true, 0]);
});

test("swiping and ordinary form input are independent", async (t) => {
  const page = await open(t);
  const area = await page.locator(".planet:visible").boundingBox();
  const x = area.x + area.width / 2,
    y = area.y + area.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 100, y, { steps: 5 });
  await page.mouse.up();
  assert.equal(await page.locator("h1:visible").textContent(), "Solis");
  await page.evaluate(() => {
    document
      .querySelector("article:not([hidden])")
      .append(document.createElement("input"));
  });
  await page.locator("input").press("ArrowRight");
  assert.equal(await page.locator("h1:visible").textContent(), "Solis");
});

test("system map, journal navigation and escape", async (t) => {
  const page = await open(t);
  await page.locator("#map").click();
  await page.locator(".system button").last().click();
  await page.locator("article:visible button").click();
  assert.equal(await page.locator("h2").textContent(), "La seconde aiguille");
  await page.locator("#more").click();
  assert.equal(await page.locator("h1:visible").textContent(), "Néréa");
  await page.locator("#map").click();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("dialog").isVisible(), false);
});

test("offline document loads every planet without a server or external requests", async (t) => {
  const page = await open(t, true);
  assert.equal(
    await page.evaluate(
      () =>
        Array.from(document.images).filter((i) => i.naturalWidth > 0).length,
    ),
    10,
  );
});

test("all five worlds fit phone, tablet and desktop widths", async (t) => {
  const page = await open(t);
  for (const [width, height] of [
    [320, 600],
    [390, 844],
    [768, 1024],
    [900, 720],
    [1024, 768],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    for (let i = 0; i < 5; i++) {
      const ok = await page.evaluate((i) => {
        const deck = document.querySelector("astrava-deck");
        deck.goTo(i);
        const box = deck.children[i]
          .querySelector("dl")
          .getBoundingClientRect();
        return (
          document.documentElement.scrollWidth === innerWidth &&
          box.left >= 0 &&
          box.right <= innerWidth &&
          deck.shadowRoot.querySelector(".rail").scrollWidth <=
            deck.shadowRoot.querySelector(".rail").clientWidth + 1
        );
      }, i);
      assert.ok(ok, "width " + width + " slide " + i);
    }
  }
});
