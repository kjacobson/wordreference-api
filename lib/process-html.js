import * as cheerio from 'cheerio';

const clean = text => text.replace(/\s+/g, ' ').trim();

/**
 * Parse a wordreference.com results page.
 * @param {string} html
 * @returns {import('./index.js').WordResult}
 */
export default function processHtml(html) {
  const $ = cheerio.load(html);

  const pron = $('.pronWR').first().clone();
  pron.children('span').remove();

  return {
    word: clean($('.headerWord').first().text()),
    pronWR: clean(pron.text()),
    audio: parseAudio(html),
    translations: $('table.WRD')
      .toArray()
      .map(table => parseTable($, $(table)))
      .filter(section => section.translations.length > 0)
  };
}

function parseAudio(html) {
  const match = html.match(/audioFiles\s*=\s*\[([^\]]*)\]/);
  if (!match) return [];
  return [...match[1].matchAll(/'([^']+)'|"([^"]+)"/g)].map(m => m[1] ?? m[2]);
}

function parseTable($, table) {
  const header = table.find('tr.wrtopsection td').first();
  const section = {
    title: header.attr('title') || clean(header.text()),
    translations: []
  };

  table.find('tr.odd, tr.even').each((_, el) => {
    const row = $(el);
    const last = section.translations.at(-1);

    if (row.find('.FrEx').length) {
      last?.example.from.push(clean(row.find('.FrEx').text()));
    } else if (row.find('.ToEx').length) {
      last?.example.to.push(clean(row.find('.ToEx').text()));
    } else if (row.attr('id')) {
      section.translations.push(parseTranslation($, row));
    } else if (last && row.find('.ToWrd').length) {
      // Extra translation of the previous entry (no FrWrd of its own)
      section.translations.push({ ...parseTranslation($, row), ...pick(last, 'from', 'fromType', 'fromSense') });
    }
  });

  return section;
}

function parseTranslation($, row) {
  const fr = row.children('.FrWrd');
  const to = row.children('.ToWrd').clone();
  const sense = row.children('td').not('.FrWrd, .ToWrd').first();

  const toType = clean(to.find('em.POS2').text());
  const toSense = clean(to.find('.dsense').text());
  to.find('em.POS2, .dsense, .tooltip').remove();

  return {
    from: clean(fr.find('strong').text()),
    fromType: clean(fr.find('em.POS2').text()),
    fromSense: clean(sense.text()),
    to: clean(to.text()),
    toType,
    toSense,
    example: { from: [], to: [] }
  };
}

function pick(obj, ...keys) {
  return Object.fromEntries(keys.map(k => [k, obj[k]]));
}
