# Guest capture and Mailchimp retry states

Source: netlify/functions/guest-email-capture.js and guest-email-capture-retry.js.
States: absent/rejected/visible_failure/initial_delivery_running/initial_delivery_retryable/
guest_capture_tag_applied/retry_queued/retry_running/manual_attention_required. Identity: hash(subscriber hash
+ submission ID). Records contain hashes/tags, no raw names/email. Invariants:
strong-read ETag claim precedes POST; subsequent writes match claim ETag;
storage failure never turns success/ambiguity into queued. Terminal queue state
is authoritative until archive/delete completes.

| From | Event/guard | To/action |
| --- | --- | --- |
| incoming | method/malformed/bot or undeliverable-domain rejection |405/400/422; no marketing call |
| absent/retryable | durable initial claim wins | initial_delivery_running; contact provider |
| absent/retryable | storage unavailable or claim loses | visible_failure503; no provider call |
| initial_delivery_running | member upsert fails before tags or event | initial_delivery_retryable; visible_failure502 |
| initial_delivery_running | duplicate before two minutes | visible_failure503; no provider replay |
| initial_delivery_running | duplicate after claim expires | CAS manual_attention_required; record initial_delivery_unknown for operator review |
| accepted member | tags succeed | tagged200; metrics best effort |
| accepted member | explicit HTTP 429, queue persists | queued202, attempts 1 |
| accepted member | any other tag failure or unreadable response | manual503, tag_delivery_unknown |
| accepted member | queue write fails/conflicts | failure503; no overwrite |
| queued/running | duplicate HTTP capture | pending202; no provider replay |
| tagged/manual | duplicate, canonical or archive |200/503; no provider replay |
| queued | missing or non-429 tagRejectionStatus, including legacy rows | manual, retry_delivery_unknown without a POST |
| queued | recorded 429, valid config, attempts<=3, CAS wins | running; consume attempt before POST |
| queued | CAS loses | skip; no call |
| queued | missing CAS/read/write failure | worker failure; no call |
| running | lease age 0–120s | skip |
| running | stale/invalid lease | manual, retry_delivery_unknown |
| running | provider success | CAS tagged; archive/delete |
| running | HTTP 429 below/at cap | CAS queued/manual |
| running | other HTTP error or transport/body ambiguity | CAS manual, retry_delivery_unknown |
| terminal | archive/delete fails | retain terminal; next run retries cleanup only |
| active | outcome write fails | worker fails; persisted claim blocks replay |
| queued | invalid config/exhausted attempts | manual; no call |

Every quarter hour the worker sorts queue keys and rotates through batches of
at most ten. With a stable list and consecutive ticks, every batch gets a turn
even if earlier records remain unreadable. For manual outcomes, check the
member and tags in the intended audience before considering any further action.
Missing local confirmation alone cannot establish that delivery failed.

Proof: guest-capture-replay.test.js covers lost responses, legacy rows and blocked
batches. guest-initial-delivery.test.js covers overlapping captures, interrupted delivery,
and failures before and after provider calls. guest-retry-state.test.js covers the
scheduled tag retry. Legacy records need no migration. A replay records a stale
initial claim for operator review. It never restarts an outcome the provider may
already have accepted.
