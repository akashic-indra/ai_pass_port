import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { markState, sectorState } from "../src/corporate/motion.js";
import { MOTIFS } from "../src/corporate/motifs.js";

const cell = (x, k = 0, u = 0) => ({ x, y: 20, a: 1, k, u, seed: 0 });
const atPhase = (phase, c) => markState(phase - 4 + 13.35, c, 10, 100);
test("logo starts in Formation; the 350ms wipe removes the right side first and restarts immediately", () => {
  assert.equal(markState(0, cell(50), 10, 100).p, 4);
  assert.equal(atPhase(12.9, cell(90)).opacity, 1);
  assert.equal(atPhase(13, cell(90)).opacity, 1);
  assert.equal(atPhase(13.175, cell(90)).opacity, 0);
  assert.equal(atPhase(13.175, cell(20)).opacity, 1);
  assert.equal(atPhase(13.34, cell(20)).opacity, 0);
  const rightDelta = cell(30, 0, 0.98);
  assert.ok(atPhase(0.15, rightDelta).opacity > 0);
  assert.equal(atPhase(0.15, cell(10, 0, 0)).opacity, 0);
  assert.equal(atPhase(0.15, cell(45, 1, 0.98)).opacity, 0);
  for (const p of [4, 9, 12.9]) assert.equal(atPhase(p, cell(50)).opacity, 1);
});
test("reduced motion is one stable Formation frame", () => {
  assert.deepEqual(
    markState(0, cell(30), 10, 100, true),
    markState(99, cell(30), 10, 100, true),
  );
});
test("sector progress is geometry based, reverses on return and keeps its canonical middle visible", () => {
  const tops = [1000, 400, -100, -600, -1200];
  const states = tops.map((top) => sectorState(top, 800, 800));
  assert.equal(states[0].visibility, 0);
  assert.equal(states[2].visibility, 1);
  assert.equal(states.at(-1).visibility, 0);
  assert.deepEqual(
    tops.toReversed().map((top) => sectorState(top, 800, 800)),
    states.toReversed(),
  );
});
test("sun geometry has exactly 16 rays", () => {
  const polygon = MOTIFS.sun.shapes.find(([tag]) => tag === "polygon")[1];
  const radii = polygon.points.split(" ").map((point) => {
    const [x, y] = point.split(",").map(Number);
    return Math.hypot(x - 200, y - 160);
  });
  assert.equal(radii.filter((radius) => radius > 90).length, 16);
});
test("corporate copy and navigation are available without JavaScript; archetypes stay out of hero", async () => {
  const html = await readFile(
    new URL("../index.html", import.meta.url),
    "utf8",
  );
  const doc = new JSDOM(html).window.document;
  assert.equal(doc.documentElement.lang, "vi");
  assert.equal(doc.querySelectorAll("h1").length, 1);
  assert.match(doc.querySelector("main").textContent, /Learn, and Love\./);
  assert.equal(doc.querySelectorAll(".sector [data-archetype]").length, 5);
  assert.equal(
    doc.querySelectorAll(".hero [data-archetype], header [data-archetype]")
      .length,
    0,
  );
  for (const anchor of doc.querySelectorAll('a[href^="#"]'))
    assert.ok(doc.querySelector(anchor.getAttribute("href")));
  assert.ok(doc.querySelector('a[href="/aipassport/"]'));
  assert.equal(
    doc.querySelector('link[rel="manifest"]').getAttribute("href"),
    "/corporate.webmanifest",
  );
  for (const schema of JSON.parse(
    doc.querySelector('[type="application/ld+json"]').textContent,
  )["@graph"]) {
    if (schema["@type"] === "Organization") {
      assert.equal(schema.name, "AIPS · Akashic Indra");
      assert.equal(schema.legalName, undefined);
      assert.deepEqual(schema.alternateName, ["Akashic Indra", "AIPS"]);
    }
    assert.equal(schema.address, undefined);
  }
});

test("every locale has a complete translation tree and static, reciprocal SEO links", async () => {
  const { languages, locales } = await import("../src/corporate/content.js");
  const shape = (value) => Array.isArray(value) ? value.map(shape) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key,child])=>[key,shape(child)])) : typeof value;
  for (const language of languages) {
    assert.deepEqual(shape(locales[language.code]),shape(locales.vi));
    const html=await readFile(new URL(`..${language.path}index.html`,import.meta.url),"utf8");
    const doc=new JSDOM(html).window.document;
    assert.equal(doc.documentElement.lang,language.tag);
    assert.equal(doc.querySelector('link[rel="canonical"]').href,`https://aipass.io.vn${language.path}`);
    for(const alternate of languages) assert.ok(doc.querySelector(`link[hreflang="${alternate.tag}"][href="https://aipass.io.vn${alternate.path}"]`));
    for(const link of doc.querySelectorAll('a[href^="#"]')) assert.ok(doc.getElementById(link.hash.slice(1)),link.hash);
    assert.equal(doc.querySelectorAll(".brand-card").length,4);
    const profile = doc.querySelector("#company-information");
    assert.ok(profile);
    assert.equal(profile.querySelectorAll("dt").length,5);
    assert.deepEqual([...profile.querySelectorAll("dd")].map((node)=>node.textContent.replace(/ ↗$/, "")),[
      "Công ty TNHH MTV AIpass",
      "Akashic Indra People and Systems Solutions Company Limited",
      "AIPASS CO., LTD.",
      "AIPS · Akashic Indra",
      "aipass.io.vn",
    ]);
    assert.match(profile.textContent, /dự kiến|proposed|拟定/i);
    assert.equal(profile.closest("footer"), doc.querySelector("footer"));
    const preview = doc.querySelector("#aipassport-demo");
    assert.equal(preview.previousElementSibling, doc.querySelector(".hero"));
    assert.ok(preview.querySelector('a[href="/aipassport/"]'));
    assert.doesNotMatch(doc.querySelector("#contact").textContent, /aipass\.example/);
  }
});

test("website and pilot legal links reach the intended localized sections", async () => {
  const { languages } = await import("../src/corporate/content.js");
  const documentAt = async (path) =>
    new JSDOM(await readFile(new URL(`..${path}index.html`, import.meta.url), "utf8")).window.document;
  for (const language of languages) {
    const path = `${language.path}legal/`;
    const home = await documentAt(language.path);
    const legal = await documentAt(path);
    assert.equal(legal.documentElement.lang, language.tag);
    assert.match(legal.querySelector('meta[name="robots"]').content, /noindex/);
    const links = [...home.querySelectorAll(".footer-legal a")].map((link) => link.getAttribute("href"));
    assert.deepEqual(links, [path, `${path}#privacy`, `${path}#terms`]);
    for (const link of legal.querySelectorAll('a[href^="#"]')) {
      assert.ok(legal.getElementById(link.hash.slice(1)), link.hash);
    }
    for (const section of ["commerce", "trust", "company"]) {
      assert.ok(legal.querySelector(`#${section} .legal-pending`));
      assert.ok(legal.querySelector(`#${section} li`));
    }
  }
  const pilot = await documentAt("/aipassport/");
  assert.equal(pilot.querySelector(".pilot-data-note a").getAttribute("href"), "/legal/#privacy");
});
