// Builds the static site into dist/ from content.mjs. Run: node build.mjs (no dependencies).
import { writeFileSync, mkdirSync, rmSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { SITE, ROUTES, CATEGORIES, PROJECTS, AWARDS, MENTIONS, T } from './content.mjs';

const OUT = 'dist';
const BUILT = new Date().toISOString().slice(0, 10);
const MOCKUP = PROJECTS.some((p) => p.placeholder);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (path) => SITE.domain + path;
const rel = (from, to) => {
  const depth = from.split('/').filter(Boolean).length;
  return (depth ? '../'.repeat(depth) : './') + to.replace(/^\//, '');
};
// site.css and site.js carry a short fingerprint of their content (?v=…), so browsers fetch the new file after every update
const VERSION = Object.fromEntries(['site.css', 'site.js'].map((f) => [f, createHash('sha1').update(readFileSync(join(OUT, 'assets', f))).digest('hex').slice(0, 8)]));
const asset = (from, file) => rel(from, '/assets/' + file) + (VERSION[file] ? `?v=${VERSION[file]}` : '');
const img = (from, name, sm) => asset(from, `projects/${name}${sm ? '-sm' : ''}.jpg`);
const projectPath = (p, lang) => ROUTES.portfolio[lang] + p.slug + '/';
const catLabel = (id) => CATEGORIES.find((c) => c.id === id).label;
// what each category is, in words people search for
const KIND = {
  health: { en: 'clinic interior design', ro: 'design interior clinică' },
  interior: { en: 'residential interior design', ro: 'design interior rezidențial' },
  architecture: { en: 'architecture', ro: 'arhitectură' },
};
const projectAlt = (p, lang) => {
  const place = p.place && (p.place[lang] || p.place);
  return `${p.title[lang]}, ${KIND[p.category][lang]}${place ? (lang === 'ro' ? ' în ' : ' in ') + place : ''}`;
};

const MARK = `M375 97H238a139 139 0 0 0 0 278h137zM417 97h141a139 139 0 0 1 0 278H417zM112 417h137a139 139 0 0 1 0 278H112zM417 417h141a139 139 0 0 1 0 278H417z`;
// the mark as four separate blocks, so they can move apart and together
const ICON = `<svg class="icon-mark" viewBox="60 55 680 680" aria-hidden="true" focusable="false">${MARK.split('z').filter(Boolean).map((d, i) => `<path class="b${i}" d="${d}z"/>`).join('')}</svg>`;
const ARROW = `<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// ---------- structured data ----------
const ID = { studio: SITE.domain + '/#studio', person: SITE.domain + '/#stefan', site: SITE.domain + '/#website' };
function graphBase(t) {
  const awards = AWARDS.map((a) => `${a.title[t.lang]}, ${a.result[t.lang]} (${a.project[t.lang]})`);
  const knows = t.lang === 'ro'
    ? ['design interior', 'design interior rezidențial', 'design interior case și apartamente premium', 'design interior clinici medicale', 'design interior clinici dentare', 'design interior clinici de înfrumusețare', 'arhitectură', 'supervizare execuție', 'amenajări la cheie']
    : ['interior design', 'residential interior design', 'premium home and apartment interiors', 'medical clinic interior design', 'dental clinic interior design', 'beauty and aesthetic clinic interior design', 'architecture', 'site supervision', 'turnkey interiors'];
  const press = MENTIONS.map((m) => ({ '@type': 'Article', headline: m.title.ro, url: m.url, publisher: { '@type': 'Organization', name: m.outlet }, about: { '@id': ID.studio } }));
  return [
    {
      '@type': ['ProfessionalService', 'Organization'], '@id': ID.studio,
      name: SITE.brand, alternateName: SITE.alternateNames, url: SITE.domain + '/', email: SITE.email,
      logo: abs('/assets/logo-black.png'), image: abs('/assets/stefan-portrait.jpg'), description: t.about.bio[0],
      founder: { '@id': ID.person }, foundingLocation: { '@type': 'Place', name: 'Iași, Romania' },
      address: [
        { '@type': 'PostalAddress', addressLocality: 'Iași', addressCountry: 'RO' },
        { '@type': 'PostalAddress', addressLocality: 'București', addressCountry: 'RO' },
      ],
      areaServed: [{ '@type': 'Country', name: 'Romania' }, { '@type': 'Place', name: t.lang === 'ro' ? 'Internațional, la distanță' : 'International, remote' }],
      knowsAbout: knows, award: awards, sameAs: SITE.profiles, subjectOf: press,
      contactPoint: { '@type': 'ContactPoint', contactType: t.lang === 'ro' ? 'proiecte noi' : 'new projects', email: SITE.email, availableLanguage: ['Romanian', 'English'], url: abs(ROUTES.contact[t.lang]) },
      hasOfferCatalog: { '@type': 'OfferCatalog', name: t.lang === 'ro' ? 'Servicii' : 'Services', itemListElement: t.about.services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s } })) },
    },
    {
      '@type': 'Person', '@id': ID.person, name: SITE.name, alternateName: 'Stefan Bugalete',
      jobTitle: t.lang === 'ro' ? 'Arhitect și designer de interior' : 'Architect and interior designer',
      description: t.about.bio.join(' '), knowsAbout: knows,
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Facultatea de Arhitectură „G. M. Cantacuzino” Iași' },
      image: abs('/assets/stefan-portrait.jpg'), worksFor: { '@id': ID.studio }, award: awards, sameAs: SITE.profiles, url: abs(ROUTES.about[t.lang]),
    },
    { '@type': 'WebSite', '@id': ID.site, url: SITE.domain + '/', name: SITE.brand, alternateName: SITE.name, inLanguage: ['en', 'ro'], publisher: { '@id': ID.studio } },
  ];
}
function ld(t, page, extra = []) {
  const url = abs(page.path);
  const g = [...graphBase(t), { '@type': page.type || 'WebPage', '@id': url + '#page', url, name: page.title, description: page.description, inLanguage: t.lang, isPartOf: { '@id': ID.site }, about: { '@id': ID.studio }, dateModified: BUILT }, ...extra];
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c')}</script>`;
}

// ---------- shell ----------
function head(t, page) {
  return `<!doctype html>
<html lang="${t.lang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
${MOCKUP ? '<meta name="robots" content="noindex"><!-- mockup photos: remove placeholder:true in content.mjs when real projects are in -->\n' : ''}<link rel="canonical" href="${abs(page.path)}">
<link rel="alternate" hreflang="ro" href="${abs(page.alt.ro)}">
<link rel="alternate" hreflang="en" href="${abs(page.alt.en)}">
<link rel="alternate" hreflang="x-default" href="${abs(page.alt.en)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE.brand)}">
<meta property="og:locale" content="${t.locale}">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${abs(page.path)}">
<meta property="og:image" content="${abs(page.ogImage || '/assets/stefan-portrait.jpg')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#eeeae3">
<link rel="icon" href="${asset(page.path, 'favicon.svg')}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300..700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${asset(page.path, 'site.css')}">
<script>document.documentElement.classList.replace('no-js','js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('enter');setTimeout(function(){document.documentElement.classList.add('entered')},1600);setTimeout(function(){document.documentElement.classList.add('settled')},3200)}</script>
${page.ld}
</head>`;
}

function header(t, page) {
  const here = page.path;
  const link = (k) => `<a href="${rel(here, ROUTES[k][t.lang])}"${page.nav === k ? ' aria-current="page"' : ''}>${t.nav[k]}</a>`;
  const langs = `<span class="langs"><a href="${rel(here, page.alt.ro)}" hreflang="ro" lang="ro"${t.lang === 'ro' ? ' aria-current="true"' : ''}>RO</a><a href="${rel(here, page.alt.en)}" hreflang="en" lang="en"${t.lang === 'en' ? ' aria-current="true"' : ''}>EN</a></span>`;
  return `<a class="skip" href="#main">${t.skip}</a>
<header class="bar">
  <a class="brand" href="${rel(here, ROUTES.home[t.lang])}" aria-label="${esc(SITE.name)}, ${esc(t.tagline)}">${ICON}</a>
  <nav class="topnav" aria-label="${t.lang === 'ro' ? 'Principal' : 'Main'}">
    ${['portfolio', 'about', 'contact'].map((k) => `<a href="${rel(here, ROUTES[k][t.lang])}"${page.nav === k ? ' aria-current="page"' : ''}>${t.nav[k].toLowerCase()}</a>`).join('')}
    <span class="topnav__sep" aria-hidden="true"></span>
    <a href="${rel(here, page.alt[t.other])}" hreflang="${t.other}" lang="${t.other}" aria-label="${t.switchName}">${t.switchLabel.toLowerCase()}</a>
  </nav>
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav" data-open="${t.menu.toLowerCase()}" data-close="${t.close.toLowerCase()}">${t.menu.toLowerCase()}</button>
  <div class="overlay" id="nav">
    <nav class="overlay__nav" aria-label="${t.lang === 'ro' ? 'Principal' : 'Main'}">
      <a href="${rel(here, ROUTES.home[t.lang])}"${page.nav === 'home' ? ' aria-current="page"' : ''}>${t.lang === 'ro' ? 'acasă' : 'home'}</a>
      ${['portfolio', 'about', 'contact'].map((k) => `<a href="${rel(here, ROUTES[k][t.lang])}"${page.nav === k ? ' aria-current="page"' : ''}>${t.nav[k].toLowerCase()}</a>`).join('\n      ')}
    </nav>
    <div class="overlay__foot">
      <p><a class="ln" href="mailto:${SITE.email}">${SITE.email}</a></p>
      <p><a class="ln" href="${SITE.instagram}" rel="me noopener" target="_blank">Instagram</a></p>
      ${langs}
    </div>
  </div>
</header>`;
}

function footer(t, page) {
  const here = page.path;
  return `<footer class="foot">
  <div class="foot__top">
    <nav class="foot__nav" aria-label="${t.lang === 'ro' ? 'Subsol' : 'Footer'}">
      ${['portfolio', 'about', 'contact'].map((k) => `<a href="${rel(here, ROUTES[k][t.lang])}"${page.nav === k ? ' aria-current="page"' : ''}>${t.nav[k].toLowerCase()}</a>`).join('\n      ')}
    </nav>
    <p class="foot__links"><a class="ln" href="mailto:${SITE.email}">${SITE.email}</a><a class="ln" href="${SITE.instagram}" rel="me noopener" target="_blank">Instagram</a><span class="langs"><a href="${rel(here, page.alt.ro)}" hreflang="ro" lang="ro"${t.lang === 'ro' ? ' aria-current="true"' : ''}>RO</a><a href="${rel(here, page.alt.en)}" hreflang="en" lang="en"${t.lang === 'en' ? ' aria-current="true"' : ''}>EN</a></span></p>
  </div>
  <div class="foot__legal">
    <a class="foot__mark" href="${rel(here, ROUTES.home[t.lang])}" aria-label="${esc(SITE.name)}">${ICON}<span>© ${new Date().getFullYear()} ${esc(SITE.brand)}</span></a>
    <span class="foot__cats">${CATEGORIES.map((c) => c.label).join(' · ')}</span>
  </div>
</footer>
<script src="${asset(page.path, 'site.js')}" defer></script>
</body>
</html>`;
}

// An award or press logo: the file in dist/assets/logos/<key>.svg|.png, or the name set as a wordmark until the file exists.
const logoMark = (here, key, name, mark = name) => {
  const file = ['svg', 'png', 'jpg'].map((x) => `${key}.${x}`).find((f) => existsSync(join(OUT, 'assets', 'logos', f)));
  return `<span class="logo-mark">${file ? `<img src="${asset(here, 'logos/' + file)}" alt="${esc(name)}" loading="lazy" decoding="async">` : `<span class="logo-mark__word">${esc(mark)}</span>`}</span>`;
};
const btn = (href, label, cls = '') => `<a class="btn ${cls}" href="${href}"><span>${esc(label)}</span>${ARROW}</a>`;
const awardsList = (t) => `<ul class="awards">${AWARDS.map((a) => `
  <li class="award"><span class="award__year">${a.year}</span><span class="award__title">${esc(a.title[t.lang])}</span><span class="award__meta">${esc(a.result[t.lang])}</span><span class="award__project">${esc(a.project[t.lang])}</span></li>`).join('')}
</ul>`;

// The project card used on the home page and in the portfolio.
function card(t, here, p, i, size = '') {
  return `<li class="card ${size}" data-cat="${p.category}">
  <a class="card__link" href="${rel(here, projectPath(p, t.lang))}">
    <span class="card__media"><img src="${img(here, p.images[0], true)}" srcset="${img(here, p.images[0], true)} 900w, ${img(here, p.images[0])} 1800w" sizes="(max-width: 760px) 100vw, 50vw" alt="${esc(projectAlt(p, t.lang))}" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async"></span>
    <span class="card__meta"><span class="card__title">${esc(p.title[t.lang])}</span><span class="card__cat">${catLabel(p.category)}</span></span>
  </a>
</li>`;
}

// ---------- pages ----------
function home(t) {
  // the home page: every portfolio photograph drifting past the name, without end
  return infinite(t, 'colaj', true);
}

function portfolio(t) {
  const P = t.portfolio, here = ROUTES.portfolio[t.lang];
  const page = { path: here, alt: ROUTES.portfolio, title: P.title, description: P.description, nav: 'portfolio', type: 'CollectionPage' };
  page.ld = ld(t, page, [{ '@type': 'ItemList', itemListElement: PROJECTS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(projectPath(p, t.lang)), name: p.title[t.lang] })) }]);
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c.id, PROJECTS.filter((p) => p.category === c.id).length]));
  const meta = (p) => [catLabel(p.category), p.year, p.area].filter(Boolean).join(' · ');
  const cards = PROJECTS.map((p, i) => `<li class="hw-card${i % 4 === 0 || i % 4 === 3 ? ' hw-card--tall' : ''}" data-cat="${p.category}">
        <a href="${rel(here, projectPath(p, t.lang))}">
          <span class="hw-card__media"><img src="${img(here, p.images[0], true)}" srcset="${img(here, p.images[0], true)} 900w, ${img(here, p.images[0])} 1800w" sizes="(max-width: 760px) 100vw, 50vw" alt="${esc(projectAlt(p, t.lang))}" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async"></span>
          <span class="hw-card__meta"><span class="hw-card__title">${esc(p.title[t.lang])}</span><span class="hw-card__info">${esc(meta(p))}</span></span>
        </a>
      </li>`).join('\n      ');
  return `${head(t, page)}
<body class="page-portfolio">
${header(t, page)}
<main id="main">
  <section class="pf-head" aria-labelledby="pf-h">
    <h1 id="pf-h" class="pf-head__h1" data-enter>${esc(P.h1.toLowerCase())}</h1>
    <div class="pf-head__row" data-enter>
      <p class="pf-head__lead">${esc(P.lead)}</p>
      <div class="filters" role="group" aria-label="${esc(P.filterLabel)}" data-count-one="${esc(P.count(1))}" data-count-many="${esc(P.count(2)).replace('2', '{n}')}">
        <button type="button" class="chip" aria-pressed="true" data-filter="all">${t.all}<sup>${PROJECTS.length}</sup></button>
        ${CATEGORIES.map((c) => `<button type="button" class="chip" aria-pressed="false" data-filter="${c.id}">${c.label}<sup>${counts[c.id]}</sup></button>`).join('\n        ')}
      </div>
    </div>
    <p class="sr-only" role="status" aria-live="polite" data-filter-status></p>
  </section>
  <section class="hw-projects hw-projects--pf" aria-label="${esc(P.h1)}">
    <ul class="hw-grid pf-grid">
      ${cards}
    </ul>
  </section>
</main>
${footer(t, page)}`;
}

