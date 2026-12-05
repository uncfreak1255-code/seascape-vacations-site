# Seascape Vacations Site

Eleventy site. Edit `src/`; `_site/` is build output.

Without Sawyer's explicit approval, never write to Hostaway, message a guest,
owner or other third party, change pricing, deploy, or spend money. No agent
issues a refund, even with approval. Never push to `production` or `main`, and
never dispatch Publish Production. Never commit secrets or `.env` values.
Mailchimp is the only guest-marketing sender; Outlook `info@` campaigns and
post-stay email stay disabled, and personal Gmail is prohibited.

Setup: Node from `.nvmrc`, then `npm ci`. Full gate before a PR:
`npm run verify:release`. Faster loops: `npm run build`, `npm run lint:content`.
