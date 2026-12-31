(function () {
  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function initSampleFlowBlock(root) {
    if (root.dataset.sfInitialized === "true") return;
    root.dataset.sfInitialized = "true";

    var openBtn = root.querySelector("[data-sf-open]");
    var modal = root.querySelector("[data-sf-modal]");
    var closeBtn = root.querySelector("[data-sf-close]");
    var form = root.querySelector("[data-sf-form]");
    var submitBtn = root.querySelector("[data-sf-submit]");
    var successBox = root.querySelector("[data-sf-success]");
    var isSubmitting = false;

    if (!openBtn || !modal || !form || !successBox) return;

    var productIdInput = form.querySelector('input[name="productId"]');
    var productId = productIdInput ? String(productIdInput.value || "").trim() : "";

    if (productId) {
      fetch("/apps/sampleflow/config?productId=" + encodeURIComponent(productId))
        .then(function (res) {
          return res.ok ? res.json() : null;
        })
        .then(function (cfg) {
          if (!cfg) return;
          if (cfg.enabled === false) {
            root.style.display = "none";
            return;
          }
          var qtyInput = form.querySelector('input[name="quantity"]');
          if (qtyInput && cfg.maxQuantity) {
            qtyInput.max = String(cfg.maxQuantity);
          }
          var s = cfg.settings;
          if (!s) return;
          if (s.buttonText) openBtn.textContent = s.buttonText;
          if (s.buttonBgColor) openBtn.style.backgroundColor = s.buttonBgColor;
          if (s.buttonTextColor) openBtn.style.color = s.buttonTextColor;
          if (s.submitButtonText && submitBtn) {
            submitBtn.textContent = s.submitButtonText;
          }
          if (s.successMessage) successBox.textContent = s.successMessage;
          var modalTitle = modal.querySelector(".sf-ext-modal-title");
          if (modalTitle && s.popupHeading) {
            modalTitle.textContent = s.popupHeading;
          }
          var modalBox = modal.querySelector(".sf-ext-modal");
          if (modalBox && s.popupBgColor) {
            modalBox.style.backgroundColor = s.popupBgColor;
          }
          if (modalBox && typeof s.popupBorderRadius === "number") {
            modalBox.style.borderRadius = s.popupBorderRadius + "px";
          }
          if (closeBtn && s.showCloseButton === false) {
            closeBtn.style.display = "none";
          }
          var msgField = form.querySelector('textarea[name="message"]');
          if (msgField && msgField.parentElement && s.showCustomerMessage === false) {
            msgField.parentElement.style.display = "none";
          }
        })
        .catch(function () {});
    }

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

    function setSubmitting(next) {
      isSubmitting = next;
      if (submitBtn) {
        submitBtn.disabled = next;
        submitBtn.textContent = next
          ? "Submitting..."
          : "Submit Sample Request";
      }
    }

    function openModal() {
      form.reset();
      clearErrors();
      setSubmitting(false);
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
      if (isSubmitting) return;
      clearErrors();

      var formData = new FormData(form);
      var productId = String(formData.get("productId") || "").trim();
      var productTitle = String(formData.get("productTitle") || "").trim();
      var variant = String(formData.get("variant") || "Default").trim();
      var name = String(formData.get("customerName") || "").trim();
      var email = String(formData.get("email") || "").trim();
      var phone = String(formData.get("phone") || "").trim();
      var address = String(formData.get("address") || "").trim();
      var message = String(formData.get("message") || "").trim();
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

      setSubmitting(true);

      fetch("/apps/sampleflow/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: productId,
          productTitle: productTitle,
          variant: variant,
          quantity: qty,
          customerName: name,
          email: email,
          phone: phone,
          address: address,
          message: message,
        }),
      })
        .then(function (res) {
          return res
            .json()
            .catch(function () {
              return {};
            })
            .then(function (data) {
              if (!res.ok) {
                throw new Error(
                  data.error || "Unable to submit your sample request.",
                );
              }
              return data;
            });
        })
        .then(function () {
          form.style.display = "none";
          successBox.classList.add("is-visible");
        })
        .catch(function (err) {
          setError(
            "form",
            err && err.message
              ? err.message
              : "Something went wrong. Please try again.",
          );
        })
        .finally(function () {
          setSubmitting(false);
        });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-sf-block]").forEach(initSampleFlowBlock);
  });
})();
