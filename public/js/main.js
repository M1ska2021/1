document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) {
    return;
  }

  if (form.classList.contains("js-confirm-delete")) {
    const message =
      form.dataset.confirm || "Are you sure you want to delete this item?";
    if (!window.confirm(message)) {
      event.preventDefault();
    }
  }
});
