// Durable acceptance evidence and repair for eligible owner-lead mail legs.
// Sent flags always record actual Graph acceptance; a skipped owner leg is not a send.
const { isUsableOwnerEmail } = require("./_owner-lead-confirmation");
const {
  readOwnerLeadConfirmationStamp,
  stampOwnerLeadConfirmationOnContact
} = require("./_owner-lead-contacts");
const {
  isOwnerLeadDeliveryComplete,
  writeOwnerLeadDeliveryState
} = require("./_owner-lead-delivery");

async function safeConfirm(sendConfirmation, contact, delivery) {
  try {
    const result = await sendConfirmation(contact, delivery);
    const ownerRequired = isUsableOwnerEmail(contact.email);
    if (result && result.sent === true && typeof result.ownerSent !== "boolean") {
      return {
        ...result,
        ownerSent: ownerRequired,
        internalSent: true,
        ownerStatus: ownerRequired ? "sent" : "skipped"
      };
    }
    return result && !ownerRequired ? { ...result, ownerStatus: "skipped" } : result;
  } catch (error) {
    console.error("owner_lead_confirmation_threw", {
      submissionId: contact && contact.submissionId ? contact.submissionId : undefined,
      message: error && error.message ? error.message : String(error)
    });
    return { sent: false, reason: "confirmation_threw" };
  }
}

async function persistOwnerLeadConfirmationDelivery(contactStore, contact, result, claimId) {
  if (!contact || !result) {
    return { persisted: true, unchanged: true, state: null };
  }

  return writeOwnerLeadDeliveryState(contactStore, contact.submissionId, { ...result, claimId });
}

async function resolveKnownDeliveryProgress(contactStore, contact, delivery) {
  const submissionId = contact.submissionId;
  if (isOwnerLeadDeliveryComplete(delivery, isUsableOwnerEmail(contact.email))) {
    return { ownerSent: delivery.ownerSent === true, internalSent: true, source: "delivery_blob" };
  }

  let stamp = { ownerSent: false, internalSent: false, ambiguous: false };
  try {
    stamp = await readOwnerLeadConfirmationStamp(contactStore, submissionId);
  } catch (error) {
    console.error("owner_lead_confirmation_stamp_read_failed", {
      submissionId,
      message: error && error.message ? error.message : String(error)
    });
    return {
      ownerSent: Boolean(delivery && delivery.ownerSent),
      internalSent: Boolean(delivery && delivery.internalSent),
      source: "stamp_read_failed",
      stampReadFailed: true
    };
  }

  return {
    ownerSent: Boolean(delivery && delivery.ownerSent) || stamp.ownerSent === true,
    internalSent: Boolean(delivery && delivery.internalSent) || stamp.internalSent === true,
    ambiguous: stamp.ambiguous === true,
    source: stamp.ownerSent || stamp.internalSent ? "contact_stamp" : "delivery_blob"
  };
}

async function persistAcceptedConfirmationDelivery(contactStore, contact, confirmationResult, claimId) {
  const mailAccepted = Boolean(
    confirmationResult &&
    (confirmationResult.ownerSent === true || confirmationResult.internalSent === true)
  );

  let stampPersisted = false;
  if (mailAccepted) {
    try {
      await stampOwnerLeadConfirmationOnContact(
        contactStore,
        contact.submissionId,
        confirmationResult
      );
      stampPersisted = true;
    } catch (error) {
      console.error("owner_lead_confirmation_stamp_write_failed", {
        submissionId: contact.submissionId,
        message: error && error.message ? error.message : String(error)
      });
    }
  }

  try {
    const persisted = await persistOwnerLeadConfirmationDelivery(
      contactStore,
      contact,
      confirmationResult,
      claimId
    );
    return { ...persisted, stampPersisted, mailAccepted };
  } catch (error) {
    error.stampPersisted = stampPersisted;
    error.mailAccepted = mailAccepted;
    throw error;
  }
}

async function finalizeDeliveryStateFromKnownProgress(contactStore, contact, progress) {
  if (!progress || (!progress.ownerSent && !progress.internalSent)) {
    return { finalized: false, reason: "nothing_to_finalize" };
  }

  // Only close the claim when all eligible legs are known sent. Partial progress
  // is recovered by the exiting sender or lease expiry, never by an overlapping
  // in-flight watcher. Skipping the owner leg does not claim it was sent.
  const ownerRequired = isUsableOwnerEmail(contact.email);
  if (!isOwnerLeadDeliveryComplete(progress, ownerRequired)) {
    return { finalized: false, reason: "partial_progress" };
  }

  await writeOwnerLeadDeliveryState(contactStore, contact.submissionId, {
    ownerSent: progress.ownerSent === true,
    internalSent: true,
    ownerStatus: ownerRequired ? "sent" : "skipped",
    sent: true,
    deliveryStatus: "sent",
    reason: "sent"
  });

  return {
    finalized: true,
    ownerSent: progress.ownerSent === true,
    internalSent: true
  };
}

async function releaseOwnerLeadDeliveryClaimAfterSend(contactStore, contact, confirmationResult, claimId) {
  if (!contact || !confirmationResult) return { released: false };
  const ownerSent = confirmationResult.ownerSent === true;
  const internalSent = confirmationResult.internalSent === true;
  if (!ownerSent && !internalSent) return { released: false };

  const ambiguous = confirmationResult.ambiguous === true;
  const ownerRequired = isUsableOwnerEmail(contact.email);
  const complete = isOwnerLeadDeliveryComplete(confirmationResult, ownerRequired);
  // Unknown transport stays frozen; only a clearly failed leg may retry.
  await writeOwnerLeadDeliveryState(contactStore, contact.submissionId, {
    ownerSent,
    internalSent,
    ownerStatus: ownerSent ? "sent" : (!ownerRequired ? "skipped" : (ambiguous ? "unknown" : "pending")),
    internalStatus: internalSent ? "sent" : (ambiguous ? "unknown" : "pending"),
    sent: complete,
    ambiguous,
    claimId,
    deliveryStatus: ambiguous ? "unknown" : (complete ? "sent" : "pending"),
    reason: ambiguous ? "delivery_unknown" : (complete ? "sent" : "owner_sent_internal_failed")
  });
  return { released: true, ownerSent, internalSent, complete, ambiguous };
}

module.exports = {
  safeConfirm,
  resolveKnownDeliveryProgress,
  persistAcceptedConfirmationDelivery,
  finalizeDeliveryStateFromKnownProgress,
  releaseOwnerLeadDeliveryClaimAfterSend
};
