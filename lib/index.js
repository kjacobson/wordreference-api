import { DICTIONARIES } from './languages.js';
import processHtml from './process-html.js';

export { DICTIONARIES, processHtml };

const BASE_URL = 'https://www.wordreference.com';
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';

/**
 * @typedef {object} Translation
 * @property {string} from
 * @property {string} fromType
 * @property {string} fromSense
 * @property {string} to
 * @property {string} toType
 * @property {string} toSense
 * @property {{ from: string[], to: string[] }} example
 */

/**
 * @typedef {object} WordResult
 * @property {string} word
 * @property {string} pronWR
 * @property {string[]} audio
 * @property {{ title: string, translations: Translation[] }[]} translations
 */

/**
 * Look up a word on wordreference.com.
 * @param {string} word Word to look up
 * @param {string} [from='en'] Source language code, e.g. 'en'
 * @param {string} [to='fr'] Target language code, e.g. 'fr'
 * @param {{ signal?: AbortSignal } | ((result: WordResult) => any)} [options]
 *   Options, or (deprecated) a callback called with the result, as in 2.x
 * @returns {Promise<WordResult>}
 */
export default async function wordref(word, from = 'en', to = 'fr', options = {}) {
  if (typeof options === 'function') {
    warnCallbackDeprecated();
    // 2.x behavior: resolve with whatever the callback returns
    return options(await lookup(word, from, to));
  }
  return lookup(word, from, to, options);
}

let callbackWarned = false;
function warnCallbackDeprecated() {
  if (callbackWarned) return;
  callbackWarned = true;
  process.emitWarning(
    'Passing a callback to wordref() is deprecated and will be removed in a future major version. Use the returned promise instead.',
    { type: 'DeprecationWarning', code: 'WORDREF_CALLBACK' }
  );
}

async function lookup(word, from, to, { signal } = {}) {
  if (typeof word !== 'string' || !word.trim()) {
    throw new TypeError('word must be a non-empty string');
  }
  const dict = `${from}${to}`;
  if (!DICTIONARIES.has(dict)) {
    throw new Error(`Unsupported language pair: ${from} -> ${to}`);
  }

  const response = await fetch(`${BASE_URL}/${dict}/${encodeURIComponent(word.trim())}`, {
    // WordReference's bot check sets this cookie with JS and reloads the page
    headers: { 'User-Agent': USER_AGENT, Cookie: 'nginx_wr_human=1' },
    signal
  });
  if (!response.ok) {
    throw new Error(`WordReference responded with HTTP ${response.status}`);
  }

  const html = await response.text();
  if (html.includes('nginx_wr_human')) {
    throw new Error('WordReference returned a bot-check page instead of results (the request was blocked)');
  }

  const result = processHtml(html);
  if (result.translations.length === 0) {
    throw new Error(`No translations found for "${word}" (${from} -> ${to})`);
  }
  return result;
}
