// Copy buttons for the install command. Without this script the command is still selectable.
for (const button of document.querySelectorAll(".copy")) {
  const code = button.parentElement.querySelector("code");
  let reset;
  button.hidden = false;
  button.setAttribute("aria-live", "polite");
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = "Copied";
      button.dataset.done = "";
    } catch {
      // No clipboard access: select the command so it can be copied by hand.
      getSelection().selectAllChildren(code);
      button.textContent = "Press ⌘C";
    }
    clearTimeout(reset);
    reset = setTimeout(() => {
      button.textContent = "Copy";
      delete button.dataset.done;
    }, 2000);
  });
}
