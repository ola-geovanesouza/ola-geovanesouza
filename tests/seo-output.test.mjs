import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const client = path.join(root, "dist", "client");
const services = await readFile(path.join(client, "index.html"), "utf8");
const portfolio = await readFile(path.join(client, "portfolio/index.html"), "utf8");

test("the portfolio contains crawlable content and canonical metadata", async () => {
  assert.match(portfolio, /<html lang="pt-BR">/);
  assert.match(portfolio, /<title>Geovane Souza \| Produto, IA e Negócios<\/title>/);
  assert.match(portfolio, /<link rel="canonical" href="https:\/\/geovanesouza\.com\/portfolio\/"/);
  assert.match(portfolio, /<meta name="description" content="[^"]+"/);
  assert.match(portfolio, /<div id="root">[\s\S]*<h1 id="hero-title"/);
  for (const phrase of ["Geovane Vieira de Souza", "Cuida e Amor", "EduServen", "Dot10", "BR512025000624-1", "ola@geovanesouza.com"]) {
    assert.ok(portfolio.includes(phrase), `Missing crawlable phrase: ${phrase}`);
  }
  assert.doesNotMatch(portfolio, /registro de patente/i);
  assert.doesNotMatch(portfolio, /\/src\/assets\//);
});

test("structured data describes the visible person and canonical page", () => {
  const script = portfolio.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, "Missing JSON-LD");
  const entities = JSON.parse(script)["@graph"];
  const person = entities.find((item) => item["@type"] === "Person");
  const page = entities.find((item) => item["@type"] === "WebPage");
  assert.equal(person.name, "Geovane Vieira de Souza");
  assert.equal(person.jobTitle, "Product Manager e Engenheiro de Software com foco em IA");
  assert.equal(page.url, "https://geovanesouza.com/portfolio/");
  assert.equal(page.mainEntity["@id"], person["@id"]);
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

test("the services carousel includes each original recommendation and its complete text", async () => {
  const originals = [...portfolio.matchAll(/<article class="recommendation-card"[^>]*>(.*?)<\/article>/gs)];
  const slides = [...services.matchAll(/<figure [^>]*class="svc-review"[^>]*>(.*?)<\/figure>/gs)];
  assert.ok(originals.length >= 13);
  assert.equal(slides.length, originals.length);
  assert.equal(slides.filter(([slide]) => slide.includes('aria-hidden="false"')).length, 1);
  for (const [i, [, original]] of originals.entries()) {
    const slide = slides[i][1];
    for (const [, value] of original.matchAll(/<(?:p|strong|span)>([^<]+)<\//g)) {
      assert.ok(slide.includes(value), `Missing recommendation content at position ${i + 1}`);
    }
    assert.ok(slide.includes(original.match(/<img [^>]*src="([^"]+)"/)[1]));
  }
});

test("the old services route redirects and both new pages link to valid destinations", async () => {
  const rules = await readFile(path.join(client, ".htaccess"), "utf8");
  assert.ok(rules.includes(String.raw`RewriteRule ^servicos(?:/index\.html|/)?$ / [R=301,L]`));
  const fallback = await readFile(path.join(client, "servicos/index.html"), "utf8");
  assert.ok(fallback.includes('location.replace("/" + location.search + location.hash)'));
  assert.ok(services.includes('href="/portfolio/"'));
  assert.ok(portfolio.includes('href="/">Serviços</a>'));
  for (const match of services.matchAll(/href="\/portfolio\/#([^"]+)"/g)) {
    assert.ok(portfolio.includes(`id="${match[1]}"`), `Broken portfolio link: ${match[1]}`);
  }
  for (const doc of [portfolio, services]) {
    assert.doesNotMatch(doc, /href="\/servicos\//);
    assert.match(doc, /src="\/webmcp.js"/);
    assert.equal(doc.match(/rel="canonical"/g)?.length, 1);
  }
});

test("robots, sitemap, share image and referenced assets ship with the built site", async () => {
  const robots = await readFile(path.join(client, "robots.txt"), "utf8");
  const sitemap = await readFile(path.join(client, "sitemap.xml"), "utf8");
  assert.match(robots, /Sitemap: https:\/\/geovanesouza\.com\/sitemap\.xml/);
  assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]), [
    "https://geovanesouza.com/",
    "https://geovanesouza.com/sobre/",
    "https://geovanesouza.com/contato/",
    "https://geovanesouza.com/projetos/",
    "https://geovanesouza.com/portfolio/",
    "https://geovanesouza.com/privacidade/",
  ]);
  assert.match(robots, /Content-Signal: search=yes, ai-train=no/);
  assert.match(portfolio, /ProfilePage/);
  assert.match(portfolio, /https:\/\/github\.com\/ola-geovanesouza/);
  assert.match(portfolio, /https:\/\/geovanesouza\.com\/og-geovane-souza-2026\.png/);
  await access(path.join(client, "og-geovane-souza-2026.png"));
  for (const match of portfolio.matchAll(/(?:src|href)="(\/assets\/[^\"]+)"/g)) {
    await access(path.join(client, match[1]));
  }
});
