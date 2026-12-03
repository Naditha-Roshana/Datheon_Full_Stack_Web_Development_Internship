import './style.css'
import { CATEGORIES } from './categories.js'
import { STORAGE_KEY, loadFromLocalStorage, saveToLocalStorage } from './storage.js'

// ---------- State ----------
let tasks = loadFromLocalStorage()
let editingId = null // id of the task being edited, if any

// ---------- Page elements ----------
const form = document.querySelector('#task-form')
const titleInput = document.querySelector('#task-title')
const categoryInput = document.querySelector('#task-category')
const dueInput = document.querySelector('#task-due')
const formError = document.querySelector('#form-error')
const list = document.querySelector('#task-list')
const emptyState = document.querySelector('#empty-state')
const summary = document.querySelector('#summary')

const ICON_PATHS = {
  edit: 'M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4',
  delete: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v6M14 11v6',
}
const LEAVE_MS = 250 // keep in step with the task-out animation in style.css

// ---------- Helpers ----------
function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function createElement(tag, className, text) {
  const element = document.createElement(tag)
  if (className) element.className = className
  if (text) element.textContent = text
  return element
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// "2026-12-10" -> "10 Dec 2026"
function formatDue(due) {
  const [year, month, day] = due.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  if (Number.isNaN(date.getTime())) return due
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function showError(message, invalid = false) {
  formError.textContent = message
  if (invalid) {
    titleInput.setAttribute('aria-invalid', 'true')
    titleInput.focus()
  }
}

function clearError() {
  formError.textContent = ''
  titleInput.removeAttribute('aria-invalid')
}

function save() {
  if (!saveToLocalStorage(tasks)) {
    showError('Your browser blocked saving. Tasks will be lost when you close this page.')
  }
}

function findTaskElement(id) {
  return list.querySelector(`[data-id="${CSS.escape(id)}"]`)
}

// ---------- Drawing the page ----------
// Text is added with textContent, so nothing a visitor types can run as code.
function createIconButton(kind, label) {
  const button = createElement('button', kind === 'delete' ? 'icon-btn danger delete-btn' : 'icon-btn edit-btn')
  button.type = 'button'
  button.setAttribute('aria-label', label)

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', ICON_PATHS[kind])
  svg.append(path)
  button.append(svg)
  return button
}

function createTaskElement(task, isNew) {
  const item = createElement('li', isNew ? 'task is-new' : 'task')
  item.dataset.id = task.id
  item.dataset.category = task.category

  if (task.id === editingId) {
    item.classList.add('is-editing')
    item.append(createEditForm(task))
    return item
  }

  const check = createElement('label', 'check')
  const checkbox = document.createElement('input')
  checkbox.type = 'checkbox'
  checkbox.checked = task.completed
  const box = createElement('span', 'box')
  box.setAttribute('aria-hidden', 'true')
  const hint = createElement('span', 'sr-only', `Mark "${task.title}" as completed`)
  check.append(checkbox, box, hint)

  const body = createElement('div', 'task-body')
  const title = createElement('p', 'task-title')
  title.append(createElement('span', 'task-text', task.title))
  const meta = createElement('p', 'task-meta')
  meta.append(createElement('span', 'tag', CATEGORIES[task.category]))
  if (task.due) {
    const time = createElement('time', '', `Due ${formatDue(task.due)}`)
    time.dateTime = task.due
    meta.append(time)
  }
  body.append(title, meta)

  const actions = createElement('div', 'actions')
  actions.append(
    createIconButton('edit', `Edit "${task.title}"`),
    createIconButton('delete', `Delete "${task.title}"`),
  )

  item.append(check, body, actions)
  return item
}

function createEditForm(task) {
  const editForm = createElement('form', 'edit-form')
  editForm.noValidate = true

  const title = createElement('input', 'edit-title')
  title.type = 'text'
  title.maxLength = 120
  title.value = task.title
  title.autocomplete = 'off'
  title.setAttribute('aria-label', 'Task title')

  const category = createElement('select', 'edit-category')
  category.setAttribute('aria-label', 'Category')
  for (const [value, label] of Object.entries(CATEGORIES)) {
    category.append(new Option(label, value))
  }
  category.value = task.category

  const due = createElement('input', 'edit-due')
  due.type = 'date'
  due.value = task.due
  due.setAttribute('aria-label', 'Due date (optional)')

  const error = createElement('p', 'error')
  error.setAttribute('role', 'alert')

  const saveButton = createElement('button', 'btn', 'Save')
  saveButton.type = 'submit'
  const cancelButton = createElement('button', 'btn btn-ghost cancel-btn', 'Cancel')
  cancelButton.type = 'button'
  const actions = createElement('div', 'edit-actions')
  actions.append(saveButton, cancelButton)

  editForm.append(title, category, due, error, actions)
  return editForm
}

function updateSummary() {
  const completed = tasks.filter((task) => task.completed).length
  summary.textContent = `${tasks.length - completed} active / ${completed} completed`
}

function render(newId = null) {
  list.replaceChildren(...tasks.map((task) => createTaskElement(task, task.id === newId)))
  emptyState.hidden = tasks.length > 0
  updateSummary()
}

// ---------- Adding ----------
form.addEventListener('submit', (event) => {
  event.preventDefault()

  const title = titleInput.value.trim()
  if (!title) {
    showError('Please enter a task title.', true)
    return
  }

  clearError()
  editingId = null
  const task = {
    id: createId(),
    title,
    category: Object.hasOwn(CATEGORIES, categoryInput.value) ? categoryInput.value : 'work',
    due: dueInput.value,
    completed: false,
  }
  tasks.unshift(task)
  save()
  render(task.id)

  titleInput.value = ''
  dueInput.value = ''
  titleInput.focus()
})

titleInput.addEventListener('input', clearError)

// ---------- Completing ----------
// One listener handles every checkbox in the list.
list.addEventListener('change', (event) => {
  const checkbox = event.target
  if (!checkbox.matches('input[type="checkbox"]')) return

  const item = checkbox.closest('.task')
  const task = tasks.find((entry) => entry.id === item.dataset.id)
  if (!task) return

  task.completed = checkbox.checked
  save()
  updateSummary()

  if (task.completed) {
    item.classList.add('just-completed')
    setTimeout(() => item.classList.remove('just-completed'), 400)
  }
})

// ---------- Editing ----------
function startEdit(id) {
  editingId = id
  render()
  const input = findTaskElement(id)?.querySelector('.edit-title')
  input?.focus()
  input?.select()
}

function stopEdit(id) {
  editingId = null
  render()
  findTaskElement(id)?.querySelector('.edit-btn')?.focus()
}

function saveEdit(editForm) {
  const id = editForm.closest('.task').dataset.id
  const task = tasks.find((entry) => entry.id === id)
  const titleField = editForm.querySelector('.edit-title')
  const title = titleField.value.trim()

  if (!title) {
    editForm.querySelector('.error').textContent = 'Please enter a task title.'
    titleField.setAttribute('aria-invalid', 'true')
    titleField.focus()
    return
  }

  if (task) {
    const category = editForm.querySelector('.edit-category').value
    task.title = title
    task.category = Object.hasOwn(CATEGORIES, category) ? category : task.category
    task.due = editForm.querySelector('.edit-due').value
    save()
  }
  stopEdit(id)
}

list.addEventListener('submit', (event) => {
  if (!event.target.matches('.edit-form')) return
  event.preventDefault()
  saveEdit(event.target)
})

list.addEventListener('input', (event) => {
  if (!event.target.matches('.edit-title')) return
  event.target.removeAttribute('aria-invalid')
  event.target.closest('.edit-form').querySelector('.error').textContent = ''
})

list.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && event.target.closest('.edit-form')) {
    stopEdit(event.target.closest('.task').dataset.id)
  }
})

