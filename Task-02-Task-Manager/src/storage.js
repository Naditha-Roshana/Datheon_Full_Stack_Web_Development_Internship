import { CATEGORIES } from './categories.js'

export const STORAGE_KEY = 'task-manager.tasks'

// Saves the whole task list. Returns false if the browser refuses to store it.
export function saveToLocalStorage(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
    return true
  } catch {
    return false
  }
}

function isValidTask(task) {
  return (
    task !== null &&
    typeof task === 'object' &&
    typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    task.title.trim() !== '' &&
    Object.hasOwn(CATEGORIES, task.category) &&
    typeof task.completed === 'boolean' &&
    (task.due === '' || /^\d{4}-\d{2}-\d{2}$/.test(task.due))
  )
}

// Loads saved tasks. Missing, damaged or blocked storage gives an empty list.
export function loadFromLocalStorage() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved.filter(isValidTask) : []
  } catch {
    return []
  }
}