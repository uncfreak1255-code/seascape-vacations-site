# Owner Lead Confirmation Email

## What this does

After durable capture of a valid public `owner-revenue-teardown` submission,
the authenticated delivery path sends:

1. One confirmation ack **from** `info@seascape-vacations.com` **to** the owner,
   when a usable email was supplied.
2. One internal notify **to** `info@seascape-vacations.com`, including for a
   phone-only contact. Its text states when no owner email was sent, and its
   reply-to falls back to `info@` when there is no usable owner email.

The shared `/property-management/revenue-review-requested/` receipt offers
direct call, text and email links. Replying to a confirmation email is an
option only if the owner received one. The approved forms and receipt URL
carry no new contact-dependent query parameters.

This is not a drip, not guest Mailchimp, and not founder-gated sales outreach.

## Authenticated delivery (required)

Netlify Forms can reach this code two ways. Only one is customer-verifiable:

| Path | How it arrives | Auth |
|---|---|---|
| Event function `submission-created` | Netlify auto-invoke after form verify | Netlify verifies its own platform JWS **before** invoke. That key is **not** exposed to site env. External HTTP to this URL returns **403** (function never runs). |
| Forms HTTP notification → `owner-lead-form-webhook` | Outgoing webhook POST | Customer JWS secret. **This is the verified path for Graph/contact side effects.** |

In-function HTTP auth always verifies the Netlify JWS with
`OWNER_LEAD_FORM_WEBHOOK_SECRET` (HS256, `iss: netlify`, `sha256` of raw body).
Missing secret, missing signature, invalid signature, or body-hash mismatch
fails closed (`404 event_only`). Spoofing `x-netlify-event` alone is not enough.

### CoS turn-on (before the next live send test)

Production does **not** ship with a usable webhook secret in this repo. CoS must:

1. Generate a long random secret (do not commit it).
2. Set Netlify env `OWNER_LEAD_FORM_WEBHOOK_SECRET` to that value (Functions scope).
3. Netlify UI → Project configuration → Notifications → Form submission
   notifications → **HTTP POST** to:
   `https://seascape-vacations.com/.netlify/functions/owner-lead-form-webhook`
   for form `owner-revenue-teardown` (or all forms), with the **same** JWS secret.
4. Redeploy / clear function cache after env change.
5. Keep the existing email notification to `info@` as the human backstop.

Do **not** point the signed HTTP notification at `submission-created` — that
event-named URL rejects external HTTP with 403.

## Abuse controls

- Both owner forms (`src/property-management/index.njk` and
  `src/_includes/partials/owner-evaluation-form.njk`) use Netlify managed
  reCAPTCHA (`data-netlify-recaptcha="true"` + widget div). Enable the site
  captcha provider in the Netlify Forms UI if it is not already on.
- HTTP side effects require a verified Netlify JWS (`OWNER_LEAD_FORM_WEBHOOK_SECRET`).
- Before Graph send, a Blobs-backed rate limit caps confirmation attempts per
  recipient email and globally per UTC hour (defaults: 3 / 40). Override with
  `OWNER_LEAD_MAIL_RATE_LIMIT_PER_EMAIL_HOUR` and
  `OWNER_LEAD_MAIL_RATE_LIMIT_GLOBAL_HOUR`. Same submission id retries do not
  re-burn the quota. Phone-only internal notifications use the same atomic
  global/submission reservation without consuming a per-email bucket. No
  synthetic email or shared blank-email bucket is created.

## Delivery durability and retries

- New mail runs only after contact capture succeeds. A failed duplicate capture
  can repair already accepted delivery from durable proof, without sending.
- Delivery flags live in per-submission Blobs keys
  (`owner_lead_confirmation_delivery/<id>.json`), not in the contacts list
  blob, so overlapping submits cannot wipe leads or successful-send state.
- After Graph accepts a send, the handler also stamps
  `confirmationOwnerSent` / `confirmationInternalSent` on the captured contact
  record before (and independently of) the delivery-blob write. That stamp is
  the durable “already sent” proof if the delivery blob write fails. When the
  other message ended unclear, it also sets `confirmationAmbiguous`, so an
  expired claim freezes as `unknown` instead of sending that message again.
- Each claim stores a `claimId`. A result write from a worker whose claim was
  released or replaced can add accepted sends (closing the record as `sent` once
  all are accepted) or freeze an unclear one, but cannot reopen the record.
