# Skill policy receipts: September 2026

Dated agent-surface-audit receipts moved out of [skill-policy.md](skill-policy.md#agent-surface-audit-receipts) to keep that file under the size limit. History only.

### 2026-09-12 — Astra prompt migration

Sawyer requested an audit and migration of existing skills using OpenAI's
[Rethinking skills and prompts for GPT-6 Astra](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra).
All sixteen active roots and their supporting files were reviewed, together
with the forty-six archived roots and their supporting files. Active descriptions
now identify specific tasks; conditional component examples, manual checks,
page patterns, and interaction proof load through references. Existing design
orchestration, model routing, truth gates, owner-contact restrictions, explicit
invocation, and release authority remain in force. The retired archive remains
unchanged and inactive. Canonical and plugin trees match; Claude uses existing
symlinks. See `docs/research/2026-09-12-astra-skill-migration.md` for the audit,
per-skill changes, counts, and verification limits.


### 2026-09-05 — retired global reference repair

A current inventory found required global copy and SEO helpers absent from the
working environment. The local content gate now specifies the same three
editorial steps directly; Search Operator and the existing competitor loop
own SEO framing. The content linter, Voice Editor verdict, answer-structure
safeguards, and analytics ownership remain required. The local CRO helper uses
source inspection for form issues instead of redirecting to missing helpers.
Canonical skills and plugin copies stay identical. No skill is installed or
reactivated. This supersedes the 2026-06-13 availability claim below; dated
entries remain historical evidence.

## Moved from skill-policy.md (file size limit)

- **2026-06-13 — added `content-quality-rubric` (advisory).** Trigger: the
  2026-06-13 AI-SEO stack audit (`docs/research/2026-06-13-ai-seo-stack-audit.md`)
  found a repeated, site-specific gap — the content gate blocks slop but scores
  nothing positive, so derivative, citation-invisible drafts pass
  `npm run lint:content` clean. Decision: add exactly one advisory local skill
  (not a pack), no CI enforcement until findings repeat. Approved by Sawyer.
  Not pursued in the same audit: pinning/vendoring `enterprise-ui-writing` and
  `humanizer`. Correction to the original framing — these are **real global
  advisory skills** in the Codex environment (`~/.codex/skills/enterprise-ui-writing/`
  and `~/.codex/skills/humanizer/`, alongside `copywriting`), not missing skills.
  They read as absent only from a fresh CI/remote checkout, which has no
  `~/.codex/skills/`; that is not the founder's working environment. They are
  intentionally global-advisory rather than repo-local under `.agents/skills/`,
  consistent with the advisory-lens policy above, so vendoring them into the repo
  would convert advisory lenses into local authority against that policy — not a
  fix. The residual gap the audit named is real but soft: enforcement checks only
  that the three skill names appear in voice-chain order in the docs (the regex in
  `scripts/enforcement/content-voice.test.js`), never that an agent actually loaded
  and ran the global skills during visible-copy work. If that gap is ever worth
  closing, the move is a lightweight process check (the agent records that it
  loaded the voice-chain skills on a reader-copy change), not vendoring.
