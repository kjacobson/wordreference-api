import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import wordref, { processHtml } from '../lib/index.js';

const html = readFileSync(new URL('./fixtures/enfr-rainbow.html', import.meta.url), 'utf8');

describe('processHtml (en -> fr "rainbow")', () => {
  const result = processHtml(html);

  test('word and pronunciation', () => {
    expect(result.word).toBe('rainbow');
    expect(result.pronWR).toBe('/ˈreɪnbəʊ/');
  });

  test('audio files', () => {
    expect(result.audio).toContain('/audio/en/us/us/en069238.mp3');
    expect(result.audio.every(a => a.endsWith('.mp3'))).toBe(true);
  });

  test('sections', () => {
    expect(result.translations.map(s => s.title)).toEqual(['Principal Translations', 'Compound Forms']);
  });

  test('principal translation with examples', () => {
    expect(result.translations[0].translations[0]).toEqual({
      from: 'rainbow',
      fromType: 'n',
      fromSense: '(arc of colour)',
      to: 'arc-en-ciel',
      toType: 'nm',
      toSense: '',
      example: {
        from: ['After the rain, the sun reappeared and Daisy saw a rainbow arching over the fields.'],
        to: ['Après la pluie, le soleil est réapparu et Daisy a vu un arc-en-ciel au-dessus des champs.']
      }
    });
  });

  test('compound forms', () => {
    const trout = result.translations[1].translations.find(t => t.from === 'rainbow trout');
    expect(trout).toMatchObject({ to: 'truite arc-en-ciel', toType: 'nf', fromSense: '(variety of fish)' });
  });
});

describe('input validation', () => {
  test('rejects unsupported pairs', async () => {
    await expect(wordref('rainbow', 'en', 'xx')).rejects.toThrow('Unsupported language pair');
    await expect(wordref('rainbow', 'fr', 'fr')).rejects.toThrow('Unsupported language pair');
  });

  test('rejects empty words', async () => {
    await expect(wordref('  ')).rejects.toThrow(TypeError);
  });
});

describe.skipIf(!process.env.LIVE)('live (LIVE=1)', () => {
  test('looks up a word on wordreference.com', async () => {
    const result = await wordref('rainbow', 'en', 'fr');
    expect(result.word).toBe('rainbow');
    expect(result.translations.length).toBeGreaterThan(0);
  }, 15000);
});
