# Birthday surprise

A romantic multi-scene birthday site: wax-sealed letter, blossom bloom, secret code, theatre curtains,
birthday candles, polaroid intro, interactive card and a scrollable scrapbook.

## Edit it (everything lives in `js/config.js`)
- `nickname`, `age`, `password`
- all messages and captions (`texts`, `memories`)
- photo file names (`heroPhotos`, `memories`)
- music file and volume
- `scrapbookTheme`: "blue" or "pink" gingham

Put photos in `assets/photos/` and your song at `assets/audio/music.mp3`. Missing files never break the site.

## Test it on your computer
Double-click `index.html`. (For the most accurate result, serve the folder: `python3 -m http.server` then open http://localhost:8000.)
Jump to a scene while editing by adding a hash, e.g. `index.html#skip=book` (lock, curtains, candle, intro, card, book).

## Put it online (free, gets you a link to share)
- **Netlify Drop**: open https://app.netlify.com/drop and drag this whole folder onto the page.
- **Vercel / GitHub Pages / Cloudflare Pages** also work: it is plain HTML, CSS and JS with no build step.
Share the link only with her. The page asks search engines not to index it.

## Password
The code is set in `config.js` (`password`). It is checked in the browser, so treat it as a fun lock, not real security.
