# Task Manager

Task 02 of the Datheon Full Stack Web Development Internship, Cohort 2026.

A task management app with categories, due dates, filters and search. It runs entirely in the browser: there is no server, and your tasks are saved with the `localStorage` API.

## Features

- Add tasks with a title, a category (Work, Personal or Study) and an optional due date
- Edit and delete tasks, with the edit form opening in place
- Mark tasks as completed, with a counter showing active and completed totals
- Filter by All, Active or Completed
- Search tasks by title or category
- Tasks stay saved after the page is reloaded
- Task animations: new tasks slide in, a line draws through completed titles and deleted tasks slide away
- Responsive layout that works from small phones to desktops
- Dark and light colours that follow the device setting
- Keyboard friendly: Enter saves, Esc cancels an edit, focus is moved sensibly after each action
- Reduced motion setting is respected

## Tech stack

JavaScript (ES6+ modules), HTML5, CSS3 and the `localStorage` API. Vite is used for the development server and the build. There are no runtime dependencies.

## Run locally

Requires Node.js 22.12 or newer. From this folder:

```bash
npm install
npm run dev
```

| Command           | Purpose                      |
| ----------------- | ---------------------------- |
| `npm run dev`     | Start the development server |
| `npm run build`   | Create the production build  |
| `npm run preview` | Preview the production build |

## How it works

- The task list is a plain array in memory. Every change calls `saveToLocalStorage()`, and the array is restored with `loadFromLocalStorage()` when the page opens.
- Saved data is checked when it is loaded, so damaged or edited storage cannot break the page.
- The page is drawn with DOM methods and `textContent`, so text typed by a visitor is never run as code.
- If the browser blocks storage (for example in some private windows), the app still works and shows a warning that tasks will not be kept.
- Two open tabs stay in step through the `storage` event.

Search was chosen instead of drag-and-drop reordering as the extra feature.

## Project structure

```text
index.html          Page structure
public/             Favicon
src/
  main.js           App logic: add, edit, delete, filter, search
  storage.js        saveToLocalStorage and loadFromLocalStorage
  categories.js     The task categories
  style.css         Styling, themes and animations
```

## Deployment

Hosted on Vercel with the root directory set to `Task-02-Task-Manager` and the Vite preset.

## Author

Naditha Roshana

- [GitHub](https://github.com/Naditha-Roshana)
- [LinkedIn](https://www.linkedin.com/in/naditha-roshana-465045447/)