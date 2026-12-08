import { DICTIONARIES } from './languages.js';
import processHtml, { type WordResult } from './process-html.js';

export { DICTIONARIES, processHtml };
export type { Translation, TranslationSection, WordResult } from './process-html.js';

export interface WordrefOptions {
  signal?: AbortSignal;
}

export type WordrefCallback<T> = (result: WordResult) => T;

const BASE_URL = 'https://www.wordreference.com';
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';

/**
 * Look up a word on wordreference.com.
 * @param word Word to look up
 * @param from Source language code, e.g. 'en'
 * @param to Target language code, e.g. 'fr'
 */
export default function wordref(word: string, from?: string, to?: string, options?: WordrefOptions): Promise<WordResult>;
/**
 * @deprecated Passing a callback is deprecated; use the returned promise instead.
 * Resolves with whatever the callback returns, as in 2.x.
 */
export default function wordref<T>(word: string, from: string, to: string, callback: WordrefCallback<T>): Promise<Awaited<T>>;
export default async function wordref<T>(
  word: string,
  from = 'en',
  to = 'fr',
  options: WordrefOptions | WordrefCallback<T> = {}
): Promise<WordResult | Awaited<T>> {
  if (typeof options === 'function') {
    warnCallbackDeprecated();
    return await options(await lookup(word, from, to));
  }
  return lookup(word, from, to, options);
}

let callbackWarned = false;
function warnCallbackDeprecated(): void {
  if (callbackWarned) return;
  callbackWarned = true;
  process.emitWarning(
    'Passing a callback to wordref() is deprecated and will be removed in a future major version. Use the returned promise instead.',
    { type: 'DeprecationWarning', code: 'WORDREF_CALLBACK' }
  );
}

async function lookup(word: string, from: string, to: string, { signal }: WordrefOptions = {}): Promise<WordResult> {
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
    signal: signal ?? null
  });
  if (!response.ok) {
    throw new Error(`WordReference responded with HTTP ${String(response.status)}`);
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