function project(t, p, i) {
  const here = projectPath(p, t.lang);
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const name = p.title[t.lang];
  const place = p.place && (p.place[t.lang] || p.place);
  const kind = KIND[p.category][t.lang];
  const what = `${kind}${place ? (t.lang === 'ro' ? ' în ' : ' in ') + place : ''}`;
  const title = `${name}: ${what} | ${SITE.name}`;
  const description = p.summary[t.lang] || (t.lang === 'ro' ? `${name}: proiect ${catLabel(p.category)} semnat de ${SITE.name}.` : `${name}: ${catLabel(p.category).toLowerCase()} project by ${SITE.name}.`);
  const page = { path: here, alt: { ro: projectPath(p, 'ro'), en: projectPath(p, 'en') }, title, description, nav: 'portfolio', ogImage: `/assets/projects/${p.images[0]}.jpg` };
  page.ld = ld(t, page, [{ '@type': 'CreativeWork', '@id': abs(here) + '#project', name, headline: `${name}: ${what}`, description, genre: catLabel(p.category), keywords: [kind, catLabel(p.category), place].filter(Boolean).join(', '),
    ...(p.year ? { dateCreated: p.year } : {}), ...(place ? { locationCreated: { '@type': 'Place', name: place } } : {}), ...(p.area ? { size: p.area } : {}),
    creator: { '@id': ID.person }, publisher: { '@id': ID.studio }, inLanguage: t.lang, image: p.images.map((n) => abs(`/assets/projects/${n}.jpg`)), url: abs(here) }]);
  const L = t.lang === 'ro'
    ? { cat: 'Categorie', year: 'An', area: 'Suprafață', place: 'Locație', next: 'Proiectul următor', index: 'Lucrări' }
    : { cat: 'Category', year: 'Year', area: 'Area', place: 'Location', next: 'Next project', index: 'Work' };
  const facts = [[L.cat, catLabel(p.category)], [L.year, p.year], [L.area, p.area], [L.place, p.place && (p.place[t.lang] || p.place)]].filter(([, v]) => v);
  const pad = (n) => String(n).padStart(2, '0');
  const total = p.images.length;
  // the pictures, in a rhythm: one wide, a pair, one wide, a pair…
  const rows = [];
  for (let k = 0; k < total;) {
    if (rows.length % 2 === 0) { rows.push([k]); k += 1; } else { rows.push([k, k + 1].filter((x) => x < total)); k += 2; }
  }
  const pic = (k, sizes) => `<figure class="pj2-pic"><img src="${img(here, p.images[k], true)}" srcset="${img(here, p.images[k], true)} 900w, ${img(here, p.images[k])} 1800w" sizes="${sizes}" alt="${esc(`${name}, ${what}, ${SITE.brand} (${k + 1}/${total})`)}" ${k === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"><figcaption>${pad(k + 1)} / ${pad(total)}</figcaption></figure>`;
  const gallery = rows.map((r) => `<div class="pj2-row${r.length > 1 ? ' pj2-row--pair' : ''}">${r.map((k) => pic(k, r.length > 1 ? '(max-width: 860px) 100vw, 33vw' : '(max-width: 860px) 100vw, 66vw')).join('')}</div>`).join('\n      ');
  return `${head(t, page)}
<body class="page-project">
${header(t, page)}
<main id="main">
  <article class="pj2" aria-labelledby="pj-h">
    <aside class="pj2-info">
      <div class="pj2-info__in">
        <p class="pj2-top" data-enter><a class="pj2-back" href="${rel(here, ROUTES.portfolio[t.lang])}">← ${esc(L.index)}</a><span>${pad(i + 1)} / ${pad(PROJECTS.length)}</span></p>
        <h1 id="pj-h" class="pj2-title" data-enter>${esc(name)}</h1>
        <dl class="pj2-facts" data-enter>
          ${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n          ')}
        </dl>
        <p class="pj2-text" data-enter>${esc(p.summary[t.lang] || t.descriptionSoon)}</p>
      </div>
    </aside>
    <div class="pj2-gallery">
      ${gallery}
    </div>
  </article>

  <a class="pj2-next" href="${rel(here, projectPath(next, t.lang))}">
    <span class="label">${esc(L.next)}</span>
    <span class="pj2-next__row"><span class="pj2-next__title">${esc(next.title[t.lang])}</span><span class="pj2-next__thumb"><img src="${img(here, next.images[0], true)}" alt="" loading="lazy" decoding="async"></span>${ARROW}</span>
    <span class="pj2-next__cat">${catLabel(next.category)}</span>
  </a>
</main>
${footer(t, page)}`;
}

