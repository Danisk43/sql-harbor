const workspace = document.getElementById('workspace');
if (workspace) {
  const buttons = [...workspace.querySelectorAll('[data-panel]')];
  const panels = [...workspace.querySelectorAll('[data-pane]')];

  function activate(name) {
    for (const button of buttons) {
      if (button.dataset.panel === name) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
    for (const panel of panels) panel.classList.toggle('selected', panel.dataset.pane === name);
  }

  for (const button of buttons) button.addEventListener('click', () => activate(button.dataset.panel));
  activate('query');
}

for (const [openId, dialogId, closeId] of [
  ['help-open', 'help-dialog', 'help-close'],
  ['overview-open', 'overview-dialog', 'overview-close'],
  ['guide-open', 'guide-dialog', 'guide-close']
]) {
  const openBtn = document.getElementById(openId);
  const dialog = document.getElementById(dialogId);
  const closeBtn = document.getElementById(closeId);
  if (openBtn && dialog) {
    openBtn.addEventListener('click', () => dialog.showModal());
    closeBtn?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  }
}
