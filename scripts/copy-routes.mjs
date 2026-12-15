// Post-build step for GitHub Pages (static hosting, client-side router).
// Every route needs its own real index.html, and because crawlers and link
// previews read the *raw* HTML, each copy also gets its own <title>,
// description, canonical, og:* / twitter:* tags and structured data.
// Single source of truth: src/seo.json. Also writes dist/sitemap.xml.
//
// Structured data is one graph per page, with one persistent id per entity:
//   <site>/#person   Gabriel Braga (Person) — the same node on every page
//   <site>/#website  the site (WebSite), published by #person
//   <page>#webpage   the page itself: ProfilePage on /about/ (its main
//                    entity is #person), CollectionPage on the home page and
//                    the Favorites, and a CreativeWork for each case study.
import { mkdirSync, readFileSync, writeFileSync } from 'fs'
import { join } from 'path'

const seo = JSON.parse(readFileSync(join('src', 'seo.json'), 'utf8'))
const siteUrl = seo.siteUrl
const distIndex = join('dist', 'index.html')
const baseHtml = readFileSync(distIndex, 'utf8')
const P = seo.person
const PERSON = `${siteUrl}/#person`
const WEBSITE = `${siteUrl}/#website`

const escText = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escAttr = s => escText(s).replace(/"/g, '&quot;')

function swap(html, re, replacement, what) {
  if (!re.test(html)) throw new Error(`copy-routes: "${what}" not found in dist/index.html`)
  return html.replace(re, replacement)
}


function withMeta(html, { title, description, url }) {
  let out = html
  out = swap(out, /<title>[\s\S]*?<\/title>/, () => `<title>${escText(title)}</title>`, 'title')
  out = swap(out, /(<meta name="description" content=")[^"]*(")/, (_, a, b) => a + escAttr(description) + b, 'meta description')
  out = swap(out, /(<meta property="og:title" content=")[^"]*(")/, (_, a, b) => a + escAttr(title) + b, 'og:title')
  out = swap(out, /(<meta property="og:description" content=")[^"]*(")/, (_, a, b) => a + escAttr(description) + b, 'og:description')
  out = swap(out, /(<meta name="twitter:title" content=")[^"]*(")/, (_, a, b) => a + escAttr(title) + b, 'twitter:title')
  out = swap(out, /(<meta name="twitter:description" content=")[^"]*(")/, (_, a, b) => a + escAttr(description) + b, 'twitter:description')
  out = swap(out, /(<meta\s+property="og:url"\s+content=")[^"]*(")/, (_, a, b) => a + url + b, 'og:url')
  out = swap(out, /(<link\s+rel="canonical"\s+href=")[^"]*(")/, (_, a, b) => a + url + b, 'canonical')
  // Link previews (LinkedIn, WhatsApp, X, Slack…) need absolute image URLs.
  out = out.replace(/(<meta (?:property="og:image"|name="twitter:image") content=")(\/[^"]*)(")/g, (_, a, path, b) => a + siteUrl + path + b)
  return out
}

// ── the entities shared by every page ──
const place = (p, type = 'Place') => ({
  '@type': type,
  name: `${p.locality}, ${p.region}, Brazil`,
  address: { '@type': 'PostalAddress', addressLocality: p.locality, addressRegion: p.region, addressCountry: p.country },
})

const person = {
  '@type': 'Person',
  '@id': PERSON,
  name: P.name,
  alternateName: P.alternateName,
  givenName: P.givenName,
  url: `${siteUrl}/`,
  description: P.description,
  jobTitle: P.jobTitle,
  // current employer as an Organization (what search engines read as
  // "works at"); the earlier internship as a dated role with an end
  worksFor: [
    { '@type': 'Organization', '@id': `${siteUrl}/#work-and-co`, name: P.worksFor.name, url: P.worksFor.url },
    ...P.previously.map(o => ({
      '@type': 'EmployeeRole',
      roleName: o.role,
      startDate: o.startDate,
      endDate: o.endDate,
      worksFor: { '@type': 'Organization', name: o.name, url: o.url },
    })),
  ],
  hasOccupation: {
    '@type': 'Occupation',
    name: P.jobTitle,
    occupationLocation: { '@type': 'City', name: 'São Paulo' },
  },
  alumniOf: {
    '@type': 'OrganizationRole',
    roleName: `${P.education.program} student`,
    startDate: P.education.startDate,
    endDate: P.education.endDate,
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: P.education.name,
      alternateName: P.education.alternateName,
      url: P.education.url,
    },
  },
  homeLocation: place(P.location),
  knowsAbout: P.knowsAbout,
  sameAs: P.profiles.map(p => p.url),
}

const website = {
  '@type': 'WebSite',
  '@id': WEBSITE,
  url: `${siteUrl}/`,
  name: P.name,
  alternateName: ['Braga Hauser', 'Braga Houser'],
  inLanguage: 'en',
  publisher: { '@id': PERSON },
  author: { '@id': PERSON },
}

const crumbs = list => ({
  '@type': 'BreadcrumbList',
  itemListElement: list.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
})

function jsonLd(nodes) {
  const graph = { '@context': 'https://schema.org', '@graph': [website, person, ...nodes] }
  // "</" never appears raw inside a <script>
  return `<script type="application/ld+json">${JSON.stringify(graph).replace(/<\//g, '<\\/')}</script>`
}

const page = (type, url, { title, description }, extra = {}) => ({
  '@type': type,
  '@id': `${url}#webpage`,
  url,
  name: title,
  description,
  inLanguage: 'en',
  isPartOf: { '@id': WEBSITE },
  ...extra,
})

function render(meta, url, nodes) {
  const html = withMeta(baseHtml, { ...meta, url })
  // the profiles (no longer listed on the page) stay as rel="me" links,
  // next to the JSON-LD sameAs that names the same accounts
  const me = P.profiles.map(p => `<link rel="me" href="${escAttr(p.url)}" />`).join('\n    ')
  return swap(html, /<!-- seo:jsonld[^>]*-->/, () => jsonLd(nodes) + '\n    ' + me, 'seo:jsonld slot')
}

const written = []
const sitemap = []
const write = (path, html, lastmod, priority) => {
  const dir = path.replace(/^\/|\/$/g, '')
  if (dir) mkdirSync(join('dist', dir), { recursive: true })
  writeFileSync(join('dist', dir, 'index.html'), html)
  written.push(path)
  sitemap.push({ loc: `${siteUrl}${path}`, lastmod, priority })
}

// Home: the portfolio, a collection of case studies by #person
{
  const url = `${siteUrl}/`
  const parts = Object.values(seo.routes).map(r => ({ '@id': `${siteUrl}${r.path}#case-study` }))
  write('/', render(seo.home, url, [page('CollectionPage', url, seo.home, { about: { '@id': PERSON }, author: { '@id': PERSON }, hasPart: parts })]), seo.home.lastmod, '1.0')
}

// Case studies
for (const route of Object.values(seo.routes)) {
  const url = `${siteUrl}${route.path}`
  const work = {
    '@type': 'CreativeWork',
    '@id': `${url}#case-study`,
    url,
    name: route.name,
    headline: route.title,
    description: route.description,
    genre: 'Design case study',
    inLanguage: 'en',
    author: { '@id': PERSON },
    creator: { '@id': PERSON },
    isPartOf: { '@id': WEBSITE },
    mainEntityOfPage: { '@id': `${url}#webpage` },
  }
  const nodes = [page('WebPage', url, route, { mainEntity: { '@id': `${url}#case-study` }, author: { '@id': PERSON } }), work, crumbs([[P.name, `${siteUrl}/`], [route.name, url]])]
  write(route.path, render(route, url, nodes), route.lastmod, '0.8')
}

// About (the profile page) and the Favorites under it
for (const [key, meta] of Object.entries(seo.pages ?? {})) {
  const url = `${siteUrl}${meta.path}`
  const about = seo.pages.about
  const nodes =
    key === 'about'
      ? [page('ProfilePage', url, meta, { mainEntity: { '@id': PERSON }, about: { '@id': PERSON } }), crumbs([[P.name, `${siteUrl}/`], ['About', url]])]
      : [
          page('CollectionPage', url, meta, { about: { '@id': PERSON }, author: { '@id': PERSON } }),
          crumbs([[P.name, `${siteUrl}/`], ['About', `${siteUrl}${about.path}`], [meta.name, url]]),
        ]
  write(meta.path, render(meta, url, nodes), meta.lastmod, key === 'about' ? '0.9' : '0.5')
}

writeFileSync(
  join('dist', 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    sitemap.map(u => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>\n`).join('') +
    `</urlset>\n`,
)

console.log('páginas com SEO próprio:', written.join(', '), '+ sitemap.xml')