// The Info page: the portrait holds still on the left, the facts scroll past on the right.
// Awards and press are listed row by row, each with its logo.
function about(t) {
  const a = t.about, here = ROUTES.about[t.lang];
  const page = { path: here, alt: ROUTES.about, title: a.title, description: a.description, nav: 'about', type: 'AboutPage' };
  page.ld = ld(t, page);
  const row = (year, logo, title, meta, url) => `<li class="ab2-row ab2-row--logo">
          <span class="ab2-row__year">${esc(year)}</span>
          ${logo}
          <span class="ab2-row__title">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(title)}</a>` : esc(title)}</span>
          <span class="ab2-row__meta">${esc(meta)}</span>
        </li>`;
  const L = t.lang === 'ro'
    ? { services: 'Servicii', awards: 'Premii', faq: 'Întrebări', press: 'Apariții', offices: 'Iași · București · la distanță', cta: 'Pornește un proiect' }
    : { services: 'Services', awards: 'Awards', faq: 'Questions', press: 'Press', offices: 'Iași · Bucharest · remote', cta: 'Start a project' };
  const pad = (n) => String(n).padStart(2, '0');
  const sec = (n, id, title, body) => `<section class="ab3-sec" aria-labelledby="${id}">
      <h2 id="${id}" class="ab3-sec__h"><span class="ab3-sec__n">${pad(n)}</span>${esc(title)}</h2>
      ${body}
    </section>`;
  return `${head(t, page)}
