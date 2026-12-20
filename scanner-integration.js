/**
 * DealScreen Offer Scanner -> Admin Panel Task Editor Bridge
 * Handles: Approve/Reject safety check, auto-filling Task Editor fields,
 * and importing approved offers into user tasks (manual save required).
 */
(function () {
  window.importScannerOfferToTask = function (offer) {
    if (!offer || offer.status !== "approved") {
      if (typeof showToast === "function") {
        showToast("Approve the offer before importing.", "error");
      } else {
        alert("Approve the offer before importing.");
      }
      return;
    }

    // Open your Admin Panel's Task Editor modal
    if (typeof window.openTaskModal === "function") {
      window.openTaskModal(null);
    }

    const setVal = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.value = value ?? "";
    };

    // Auto-fill fields (all remain editable before you save)
    setVal("tf-title", offer.title || "Review offer title");
    setVal("tf-source", offer.sourceChannel || "Telegram");
    setVal("tf-url", Array.isArray(offer.links) ? (offer.links[0] || "") : "");
    setVal("tf-type", "free");
    setVal("tf-reward", "0");

    // Populate your multi-line Steps editor (replaces old tf-inst)
    const stepText = String(offer.messageText || offer.description || "").trim();
    if (typeof window.__setDraftTaskSteps === "function") {
      window.__setDraftTaskSteps(stepText ? [stepText] : [""]);
    }

    if (typeof showToast === "function") {
      showToast("Offer imported into Task Editor. Review and tap Save Task.");
    }
  };

  // Optional: listen for postMessage events if you ever use an external iframe
  window.addEventListener("message", function (event) {
    const data = event.data;
    if (data && data.type === "DEALSCREEN_IMPORT_OFFER" && data.offer) {
      window.importScannerOfferToTask(data.offer);
    }
  });
})();
