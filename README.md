# Clear Day Cleaning

One-page website, built with [Astro](https://astro.build).

- `src/site.ts`: name, city, phone, email, services, prices and questions. Start here.
- `src/pages/index.astro`: the page.
- `src/styles/site.css`: colors, type and layout.
- `src/scripts/glass.ts`: the window you can wipe clean.
- `src/scripts/quote.ts`: the quote form.
- `src/scenes/`: the drawings.

Until `city`, `phone` and `formEndpoint` are set in `src/site.ts`, the page shows dashed boxes for what is missing and asks search engines not to list it.

```
npm install
npm run dev      # http://localhost:4321
npm run build    # writes dist/
```
