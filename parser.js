const { XMLParser } = require('fast-xml-parser');

const xml = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  processEntities: true,
  trimValues: true
});

const arr = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);

function text(v) {
  if (v === undefined || v === null) return '';
  if (typeof v === 'object') return text(v['#text'] ?? '');
  return String(v);
}

function clean(html, max = 300) {
  const s = text(html)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  return s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s;
}

function atomLink(l) {
  const links = arr(l);
  const alt = links.find((x) => !x['@_rel'] || x['@_rel'] === 'alternate') || links[0];
  return alt ? alt['@_href'] || text(alt) : '';
}

/** Parse RSS 2.0, RSS 1.0 (RDF) or Atom into [{title, link, summary, date}] */
function parseFeed(body) {
  const doc = xml.parse(body);
  let items = [];
  if (doc.rss) {
    items = arr(doc.rss.channel?.item).map((i) => ({
      title: clean(i.title, 300),
      link: (text(i.link) || text(i.guid)).trim(),
      summary: clean(i.description ?? i['content:encoded'] ?? ''),
      date: i.pubDate ?? i['dc:date'] ?? null
    }));
  } else if (doc['rdf:RDF']) {
    items = arr(doc['rdf:RDF'].item).map((i) => ({
      title: clean(i.title, 300),
      link: text(i.link).trim(),
      summary: clean(i.description ?? ''),
      date: i['dc:date'] ?? null
    }));
  } else if (doc.feed) {
    items = arr(doc.feed.entry).map((i) => ({
      title: clean(i.title, 300),
      link: atomLink(i.link),
      summary: clean(i.summary ?? i.content ?? ''),
      date: i.published ?? i.updated ?? null
    }));
  } else {
    throw new Error('Not a recognised RSS/Atom feed');
  }
  const seen = new Set();
  return items
    .filter((i) => i.title && /^https?:\/\//i.test(i.link))
    .filter((i) => (seen.has(i.link) ? false : seen.add(i.link)))
    .map((i) => {
      const t = i.date ? new Date(text(i.date)) : null;
      return { ...i, date: t && !isNaN(t) ? t.toISOString() : null };
    });
}

module.exports = { parseFeed };
