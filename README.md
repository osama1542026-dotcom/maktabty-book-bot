# maktabty-book-bot

Telegram bot that returns free, legal PDFs (Hindawi catalog first, plus archive.org and Project Gutenberg search).

Deployed as a Cloudflare Worker through Workers Builds. Build step: node build.js combines the catalog line from 2-worker.js with app.js into bundle.js, then wrangler deploys bundle.js.