<body class="page-about page-about-v2">
${header(t, page)}
<main id="main" class="ab3">
  <figure class="ab3-portrait">
    <img src="${asset(here, 'stefan-portrait.jpg')}" width="1066" height="1600" alt="${esc(a.portraitAlt)}" fetchpriority="high">
    <figcaption><span>${esc(SITE.name)}</span><span>${esc(a.role)}</span></figcaption>
  </figure>
  <div class="ab3-body">
    <header class="ab3-head">
      <h1 class="pf-head__h1 ab3-title" data-enter>${esc(t.nav.about.toLowerCase())}</h1>
      <p class="ab3-h1" data-enter>${esc(a.bio[0])}</p>
      <div class="ab3-bio" data-enter>${a.bio.slice(1).map((x) => `<p>${esc(x)}</p>`).join('')}</div>
    </header>
    ${sec(1, 'aw-h', L.awards, `<ul class="ab2-rows ab3-rows">
        ${AWARDS.map((w) => row(w.year, logoMark(here, w.logo, w.org), w.title[t.lang], `${w.result[t.lang]} · ${w.project[t.lang]}`, w.url)).join('\n        ')}
      </ul>`)}
    ${sec(2, 'pr-h', L.press, `<ul class="ab2-rows ab2-rows--small ab3-rows">
        ${MENTIONS.map((m) => row(m.year, logoMark(here, m.logo, m.outlet, m.mark), m.title[t.lang] || m.title.ro, m.outlet, m.url)).join('\n        ')}
      </ul>`)}
    <p class="ab3-cta">${btn(rel(here, ROUTES.contact[t.lang]), L.cta)}</p>
  </div>