// ---------- Deleting ----------
function deleteTask(item) {
  if (item.classList.contains('is-leaving')) return

  const id = item.dataset.id
  const index = tasks.findIndex((task) => task.id === id)
  if (index === -1) return

  const remove = () => {
    tasks = tasks.filter((task) => task.id !== id)
    save()
    render()

    // Move focus to the next task, the previous one, or the form.
    const items = list.querySelectorAll('.task')
    const next = items[index] ?? items[index - 1]
    const target = next?.querySelector('.delete-btn') ?? titleInput
    target.focus()
  }

  if (prefersReducedMotion()) {
    remove()
    return
  }

  item.style.setProperty('--h', `${item.offsetHeight}px`)
  item.classList.add('is-leaving')
  setTimeout(remove, LEAVE_MS)
}

// ---------- Buttons inside the list ----------
list.addEventListener('click', (event) => {
  const button = event.target.closest('button')
  if (!button) return

  const item = button.closest('.task')
  if (button.classList.contains('edit-btn')) startEdit(item.dataset.id)
  else if (button.classList.contains('delete-btn')) deleteTask(item)
  else if (button.classList.contains('cancel-btn')) stopEdit(item.dataset.id)
})

// ---------- Other tabs ----------
// Keeps two open tabs in step with each other.
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY || event.key === null) {
    tasks = loadFromLocalStorage()
    editingId = null
    render()
  }
})

render()