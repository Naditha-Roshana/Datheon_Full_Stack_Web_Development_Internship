import './style.css'
import { CATEGORIES } from './categories.js'
import { STORAGE_KEY, loadFromLocalStorage, saveToLocalStorage } from './storage.js'

// ---------- State ----------
let tasks = loadFromLocalStorage()

// ---------- Page elements ----------
const form = document.querySelector('#task-form')
const titleInput = document.querySelector('#task-title')
const categoryInput = document.querySelector('#task-category')
const dueInput = document.querySelector('#task-due')
const formError = document.querySelector('#form-error')
const list = document.querySelector('#task-list')
const emptyState = document.querySelector('#empty-state')
const summary = document.querySelector('#summary')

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

// ---------- Drawing the page ----------
// Text is added with textContent, so nothing a visitor types can run as code.
function createTaskElement(task) {
  const item = createElement('li', 'task')
  item.dataset.id = task.id
  item.dataset.category = task.category

  const check = createElement('label', 'check')
  const checkbox = document.createElement('input')
  checkbox.type = 'checkbox'
  checkbox.checked = task.completed
  const box = createElement('span', 'box')
  box.setAttribute('aria-hidden', 'true')
  const hint = createElement('span', 'sr-only', `Mark "${task.title}" as completed`)
  check.append(checkbox, box, hint)

  const body = createElement('div', 'task-body')
  const meta = createElement('p', 'task-meta')
  meta.append(createElement('span', 'tag', CATEGORIES[task.category]))
  if (task.due) {
    const time = createElement('time', '', `Due ${formatDue(task.due)}`)
    time.dateTime = task.due
    meta.append(time)
  }
  body.append(createElement('p', 'task-title', task.title), meta)

  item.append(check, body)
  return item
}

function updateSummary() {
  const completed = tasks.filter((task) => task.completed).length
  summary.textContent = `${tasks.length - completed} active / ${completed} completed`
}

function render() {
  list.replaceChildren(...tasks.map(createTaskElement))
  emptyState.hidden = tasks.length > 0
  updateSummary()
}

// ---------- Events ----------
form.addEventListener('submit', (event) => {
  event.preventDefault()

  const title = titleInput.value.trim()
  if (!title) {
    showError('Please enter a task title.', true)
    return
  }

  clearError()
  tasks.unshift({
    id: createId(),
    title,
    category: Object.hasOwn(CATEGORIES, categoryInput.value) ? categoryInput.value : 'work',
    due: dueInput.value,
    completed: false,
  })
  save()
  render()

  titleInput.value = ''
  dueInput.value = ''
  titleInput.focus()
})

titleInput.addEventListener('input', clearError)

// One listener handles every checkbox in the list.
list.addEventListener('change', (event) => {
  const checkbox = event.target
  if (!checkbox.matches('input[type="checkbox"]')) return

  const task = tasks.find((item) => item.id === checkbox.closest('.task').dataset.id)
  if (!task) return

  task.completed = checkbox.checked
  save()
  updateSummary()
})

// Keeps two open tabs in step with each other.
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY || event.key === null) {
    tasks = loadFromLocalStorage()
    render()
  }
})

render()