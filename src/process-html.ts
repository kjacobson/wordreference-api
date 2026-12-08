import * as cheerio from 'cheerio';
import type { Cheerio, CheerioAPI } from 'cheerio';
import type { Element } from 'domhandler';

export interface Translation {
  from: string;
  fromType: string;
  fromSense: string;
  to: string;
  toType: string;
  toSense: string;
  example: { from: string[]; to: string[] };
}

export interface TranslationSection {
  title: string;
  translations: Translation[];
}

export interface WordResult {
  word: string;
  pronWR: string;
  /** Paths relative to https://www.wordreference.com */
  audio: string[];
  translations: TranslationSection[];
}

const clean = (text: string): string => text.replace(/\s+/g, ' ').trim();

/** Parse a wordreference.com results page. */
export default function processHtml(html: string): WordResult {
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

function parseAudio(html: string): string[] {
  const match = html.match(/audioFiles\s*=\s*\[([^\]]*)\]/);
  if (!match?.[1]) return [];
  return [...match[1].matchAll(/'([^']+)'|"([^"]+)"/g)].flatMap(m => m[1] ?? m[2] ?? []);
}

function parseTable($: CheerioAPI, table: Cheerio<Element>): TranslationSection {
  const header = table.find('tr.wrtopsection td').first();
  const section: TranslationSection = {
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
      section.translations.push(parseTranslation(row));
    } else if (last && row.find('.ToWrd').length) {
      // Extra translation of the previous entry (no FrWrd of its own)
      const { from, fromType, fromSense } = last;
      section.translations.push({ ...parseTranslation(row), from, fromType, fromSense });
    }
  });

  return section;
}

function parseTranslation(row: Cheerio<Element>): Translation {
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
