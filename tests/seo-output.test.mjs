import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const client = path.join(root, "dist", "client");
const services = await readFile(path.join(client, "index.html"), "utf8");

test("the single homepage includes metadata for the person and all five project cards", () => {
  assert.match(services, /<html lang="pt-BR">/);
  assert.match(services, /<title>Consultoria em tecnologia, produto e IA \| Geovane Souza<\/title>/);
  assert.match(services, /<meta name="description" content="[^"]+"/);
  assert.match(services, /Geovane Vieira de Souza/);
  assert.match(services, /Product Manager e Engenheiro de Software com foco em IA/);
  const section = services.match(/<section [^>]*id="projetos"[^>]*>([\s\S]*?)<\/section>/)[1];
  assert.deepEqual([...section.matchAll(/<h3>([^<]+)<\/h3>/g)].map(match => match[1]),
    ["EduServen", "Cuida e Amor", "LeadFinder", "Atlas AI", "Dot10"]);
  for (const [, card] of section.matchAll(/<article\b[^>]*>(.*?)<\/article>/gs)) {
    assert.match(card, /<div class="svc-label">[^<]+<\/div>\s*<h3>[^<]+<\/h3>\s*<strong>[^<]+<\/strong>\s*<p>/);
  }
  assert.match(section, /MCPs e APIs do ecossistema EA/);
  assert.match(section, /Experiência e plataforma digital/);
  assert.doesNotMatch(section, /href="(?:undefined|#|)"/);
});

test("the final contact section links directly to WhatsApp, email and LinkedIn", () => {
  const contact = services.match(/<section [^>]*id="contato"[^>]*>([\s\S]*?)<\/section>/)[1];
  const links = [...contact.matchAll(/<a class="button [^"]+" href="([^"]+)"/g)].map(m => m[1]);
  assert.equal(links.length, 3);
  assert.ok(links[0].startsWith("https://wa.me/5571988895138"));
  assert.ok(links[1].startsWith("mailto:ola@geovanesouza.com"));
  assert.equal(links[2], "https://www.linkedin.com/in/ola-geovanesouza/");
});

test("the homepage presents services, contact options and the offer catalogue", async () => {
  const canonical = "https://geovanesouza.com/";
  assert.match(services, /<h1 id="services-title">/);
  assert.match(services, /Qual problema /);
  assert.doesNotMatch(services, /id="hero-title"/);
  assert.ok(services.includes(`<link rel="canonical" href="${canonical}"`));
  assert.ok(services.includes(`<meta property="og:url" content="${canonical}"`));
  assert.match(services, /<div id="root">[\s\S]*<h1\b/);
  assert.equal(services.match(/<h1\b/g)?.length, 1);
  for (const id of ["desafios", "projetos", "como-funciona", "contato"]) {
    assert.ok(services.includes(`id="${id}"`), `Missing services section: ${id}`);
  }
  assert.match(services, /href="(?:https:\/\/wa\.me\/5571988895138|mailto:ola@geovanesouza\.com)/);
  const questions = [...services.matchAll(/<details name="desafios"[^>]*>([\s\S]*?)<\/details>/g)];
  assert.equal(questions.length, 5);
  const topics = questions.map(([, question]) => {
    const link = question.match(/href="(https:\/\/wa\.me\/5571988895138\?text=[^"]+)"/)?.[1];
    assert.ok(link, "Every challenge should open a contextual WhatsApp conversation");
    return new URL(link).searchParams.get("text");
  });
  assert.equal(new Set(topics).size, topics.length);
  for (const [, id] of services.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(services.includes(`id="${id}"`), `Broken anchor on services page: #${id}`);
  }
  assert.doesNotMatch(services, /(?:src|href)="\/src\//);
  assert.match(services, /<script type="module"[^>]*src="\/assets\//);
  for (const match of services.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
    await access(path.join(client, match[1]));
  }

  const script = services.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, "Missing services JSON-LD");
  const graph = JSON.parse(script)["@graph"];
  const page = graph.find(item => item["@type"] === "CollectionPage");
  assert.equal(graph.find(item => item["@type"] === "WebSite").url, canonical);
  assert.equal(graph.find(item => item["@type"] === "Person")["@id"], page.about["@id"]);
  assert.equal(page.url, canonical);
  assert.equal(page.mainEntity["@type"], "OfferCatalog");
  assert.equal(page.mainEntity.itemListElement.length, 4);
  for (const { itemOffered } of page.mainEntity.itemListElement) {
    assert.equal(itemOffered["@type"], "Service");
    assert.equal(itemOffered.provider["@id"], "https://geovanesouza.com/#person");
  }
});

test("the carousel keeps 13 distinct recommendations and all three long testimonials", () => {
  const slides = [...services.matchAll(/<figure [^>]*class="svc-review"[^>]*>(.*?)<\/figure>/gs)];
  assert.equal(slides.length, 13);
  assert.equal(slides.filter(([slide]) => slide.includes('aria-hidden="false"')).length, 1);
  assert.equal(new Set(slides.map(([, slide]) => slide.match(/<strong>(.*?)<\/strong>/)[1])).size, 13);
  assert.equal(slides.filter(([, slide]) => slide.includes("Ler depoimento completo")).length, 3);
  for (const [, slide] of slides) {
    assert.match(slide, /<blockquote>.+<\/blockquote>/);
    assert.match(slide, /<img [^>]*src="\/assets\/[^"]+"/);
  }
});

test("the retired routes have no files or links in shipped content", async () => {
  for (const route of ["servicos", "portfolio"]) {
    await assert.rejects(access(path.join(client, route)), { code: "ENOENT" });
  }
  const files = ["index.html", "404.html", "privacidade/index.html", "index.md", "llms.txt",
    "webmcp.js", "mcp.php", "sitemap.xml", "projetos/index.html", "contato/index.html", "sobre/index.html"];
  for (const file of files) {
    const text = await readFile(path.join(client, file), "utf8");
    assert.doesNotMatch(text, /\/(?:portfolio|servicos)(?=[\/#?"'\s<])/, file);
  }
  for (const [, href] of services.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    assert.ok(href.startsWith("#") || href === "/privacidade/" || /^(https:|mailto:)/.test(href), href);
  }
  assert.match(services, /src="\/webmcp.js"/);
  assert.equal(services.match(/rel="canonical"/g)?.length, 1);
});

test("robots, sitemap, share image and referenced assets ship with the built site", async () => {
  const robots = await readFile(path.join(client, "robots.txt"), "utf8");
  const sitemap = await readFile(path.join(client, "sitemap.xml"), "utf8");
  assert.match(robots, /Sitemap: https:\/\/geovanesouza\.com\/sitemap\.xml/);
  assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]), [
    "https://geovanesouza.com/",
    "https://geovanesouza.com/privacidade/",
  ]);
  assert.match(robots, /Content-Signal: search=yes, ai-train=no/);
  assert.match(services, /https:\/\/github\.com\/ola-geovanesouza/);
  assert.match(services, /https:\/\/geovanesouza\.com\/og-geovane-souza-2026\.png/);
  await access(path.join(client, "og-geovane-souza-2026.png"));
});