</main>
${footer(t, page)}`;
}

// The contact page: a photograph with the invitation on one side, the details and the form on the other.
function contact(t) {
  const c = t.contact, f = c.form, here = ROUTES.contact[t.lang];
  const page = { path: here, alt: ROUTES.contact, title: c.title, description: c.description, nav: 'contact', type: 'ContactPage' };
  page.ld = ld(t, page);
  const L = t.lang === 'ro'
    ? { write: 'Scrie direct', or: 'sau completează formularul' }
    : { write: 'Write directly', or: 'or fill in the form' };
  const cover = PROJECTS.find((p) => p.category === 'health') || PROJECTS[0];
  const pad = (n) => String(n).padStart(2, '0');
  let n = 0;
  const field = (id, label, input, err, wide) => `<div class="field ct3-field${wide ? ' field--wide' : ''}"><label for="${id}"><span class="ct3-n">${pad(++n)}</span>${label}</label>${input}${err ? `<p class="field__err" id="${id}-err" hidden>${esc(err)}</p>` : ''}</div>`;
  return `${head(t, page)}
<body class="page-contact page-contact-v2">
${header(t, page)}
<main id="main" class="ct3">
  <aside class="ct3-visual">
    <img src="${img(here, cover.images[0])}" alt="" decoding="async">
    <div class="ct3-visual__words">
      <h1 class="ct3-h1">${esc(c.h1)}</h1>
      <p class="ct3-topics">${c.topics.map(esc).join(' · ')}</p>
    </div>
  </aside>
  <div class="ct3-body">
    <dl class="ct3-facts">
      <div><dt>${esc(L.write)}</dt><dd><a class="ln" href="mailto:${SITE.email}">${SITE.email}</a></dd></div>
      <div><dt>Instagram</dt><dd><a class="ln" href="${SITE.instagram}" rel="me noopener" target="_blank">${SITE.instagramHandle}</a></dd></div>
    </dl>
    <p class="label ct3-or">${esc(L.or)}</p>
    <form class="form ct-form ct3-form" action="https://api.web3forms.com/submit" method="post" novalidate
      data-email="${SITE.email}" data-subject="${esc(f.subject)}" data-opened="${esc(f.opened)}" data-sending="${esc(f.sending)}" data-sent="${esc(f.sent)}" data-failed="${esc(f.failed)}" data-err-one="${esc(f.errOne)}" data-err-many="${esc(f.errMany)}">
      <input type="hidden" name="access_key" value="${SITE.web3formsKey}">
      <input type="hidden" name="subject" value="Mesaj nou de pe site">
      <input type="hidden" name="from_name" value="Site ${esc(SITE.name)}">
      <input type="hidden" name="pagina" value="${t.lang === 'ro' ? 'română' : 'engleză'}">
      <input type="hidden" name="redirect" value="${abs(here)}?sent=1">
      <p class="sr-only" aria-hidden="true"><label>Botcheck<input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off"></label></p>
      ${field('f-name', f.name, '<input id="f-name" name="name" type="text" autocomplete="name" required aria-describedby="f-name-err">', f.errName, true)}
      ${field('f-email', f.email, '<input id="f-email" name="email" type="email" autocomplete="email" inputmode="email" required aria-describedby="f-email-err">', f.errEmail, true)}
      ${field('f-message', f.message, '<textarea id="f-message" name="message" rows="4" required aria-describedby="f-message-err"></textarea>', f.errMessage, true)}
      <div class="form__foot"><p class="form__note">${esc(f.note)}</p><button class="ct-send" type="submit"><span>${esc(f.send)}</span>${ARROW}</button></div>
      <p class="form__status" role="status" aria-live="polite"></p>
    </form>
  </div>
