const workspace = document.getElementById('workspace');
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
