# wordref [![NPM version][npm-image]][npm-url]

> Look up words on [wordreference.com](https://www.wordreference.com) and get the results as JSON.

## Installation

```sh
bun add wordref
# or: npm install wordref
```

Requires Node.js 20.18.1+ (or Bun). The package is ESM-only.

## Usage

```js
import wordref from 'wordref';

const result = await wordref('rainbow', 'en', 'fr');
console.log(result);
```

### `wordref(word, from = 'en', to = 'fr', { signal }?) => Promise<WordResult>`

- `word`: the word to look up.
- `from` / `to`: language codes. The pair must be one of WordReference's dictionaries (see `DICTIONARIES`): English to or from `es`, `fr`, `it`, `de`, `pt`, `nl`, `sv`, `ru`, `pl`, `ro`, `cz`, `gr`, `tr`, `zh`, `ja`, `ko` or `ar`, and Spanish to or from `fr`, `pt`, `it`, `de` or `ca`.
- `signal`: an optional `AbortSignal`, for example `AbortSignal.timeout(5000)`.

The promise rejects if the language pair is unsupported, the request fails, or no translations are found.

Other exports:

- `DICTIONARIES`: a `Set` of the supported pairs, such as `'enfr'`.
- `processHtml(html)`: parses a WordReference results page you already have.

### Result

```json
{
  "word": "rainbow",
  "pronWR": "/ˈreɪnbəʊ/",
  "audio": ["/audio/en/uk/general/en069238.mp3", "/audio/en/us/us/en069238.mp3"],
  "translations": [
    {
      "title": "Principal Translations",
      "translations": [
        {
          "from": "rainbow",
          "fromType": "n",
          "fromSense": "(arc of colour)",
          "to": "arc-en-ciel",
          "toType": "nm",
          "toSense": "",
          "example": {
            "from": ["After the rain, the sun reappeared and Daisy saw a rainbow arching over the fields."],
            "to": ["Après la pluie, le soleil est réapparu et Daisy a vu un arc-en-ciel au-dessus des champs."]
          }
        }
      ]
    }
  ]
}
```

Audio paths are relative to `https://www.wordreference.com`. See [example.json](example.json) for a full result.

## Upgrading from 2.x

- ESM only: use `import wordref from 'wordref'`.
- Promise-only: the `callback` argument was removed.
- Errors are now thrown instead of being written to `error.txt`. No more `debug.txt` files.

## Development

```sh
bun install
bun run lint
bun test            # offline tests against saved pages in test/fixtures
bun run test:live   # also hits wordreference.com
```

## License

MIT © [Fabian Gutierrez](https://fabiangutierrez.co)
Original: https://github.com/fega/wordreference-api

[npm-image]: https://badge.fury.io/js/wordref.svg
[npm-url]: https://npmjs.org/package/wordref