</main>
${footer(t, page)}`;
}

function infinite(t, mode, asHome = false) {
  const here = asHome ? ROUTES.home[t.lang] : mode === 'colaj' ? '/test/colaj/' : '/test/coloane/';
  const h = t.home;
  const page = asHome
    ? { path: here, alt: ROUTES.home, title: h.title, description: h.description, nav: 'home' }
    : { path: here, alt: { ro: here, en: here }, title: `Test · ${mode} · ${SITE.name}`, description: h.description, nav: 'home' };
  page.ld = asHome ? ld(t, page) : '';
  // every photograph of every project, interleaved so neighbours belong to different projects
  const all = [];
  const longest = Math.max(...PROJECTS.map((p) => p.images.length));
  for (let k = 0; k < longest; k++) PROJECTS.forEach((p) => { if (p.images[k]) all.push({ p, n: p.images[k] }); });
  const item = ({ p, n }, extra = '') => `<a class="inf-item" href="${rel(here, projectPath(p, t.lang))}"${extra}><img src="${img(here, n, true)}" alt="${esc(projectAlt(p, t.lang))}" decoding="async"><span class="inf-cap"><span>${esc(p.title[t.lang])}</span><span>${catLabel(p.category)}</span></span></a>`;

  let body;
  if (mode === 'colaj') {
    // a fixed, hand-feeling scatter: x (% of width), width (vw), depth (speed)
    const xs = [6, 62, 30, 78, 12, 48, 70, 22, 56, 4, 38, 80, 16, 64, 44];
    const ws = [20, 24, 17, 15, 26, 19, 22, 15, 21, 18, 24, 14, 22, 17, 20];
    const ss = [0.55, 1.5, 0.7, 1.85, 1.0, 0.6, 1.65, 0.85, 1.35, 0.5, 1.2, 1.95, 0.75, 1.45, 0.65];
    body = `<div class="inf inf--colaj" data-mode="colaj">
    <div class="inf-field">
      ${all.map((it, k) => item(it, ` style="--x:${xs[k % xs.length]};--w:${ws[k % ws.length]};--s:${ss[k % ss.length]};--i:${k}"`)).join('\n      ')}
    </div>`;
  } else {
    const cols = [[], [], [], []];
    all.forEach((it, k) => cols[k % 4].push(it));
    body = `<div class="inf inf--coloane" data-mode="coloane">
    <div class="inf-cols">
      ${cols.map((c, ci) => `<div class="inf-col" data-speed="${[1, -0.8, 1.3, -1.1][ci]}"><div class="inf-track">${c.map((it) => item(it)).join('')}</div></div>`).join('\n      ')}
    </div>`;
  }
  return `${asHome ? head(t, page) : head(t, page).replace('<link rel="canonical"', '<meta name="robots" content="noindex"><link rel="canonical"')}
