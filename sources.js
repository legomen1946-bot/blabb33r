// Add or edit newspapers here (or use "Add source" in the app).
// Each needs a public RSS/Atom feed. If a paper shows an error, only its URL needs fixing.
module.exports = [
  { id: 'nyt', name: 'The New York Times', flag: '🇺🇸', lang: 'en', url: 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml' },
  { id: 'wapo', name: 'The Washington Post', flag: '🇺🇸', lang: 'en', url: 'https://feeds.washingtonpost.com/rss/national' },
  { id: 'wsj', name: 'The Wall Street Journal', flag: '🇺🇸', lang: 'en', url: 'https://feeds.a.dowjones.com/rss/RSSWorldNews' },
  { id: 'ft', name: 'Financial Times', flag: '🇬🇧', lang: 'en', url: 'https://www.ft.com/rss/home' },
  { id: 'figaro', name: 'Le Figaro', flag: '🇫🇷', lang: 'fr', url: 'https://www.lefigaro.fr/rss/figaro_actualites.xml' },
  { id: 'lemonde', name: 'Le Monde', flag: '🇫🇷', lang: 'fr', url: 'https://www.lemonde.fr/rss/une.xml' },
  { id: 'welt', name: 'Die Welt', flag: '🇩🇪', lang: 'de', url: 'https://www.welt.de/feeds/latest.rss' },
  { id: 'faz', name: 'Frankfurter Allgemeine Zeitung', flag: '🇩🇪', lang: 'de', url: 'https://www.faz.net/rss/aktuell/' },
  { id: 'lastampa', name: 'La Stampa', flag: '🇮🇹', lang: 'it', url: 'https://www.lastampa.it/rss.xml' },
  { id: 'corriere', name: 'Corriere della Sera', flag: '🇮🇹', lang: 'it', url: 'https://xml2.corriereobjects.it/rss/homepage.xml' },
  { id: 'sole24', name: 'Il Sole 24 Ore', flag: '🇮🇹', lang: 'it', url: 'https://www.ilsole24ore.com/rss/italia.xml' }
];
