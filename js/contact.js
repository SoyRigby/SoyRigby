(function () {
  "use strict";

  var form = document.querySelector("form.form");
  if (!form) return;

  var status = form.querySelector(".form__status");
  var submit = form.querySelector(".form__submit");

  function showStatus(message, isError) {
    if (!status) return;
    status.textContent = message;
    status.hidden = false;
    status.classList.toggle("form__status--error", !!isError);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var data = Object.fromEntries(new FormData(form).entries());

    submit.disabled = true;
    showStatus("Enviando…", false);

    fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
      .then(function (res) {
        return res.json().then(function (body) {
          return { ok: res.ok, body: body };
        });
      })
      .then(function (result) {
        if (result.ok) {
          form.reset();
          showStatus("¡Gracias! Tu mensaje fue enviado.", false);
        } else {
          showStatus(result.body.error || "Ocurrió un error.", true);
        }
      })
      .catch(function () {
        showStatus("No se pudo conectar. Intenta de nuevo.", true);
      })
      .finally(function () {
        submit.disabled = false;
        // Reset the Turnstile widget so a new token is issued for the next try.
        if (window.turnstile) window.turnstile.reset();
      });
  });
})();