- A claim write can report an error after the store kept it. The worker then
  rereads the record, and a `sending` record with its own `claimId` counts as
  its claim, so it sends instead of waiting on itself until the lease freezes
  the record as `unknown` (#1259). Another worker's live claim is still refused.
- Ordering on success: claim `sending` → Graph send → contact stamp → delivery
  blob `sent`. A webhook retry that sees the stamp finalizes the delivery blob
  and **does not** call Graph again.
- Completion means all eligible legs are sent. Phone-only success records
  `ownerSent: false`, `ownerStatus: skipped`, `internalSent: true`, and
  `deliveryStatus: sent`; `confirmationOwnerSent` remains false. A skipped
  owner leg is never evidence of Graph acceptance.
- Contact-list writes use etag conditional retry. Delivery-blob writes stay
  conditional (`onlyIfMatch` / `onlyIfNew`) and refuse etag-less updates so a
  concurrent claim cannot be clobbered back to `pending`.
- Transient Graph failures (429/token transport) and “Graph accepted but
  delivery-state write failed” return **503** so Netlify redelivers the event.
  Already-sent owner/internal legs (blob or contact stamp) are skipped on retry.
- Missing Graph env is **not** retryable (logs `missing_env:…`, returns 200).
- Ambiguous send transport or Graph 5xx remains `unknown` and is not resent.
  An expired claim with neither actual sent flag set also freezes as unknown,
  including phone-only claims. This favors avoiding duplicate messages over
  automatic recovery when Graph acceptance cannot be proved.

## Delivery blocker (must be green before production send)

Set these Netlify site env vars, then redeploy (or clear function cache):

| Env var | Purpose |
|---|---|
| `OWNER_LEAD_FORM_WEBHOOK_SECRET` | Shared JWS secret for Forms HTTP notification → `owner-lead-form-webhook` |
| `MS_GRAPH_TENANT_ID` | Entra tenant id |
| `MS_GRAPH_CLIENT_ID` | App registration client id |
| `MS_GRAPH_CLIENT_SECRET` | App registration client secret |

Microsoft admin proof required:

- Application permission `Mail.Send`
- Permission scoped so the app can send as `info@seascape-vacations.com`
- Sibling role mailboxes out of scope
- No additive unscoped tenant-wide `Mail.Send`

Aliases accepted: `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`.

Without the three Graph credentials, the function logs
`owner_lead_confirmation_not_sent` with `missing_env:...` and does **not**
pretend the email was delivered. Contact capture and metrics still run when the
webhook auth passes.

Without `OWNER_LEAD_FORM_WEBHOOK_SECRET` + the Forms HTTP notification, HTTP
invokes fail closed and Graph confirmation will not run.

## Sawyer / info@ notify paths

1. **Graph internal email** (preferred once Graph env + signed webhook are set)
2. **Netlify form notification** (existing backstop): Netlify UI → Project
   configuration → Notifications → Form submission notifications → email
   `info@seascape-vacations.com` for form `owner-revenue-teardown` (sender is
   `formresponses@netlify.com`; ops `owner-reachout-intake` parses these)
3. **Optional chat webhook** (one step): set `OWNER_LEAD_NOTIFY_WEBHOOK_URL` in
   Netlify env to a Discord/Slack incoming webhook URL

## What does not send

- Partial fills with no usable email or phone contact
- Owner confirmation emails for phone-only contacts (internal notify still runs)
- Guest `email_capture` / Mailchimp SAVE50
- Non-`owner-revenue-teardown` forms
- Webhook redeliveries after all eligible delivery flags are true
- Rate-limited abuse attempts (contact still stored for human follow-up)
- Owner-direct sales packets (still founder-gated / HOLD)
- Unsigned / forged / secret-missing HTTP hits (`event_only`)

## Proof

```bash
node --test scripts/enforcement/owner-lead-contacts.test.js scripts/enforcement/owner-lead-confirmation.test.js scripts/enforcement/owner-lead-delivery-races.test.js scripts/enforcement/owner-lead-delivery-replays.test.js scripts/enforcement/owner-lead-delivery-properties.test.js scripts/enforcement/owner-phone-lead.test.js scripts/enforcement/owner-phone-lead-recovery.test.js scripts/enforcement/owner-phone-receipt.test.js scripts/enforcement/owner-acquisition.test.js
```

The phone-only suites inject stores, notification callbacks and Graph transport;
they do not submit public forms or send mail. These checks prove source behavior,
not deployed configuration or inbox delivery. The source repair for Site #1208
and #1209 changes no environment variables, notification settings or activation
state. Any later live send requires Sawyer's explicit confirmation.
