# Task 01 | Developer Portfolio

**Naditha Roshana** · Datheon Full Stack Web Development Internship, Cohort 2026

A single-page developer portfolio with a header, hero, about, skills, projects and contact sections. Dark and light themes, smooth section navigation and a contact form that opens WhatsApp with the message ready to send.

**Live:** https://datheon-full-stack-web-development-delta.vercel.app/

## Screenshots

![Portfolio hero section](screenshots/home.png)
![Projects section with modal](screenshots/projects.png)

## Architecture

The app is a React single-page application built with Vite. `main.jsx` mounts `App.jsx`, which shows an opening loader and then the one-page layout. The page content comes from plain data files, so the text, skills and projects can be changed without touching the components. Custom hooks handle the theme, the active section, URL routing and scroll-reveal animations. There is no backend: the contact form hands the message to WhatsApp.

```mermaid
flowchart TB
    Visitor(["Visitor's browser"]) --> Vercel["Vercel<br/>static hosting and URL rewrites"]
    Vercel --> App["main.jsx and App.jsx<br/>loader, then the one-page layout"]
    Hooks["hooks<br/>theme, active section, URL routing, in-view"] --> App
    Data[("data<br/>profile.js, skills.js, projects.js")] --> Sections
    App --> Header
    App --> Sections
    subgraph Sections["Page sections (components)"]
        direction LR
        Hero --- About --- Skills --- Projects --- Contact
    end
    Projects --> Modal["ProjectModal"]
    Contact -. "prefilled message" .-> WhatsApp["WhatsApp (wa.me link)"]
```

### Project structure

```text
src/
├── App.jsx            Loader, then the page layout
├── main.jsx           Entry point
├── index.css          Tailwind setup, theme variables
├── animations.css     Reveal, hover and motion styles
├── assets/            Images
├── components/        Header, Hero, About, Skills, Projects, Contact, Footer, and UI parts
├── data/              profile.js, skills.js, projects.js (edit content here)
└── hooks/             useTheme, useActiveSection, useSectionRouting, useInView
```

## Features

- Header, hero, about, resume credentials, skills, projects and contact sections
- Dark and light themes, saved in the browser
- A URL for each section, such as `/skills`, with smooth scrolling
- Opening loader, section intros, scroll reveals and card hover effects
- Interactive project detail modals
- Contact form with validation that opens WhatsApp with the message filled in
- Mobile-first responsive layout with a hamburger menu
- Reduced motion setting is respected

## Tech stack

| Layer | Technology |
| --- | --- |
| UI | React 19, JavaScript (ES6+) |
| Build | Vite 8 with `@vitejs/plugin-react` |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) and custom CSS for animations |
| Fonts | Fontsource: Barlow, Barlow Condensed, JetBrains Mono |
| Code quality | ESLint 10 with React Hooks and React Refresh plugins |
| Hosting | Vercel |

## Run locally

Requires Node.js 22.12 or newer. From this folder:

```bash
npm install
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Check the code with ESLint |
| `npm run build` | Create the production build |
| `npm run preview` | Preview the production build |

## Task specifics

### Customising the content

Edit the files in `src/data/` and the page updates:

- `profile.js`: name, headline, intro, about text, education, contact details and the WhatsApp number (digits only, with the country code)
- `skills.js`: skill groups and the learning list
- `projects.js`: project cards, details shown in the modal and the "more projects" link

### Contact form

There is no backend. When the visitor sends the form, the message is prepared and WhatsApp opens with the text filled in. Nothing is sent until the visitor presses Send in WhatsApp. If no WhatsApp number is set in `profile.js`, the form shows a message asking the visitor to use LinkedIn instead.

### Deployment

Hosted on Vercel with the root directory set to `Task-01-Developer-Portfolio`. The rewrite rule in `vercel.json` sends every section URL (such as `/skills`) to `index.html`, so direct links work.

## Author

**Naditha Roshana**

- [GitHub](https://github.com/Naditha-Roshana)
- [LinkedIn](https://www.linkedin.com/in/naditha-roshana-465045447/)