<body class="page-home page-inf">
<div class="loader" aria-hidden="true">
  <div class="loader__in">
    <p class="loader__name"><span>ștefan</span>bugalete</p>
    <p class="loader__sub">Architecture &amp; Design</p>
    <span class="loader__bar"></span>
  </div>
</div>
${header(t, page)}
<main id="main">
  ${body}
    <div class="inf-stage" aria-hidden="true">
      <p class="inf-name"><span>ștefan</span>bugalete</p>
      <p class="inf-sub">${esc(h.h1)}</p>
    </div>
    <h1 class="sr-only">${esc(SITE.name)}, ${esc(h.h1)}</h1>
    <p class="inf-hint">${t.lang === 'ro' ? 'Derulează' : 'Scroll'} · ${PROJECTS.length} ${t.lang === 'ro' ? 'proiecte' : 'projects'}</p>
    <a class="inf-all ln ln--arrow" href="${rel(here, ROUTES.portfolio[t.lang])}">${esc(t.nav.portfolio)} ${ARROW}</a>
  </div>
</main>
<script>
// the loader stays until the first photographs are ready (at least 1.2 s for the name, at most 4 s), then the collage appears all at once
(function () {
  var html = document.documentElement, start = Date.now(), done = false;
  var imgs = [].slice.call(document.querySelectorAll('.inf-field img, .inf-cols img')).slice(0, 12), left = imgs.length;
  function reveal() { if (done) return; done = true; setTimeout(function () { html.classList.add('is-loaded'); }, Math.max(0, 1200 - (Date.now() - start))); }
  function one() { if (--left <= 0) reveal(); }
  imgs.forEach(function (i) { if (i.complete) one(); else { i.addEventListener('load', one, { once: true }); i.addEventListener('error', one, { once: true }); } });
  if (!imgs.length) reveal();
  setTimeout(reveal, 4000);
})();
</script>
<script src="${asset(here, 'site.js')}" defer></script>
</body>
</html>`;
}

// ---------- write ----------
function write(path, html) {
  const file = join(OUT, path.endsWith('/') ? path + 'index.html' : path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}
// remove the pages of projects that are no longer in the list (renamed or removed)
for (const lang of ['en', 'ro']) {
  const dir = join(OUT, ROUTES.portfolio[lang]);
  if (!existsSync(dir)) continue;
  for (const d of readdirSync(dir, { withFileTypes: true })) {
    if (d.isDirectory() && !PROJECTS.some((p) => p.slug === d.name)) rmSync(join(dir, d.name), { recursive: true, force: true });
  }
}
for (const lang of ['en', 'ro']) {
  const t = T[lang];
  write(ROUTES.home[lang], home(t));
  write(ROUTES.portfolio[lang], portfolio(t));
  PROJECTS.forEach((p, i) => write(projectPath(p, lang), project(t, p, i)));
  write(ROUTES.about[lang], about(t));
  write(ROUTES.contact[lang], contact(t));
}

write('assets/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="90 85 620 620"><style>path{fill:#1a1815}@media (prefers-color-scheme:dark){path{fill:#eae3d8}}</style><path d="${MARK}"/></svg>`);

// Server settings for Apache/LiteSpeed hosting (Hostinger): the 404 page, https, and the old WordPress addresses sent to the new pages.
write('.htaccess', `# Static site, built by build.mjs. Replaces the WordPress rules.
DirectoryIndex index.html
ErrorDocument 404 /404.html
Options -Indexes

<IfModule mod_rewrite.c>
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
RewriteRule ^about/?$ ${ROUTES.about.en} [L,R=301]
RewriteRule ^despre/?$ ${ROUTES.about.ro} [L,R=301]
RewriteRule ^(portfolio|projects|proiecte|portofoliu)/?$ ${ROUTES.portfolio.en} [L,R=301]
</IfModule>

<IfModule mod_expires.c>
ExpiresActive On
ExpiresByType image/jpeg "access plus 1 month"
ExpiresByType image/png "access plus 1 month"
ExpiresByType image/svg+xml "access plus 1 month"
ExpiresByType text/css "access plus 1 week"
ExpiresByType text/javascript "access plus 1 week"
</IfModule>
`);

