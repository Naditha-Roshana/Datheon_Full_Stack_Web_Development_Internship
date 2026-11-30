import { profile } from '../data/profile.js'

const year = new Date().getFullYear()

function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-center text-sm text-muted sm:flex-row">
        <p>
          &copy; {year} {profile.name}. Built with React, Vite and Tailwind CSS.
        </p>
        <a href="#home" className="font-semibold transition hover:text-accent">
          Back to top &uarr;
        </a>
      </div>
    </footer>
  )
}

export default Footer