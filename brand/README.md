# Seascape brand kit

Use this kit for everything Seascape makes that is not a website page: owner statements, owner letters, Mailchimp guest email, internal reports and docs, decks, and Discord posts. Claude, Codex and the Grok bots all use it. The website itself follows `DESIGN.md` and `src/css/`.

Approved by Sawyer on 2026-12-19 (spec: issue 1303). The kit has the same look as the v4 site.

## What is here

| Path | What it is | Edit by hand? |
|---|---|---|
| `tokens.json` | Colors, fonts, type scale, spacing, radius | No. Generated from `DESIGN.md` |
| `css/document.css` | Screen and print styles for documents (`sb-` classes) | No. Generated |
| `fonts/` | Plus Jakarta Sans (body) and Instrument Serif (wordmark and one short headline), with their SIL OFL licenses | No. Copied from `src/assets/fonts/guest/` by the generator |
| `email/base.html` | Mailchimp email base, all styles inline | Yes |
| `examples/*.html` | One layout example per document type. Placeholder names and figures | Yes |
| `CHANGELOG.md` | Every change to this kit | Yes, with every change |

Run `node scripts/design/brand-tokens.js --write` after a `DESIGN.md` color change. `npm run test:unit` fails while `brand/` is out of date.

## Before the look

For an email or deck, settle the idea first: [Idea first](../docs/design/idea-first.md).

## The look in one screen

- **Colors.** The values are in `tokens.json`; never type a hex code that is not there.
  - White `page` everywhere, with light gray `panel` as the only second surface.
  - Near-black `ink` for text and the button, `muted` gray for labels, sources and dates, and `rule` for every 1px line.
  - Blue `link` for links. Red `caution` only for a reading that needs attention.
- **Type.** Plus Jakarta Sans at weights 400, 500 and 600, falling back to Helvetica and Arial.
  - Titles 600 at 32px (28px on a phone). One short headline per document may use Instrument Serif Regular instead. The lede is 17px and never italic.
  - Key numbers 600 at 40px with tabular numerals. Body 15px, small 13px, and nothing below 12px.
  - Labels are 12px 500 in sentence case. Uppercase tracked eyebrows are retired.
- **Wordmark.** "seascape" in Instrument Serif over "VACATIONS" (class `sb-wordmark`), as in the site header. The PNG logos still have the retired cream ground, so use them only as a favicon or avatar.
- **Shape.** Tables and photos are square. Cards are 12px. Buttons are 4px. No shadows in documents.
- **Photos.** Only a real photograph of the named home. Never another home, a stock photo or a generated image.
- **One action.** A document has at most one button. A second action is a plain link.

## Rules for each document type

Each type exists to help its reader make one decision. Lead with the answer to it.

### Owner statement
- **Reader's decision.** "Did my home earn, is the math right, and is there anything I need to do?"
- **Figures** follow Hub `context/owner-statement-display-policy.md`:
  - The headline cards show owner payout, gross revenue, and nights booked or the average rate. Management fees stay out of the headline cards.
  - The line items show one Management fees line, a separate Processing fees line where the statement supports it, and every real owner expense.
  - Every subtotal reconciles to the published statement.
- **Layout.** Home name and period, the payout in one sentence, the headline cards, anything that needs the owner in a caution box, then line items, stays, and the source and the date it was read.
- Readable at 375px and printable on letter paper; `document.css` handles print.
- Example: `examples/owner-statement.html`. Renderer: seascape-ops `scripts/lib/owner-statement-html.js`.
- Every statement goes to Sawyer for review before an owner sees it. This kit authorizes no send.

### Owner letter or memo
- **Reader's decision.** "Is this manager worth a conversation?"
- One page and one ask. Content follows the Hub `seascape-owner-acquisition` skill.
- Fee, price and legal wording is Sawyer's. Agents draft and never send.
- Example: `examples/owner-letter.html`.

### Guest email (Mailchimp)
- **Reader's decision.** "Book this home, or not?"
- Start from `email/base.html`: 600px wide, single column, inline styles, one button, a real photo of the named home with alt text, and Mailchimp footer merge tags.
- Always write a plain-text version too.
- No savings, rating, review-count or availability claims without evidence (`DESIGN.md` Trust).
- Publishing or sending through Mailchimp needs Sawyer's yes.

### Internal report or doc (Sawyer, Patrick, agents)
- Put the result first.
- Every figure names its source and the date it was read.
- Say plainly what is not verified.
- Example: `examples/report.html`.

### Decks and dashboards
- A claude.ai design-system artifact generated from this folder is planned; until it exists, build from `tokens.json`.
- Same tokens. No motion in documents.

### Discord and chat posts
- No styling.
- Put the result in the first line, then short bullets, then links to the evidence.

## Voice

This kit sets only how a document looks. Before writing a letter, email or post for a guest or owner, read [Would they repeat it?](../docs/style/would-they-repeat-it.md). Wording also follows the site's `docs/style/` and the Hub's `context/voice-examples.md`.

## Checking your work

- `npm run design:check -- <file>` flags any color outside the palette and any retired eyebrow. Run it on any file, in this repo or outside it.
- Look at the page at 375px and at desktop width, and print it to PDF once before sending it to Sawyer.

## Changing the kit

Any agent may propose a change as a PR in this repo. The PR changes `DESIGN.md` (for colors) or the generator `scripts/design/brand-tokens.js` (for type, spacing and layout), regenerates `brand/` and adds a `CHANGELOG.md` entry. Gates: `npm run test:unit` (drift, palette, WCAG AA contrast) and `design:check`. A change an owner or guest would see follows `docs/process/design-review-workflow.md`. A copy of this kit in another repo (seascape-ops owner statements) must carry its own test that its colors match `tokens.json`.