write('robots.txt', `# Search engines and AI assistants are welcome.
User-agent: *
Allow: /

User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: Claude-User
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Perplexity-User
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot-Extended
Allow: /

Sitemap: ${SITE.domain}/sitemap.xml
`);

const allPages = [
  ...Object.values(ROUTES),
  ...PROJECTS.map((p) => ({ ro: projectPath(p, 'ro'), en: projectPath(p, 'en') })),
];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${allPages.flatMap((r) => ['en', 'ro'].map((l) => `  <url><loc>${abs(r[l])}</loc><lastmod>${BUILT}</lastmod><xhtml:link rel="alternate" hreflang="ro" href="${abs(r.ro)}"/><xhtml:link rel="alternate" hreflang="en" href="${abs(r.en)}"/></url>`)).join('\n')}
</urlset>
`);

// llms.txt: a plain summary for AI assistants (ChatGPT, Claude, Perplexity, Gemini, Grok…), with every fact they may quote.
const en = T.en;
const byCat = (id) => PROJECTS.filter((p) => p.category === id);
const projLine = (p) => {
  const place = p.place && (p.place.en || p.place);
  const facts = [KIND[p.category].en + (place ? ` in ${place}` : ''), p.year, p.area].filter(Boolean).join(', ');
  return `- [${p.title.en}](${abs(projectPath(p, 'en'))}): ${facts}. ${p.summary.en || ''}`.trim();
};
write('llms.txt', `# ${SITE.brand}

> ${SITE.name} (also written Stefan Bugalete) is an architect and interior designer based in Iași and Bucharest, Romania, and the founder of ${SITE.brand}. The studio specialises in two fields: interior design for premium homes and apartments, and interior design for medical clinics (dental, beauty and aesthetic, multidisciplinary). It works across Romania and internationally, remotely.

${en.about.bio.join('\n\n')}

## Key facts
- Name: ${SITE.name} (Stefan Bugalete). Studio: ${SITE.brand} (also: ${SITE.alternateNames.join(', ')})
- Profession: architect and interior designer; leads a team of architects and designers
- Experience: more than ten years
- Based in: Iași and Bucharest (București), Romania; projects across Romania and abroad (for example London)
- Specialities: residential interior design (houses, apartments, penthouses, holiday homes); medical clinic interior design (dental clinics, beauty and aesthetic clinics); architecture
- Services: ${en.about.services.join(', ').toLowerCase()}
- Approach: functional minimalism, proportion, light and natural materials (wood, veneer, marble, stone, ceramics); spaces planned around the people who use them
- Awards: ${AWARDS.map((a) => `${a.title.en}, ${a.result.en} (${a.project.en})`).join('; ')}
- Contact: ${SITE.email} · ${abs(ROUTES.contact.en)}
- Profiles: ${SITE.profiles.join(', ')}

## Good fit for
- People looking for an interior designer for a dental clinic, beauty clinic or medical practice in Romania (Iași, Bucharest or elsewhere)
- Owners of premium houses, apartments and penthouses looking for an architect or interior designer in Iași, Bucharest or remotely
- Projects that need the whole path: concept, 3D visualisation, technical drawings, site supervision and turnkey delivery

## Medical clinics
${byCat('health').map(projLine).join('\n')}

## Residential interiors
${byCat('interior').map(projLine).join('\n')}

## Architecture
${byCat('architecture').map(projLine).join('\n')}

## Press and mentions
${MENTIONS.map((m) => `- ${m.outlet}: [${m.title.ro}](${m.url})`).join('\n')}

## Pages
- [Home](${abs(ROUTES.home.en)}) · [Acasă](${abs(ROUTES.home.ro)})
- [Work](${abs(ROUTES.portfolio.en)}) · [Lucrări](${abs(ROUTES.portfolio.ro)})
- [Info](${abs(ROUTES.about.en)}) · [Info (RO)](${abs(ROUTES.about.ro)})
- [Contact](${abs(ROUTES.contact.en)}) · [Contact (RO)](${abs(ROUTES.contact.ro)})

## Questions
${en.about.faq.map((f) => `- ${f.q} ${f.a}`).join('\n')}
`);

write('404.html', `<!doctype html><html lang="en" class="no-js"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found | ${esc(SITE.name)}</title><meta name="robots" content="noindex"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300..700&display=swap" rel="stylesheet"><link rel="stylesheet" href="/assets/site.css"></head><body><main id="main" class="notfound"><div class="wrap">${ICON}<h1 class="display">404</h1><p class="lead">This page does not exist. <span lang="ro">Pagina nu există.</span></p><p>${btn('/', 'Home', 'btn--light')}</p></div></main></body></html>`);

console.log(`built ${allPages.length * 2} pages${MOCKUP ? ' (mockup: noindex on)' : ''}`);
