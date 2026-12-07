import './style.css'

// DESIGN PREVIEW: these buttons only let you look at every state and sky.
// All of this is replaced by the real app in Stage 3.
const panels = ['state-idle', 'state-loading', 'state-error', 'weather'].map((id) =>
  document.getElementById(id),
)

for (const button of document.querySelectorAll('[data-show]')) {
  button.addEventListener('click', () => {
    for (const panel of panels) panel.hidden = panel.id !== button.dataset.show
  })
}

for (const button of document.querySelectorAll('[data-sky]')) {
  button.addEventListener('click', () => {
    document.body.dataset.sky = button.dataset.sky
  })
}