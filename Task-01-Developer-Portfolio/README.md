# Naditha Roshana | Developer Portfolio

Task 01 of the Datheon Full Stack Web Development Internship, Cohort 2026.

**Live site:** https://datheon-full-stack-web-development-delta.vercel.app/

## Features

- Header and hero, about me, resume credentials, skills, projects and contact
- Dark and light themes, saved in the browser
- A URL for each section, such as `/skills`, with smooth scrolling
- Opening loader, section intros, scroll reveals and card hover effects
- Reduced motion setting is respected
- Mobile-first responsive layout with a hamburger menu
- Interactive project detail modals
- Contact form with validation that opens WhatsApp with the message filled in

## Tech stack

React, Vite, Tailwind CSS and JavaScript (ES6+)

## Run locally

Requires Node.js 22.12 or newer. From this folder:

```bash
npm install
npm run dev
```

| Command           | Purpose                       |
| ----------------- | ----------------------------- |
| `npm run dev`     | Start the development server  |
| `npm run lint`    | Check the code                |
| `npm run build`   | Create the production build   |
| `npm run preview` | Preview the production build  |

## Project structure

```text
src/
  assets/       Images
  components/   Page sections and UI parts
  data/         Profile, skills and project content
  hooks/        Theme, navigation and scroll behaviour
```

## Deployment

Hosted on Vercel with the root directory set to `Task-01-Developer-Portfolio`.
`vercel.json` lets section URLs open directly.

## Contact form

There is no backend. The visitor sends the prepared message from WhatsApp.

## Author

Naditha Roshana

- [GitHub](https://github.com/Naditha-Roshana)
- [LinkedIn](https://www.linkedin.com/in/naditha-roshana-465045447/)