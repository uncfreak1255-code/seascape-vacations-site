---
name: seascape-brand
description: Use when designing or styling a Seascape output that is not a website page - owner statements, owner letters, Mailchimp email, reports, docs, decks or Discord posts.
---

# Seascape brand

The kit is `brand/` in seascape-vacations-site. Read it from `origin/main`
(`git show origin/main:brand/README.md`); a local checkout can lag.

1. Read `brand/README.md`: the look, and the rules for your document type.
2. Start from the matching file: `brand/examples/<type>.html` with
   `brand/css/document.css`, or `brand/email/base.html` for Mailchimp.
3. Use only colors and fonts from `brand/tokens.json`. Never copy a hex code from
   an older file, artifact or template: every earlier Seascape palette is retired.
4. Before showing the result to anyone, run `npm run design:check -- <file>` and
   look at it at 375px and at desktop width.

The kit does not authorize a send. Owner and guest outputs stay drafts until
Sawyer approves them, and fee, price and legal wording is his. To improve the
kit, open a PR here as `brand/README.md` "Changing the kit" says.
