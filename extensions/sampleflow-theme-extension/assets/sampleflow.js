(function () {
  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function initSampleFlowBlock(root) {
    if (root.dataset.sfInitialized === "true") return;
    root.dataset.sfInitialized = "true";

    var openBtn = root.querySelector("[data-sf-open]");
    var modal = root.querySelector("[data-sf-modal]");
    var closeBtn = root.querySelector("[data-sf-close]");
    var form = root.querySelector("[data-sf-form]");
    var successBox = root.querySelector("[data-sf-success]");

    if (!openBtn || !modal || !form || !successBox) return;

    function clearErrors() {
      var errors = form.querySelectorAll("[data-sf-error]");
      errors.forEach(function (el) {
        el.textContent = "";
      });
    }

    function setError(fieldName, message) {
      var el = form.querySelector('[data-sf-error="' + fieldName + '"]');
      if (el) el.textContent = message;
    }

    function openModal() {
      form.reset();
      clearErrors();
      successBox.classList.remove("is-visible");
      form.style.display = "flex";
      modal.classList.add("is-open");
    }

    function closeModal() {
      modal.classList.remove("is-open");
    }

    openBtn.addEventListener("click", openModal);

    if (closeBtn) {
      closeBtn.addEventListener("click", closeModal);
    }

    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && modal.classList.contains("is-open")) {
        closeModal();
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearErrors();

      var formData = new FormData(form);
      var name = String(formData.get("customerName") || "").trim();
      var email = String(formData.get("email") || "").trim();
      var address = String(formData.get("address") || "").trim();
      var qty = Number(formData.get("quantity") || 0);

      var isValid = true;

      if (!name) {
        setError("customerName", "Customer name is required.");
        isValid = false;
      }

      if (!email) {
        setError("email", "Email address is required.");
        isValid = false;
      } else if (!EMAIL_REGEX.test(email)) {
        setError("email", "Please enter a valid email address.");
        isValid = false;
      }

      if (!address) {
        setError("address", "Shipping address is required.");
        isValid = false;
      }

      if (!qty || qty < 1) {
        setError("quantity", "Quantity must be at least 1.");
        isValid = false;
      }

      if (!isValid) return;

      form.style.display = "none";
      successBox.classList.add("is-visible");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-sf-block]").forEach(initSampleFlowBlock);
  });
})();
