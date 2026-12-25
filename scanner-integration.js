/**
 * DealScreen Offer Scanner -> Admin Panel Task Editor Bridge
 * Handles: Approve/Reject safety check, auto-filling Task Editor fields,
 * and importing approved offers into user tasks (manual save required).
 */
(function () {
  function notify(msg, type) {
    if (typeof window.showToast === "function") {
      window.showToast(msg, type);
    } else if (type === "error") {
      alert(msg);
    }
  }

  function applyStepsToModal(steps) {
    if (typeof window.__setDraftTaskSteps === "function") {
      window.__setDraftTaskSteps(steps);
      return;
    }
    // Fallback if the HTML module script hasn't exposed __setDraftTaskSteps yet:
    // populate the first step textarea if present.
    const firstStep = document.getElementById("draft-step-ta-0");
    if (firstStep && Array.isArray(steps) && steps.length) {
      firstStep.value = steps[0] || "";
      firstStep.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }

  window.importScannerOfferToTask = function (offer) {
    if (!offer || offer.status !== "approved") {
      notify("Approve the offer before importing.", "error");
      return;
    }

    if (typeof window.openTaskModal === "function") {
      window.openTaskModal(null);
    }

    const setVal = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.value = value ?? "";
    };

    const link = Array.isArray(offer.links) && offer.links[0]
      ? offer.links[0]
      : (offer.sourcePostUrl || "");

    setVal("tf-title", offer.title || "Review offer title");
    setVal("tf-source", offer.sourceChannel || "Telegram");
    setVal("tf-url", link);
    setVal("tf-type", offer.isPaid ? "paid" : "free");
    setVal("tf-reward", String(Number(offer.rewardAmount) || 0));

    const stepText = String(offer.messageText || offer.description || "").trim();
    applyStepsToModal(stepText ? [stepText] : [""]);

    notify("Offer imported into Task Editor. Review and tap Save Task.");
  };

  window.addEventListener("message", function (event) {
    if (event.origin && event.origin !== window.location.origin) return;
    const data = event.data;
    if (data && data.type === "DEALSCREEN_IMPORT_OFFER" && data.offer) {
      window.importScannerOfferToTask(data.offer);
    }
  });
})();
