# Owner intake, delivery and rate reservation states

Section 8 of [state-machines.md](state-machines.md), which lists the other flows.

Sources: netlify/functions/submission-created.js, owner-lead-form-webhook.js,
_netlify-jws.js, _owner-lead-{contacts,delivery,confirmation,mail,abuse}.js.
Delivery states pending/sending/sent/failed/unknown; monotonic ownerSent and
internalSent flags; remainingAttempt, claimId and lease. Contact capture is prerequisite.
Rate bucket tracks submission IDs plus email/global hourly reservations.
Invariants: public event URL doesn't send; signed webhook required; contact
persists before mail; accepted legs not repeated; ambiguity freezes; independent
metrics failure doesn't discard captured inquiry.

| From | Event/guard | To/action |
| --- | --- | --- |
| public event URL | HTTP call |404; no send |
| webhook | invalid/unconfigured signature | reject |
| accepted payload | invalid/unsupported form | reject/ignore |
| accepted | contact persistence failure | notify; withhold confirmation |
| captured | both legs known sent | repair delivery state, no send |
| captured | rate denied/unreadable | no send |
| captured | CAS claim wins | sending; missing legs only |
| sending | duplicate before 120s | in-flight; no parallel sender |
| sending | claim write reported an error but the reread shows this call's claimId | claimed; this worker sends |
| sending | stale, no durable progress | unknown |
| stale first claim | durable partial progress, missing leg not unclear | one flagged remaining-leg attempt |
| stale first claim | contact stamp says missing leg unclear | unknown; no replay |
| any | result write from a worker whose claim was released or replaced | add accepted legs; sent once all are accepted; unclear send freezes; otherwise keep status |
| stale remaining attempt | missing leg uncertain | unknown; no replay |
| sending | both accepted/persisted | sent |
| sending | owner accepted/internal failure | retain owner flag; safe missing-leg retry |
| sending | ambiguous transport | unknown |
| safe transient failure | webhook retry | claim missing work;503 requests retry |
| rate reserved | same submission retry | reuse reservation |
| rate bucket | concurrent new request | CAS/retry; exhausted failure denies |

Proof: owner-lead-delivery-properties/replays/races/confirmation/contacts/receipts and
owner-inquiry-boundary tests.
