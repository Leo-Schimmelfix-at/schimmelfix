/* Schimmelfix Kontaktformular
   Schickt die Anfrage an den Make-Webhook und leitet danach auf /danke weiter.
   Ohne JavaScript geht das Formular über action/method direkt an denselben Webhook. */
(function () {
  "use strict";

  var form = document.getElementById("wf-form-Kontaktformular-Schimmelfix");
  if (!form) {
    return;
  }

  var wrapper = form.closest(".w-form");
  var errorBox = wrapper ? wrapper.querySelector(".w-form-fail") : null;
  var button = form.querySelector("[type=submit]");
  var label = button ? button.querySelector(".kontakt-submit-label") || button : null;
  var buttonText = label ? label.textContent : "";
  var sending = false;

  function value(name) {
    var field = form.elements[name];
    return field ? field.value.trim() : "";
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (sending) {
      return;
    }
    sending = true;

    if (errorBox) {
      errorBox.style.display = "none";
    }
    if (button) {
      label.textContent = button.getAttribute("data-wait") || buttonText;
      button.disabled = true;
    }

    var data = new URLSearchParams({
      name: value("Vollst-ndiger-Name"),
      email: value("E-Mail"),
      telefon: value("Telefonnummer"),
      nachricht: value("Nachricht"),
      seite: window.location.href
    });

    fetch(form.action, { method: "POST", body: data })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("Webhook antwortet mit " + response.status);
        }
        window.location.href = "/danke";
      })
      .catch(function () {
        sending = false;
        if (button) {
          label.textContent = buttonText;
          button.disabled = false;
        }
        if (errorBox) {
          errorBox.style.display = "block";
        }
      });
  });
})();
