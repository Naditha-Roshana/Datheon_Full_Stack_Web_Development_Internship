import { useTheme } from './hooks/useTheme.js'

// Temporary preview to test the design system. Stage 3 replaces this.
function App() {
  const { theme, toggleTheme } = useTheme()

  return (
    <main className="bg-grid flex min-h-screen items-center justify-center p-6">
      <section className="w-full max-w-xl overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex items-center gap-2 border-b border-line px-5 py-3">
          <span className="size-3 rounded-full bg-red-500" />
          <span className="size-3 rounded-full bg-yellow-400" />
          <span className="size-3 rounded-full bg-green-500" />
          <span className="ml-3 font-mono text-xs text-muted">theme-check.jsx</span>
        </div>

        <div className="space-y-5 p-6 sm:p-8">
          <h1 className="font-display text-6xl leading-[0.9] font-extrabold uppercase italic sm:text-7xl">
            Design
            <span className="block text-accent">system ready</span>
          </h1>
          <p className="text-muted">
            Tailwind, theme colours and fonts are connected.
          </p>
          <p className="font-mono text-sm">
            current theme: <span className="text-accent">{theme}</span>
          </p>
          <button
            type="button"
            onClick={toggleTheme}
            className="cursor-pointer rounded-lg bg-accent px-5 py-3 font-semibold text-on-accent transition hover:opacity-90"
          >
            Switch to {theme === 'dark' ? 'light' : 'dark'} theme
          </button>
        </div>
      </section>
    </main>
  )
}

export default App