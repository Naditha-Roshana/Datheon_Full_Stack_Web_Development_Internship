import { useState } from 'react'
import { profile } from '../data/profile.js'
import { ArrowIcon } from './Icons.jsx'
import SectionHeading from './SectionHeading.jsx'
import WindowCard from './WindowCard.jsx'

const field =
  'mt-2 w-full rounded-lg border border-line bg-bg px-4 py-3 font-sans text-base text-ink'
const linkRow =
  'flex items-center justify-between gap-4 rounded-xl border border-line bg-surface p-4 transition hover:border-accent'

const socialLinks = [
  { label: 'LinkedIn', text: 'Connect with me', url: profile.linkedin },
  { label: 'GitHub', text: 'See my repositories', url: profile.github },
]

function Contact() {
  const [copyStatus, setCopyStatus] = useState('')
  const [formStatus, setFormStatus] = useState('')

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopyStatus('Email address copied.')
    } catch {
      setCopyStatus('Copy failed. Please select the address and copy it.')
    }
  }

  // There is no server: the form prepares a message in the visitor's email app.
  const handleSubmit = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = data.get('name').trim()
    const subject = data.get('subject').trim()
    const message = data.get('message').trim()

    if (!name || !subject || !message) {
      setFormStatus('Please fill in all three fields.')
      return
    }

    const body = `${message}\n\nFrom: ${name}`
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setFormStatus('Finish sending in your email app. If nothing opened, copy my email address.')
  }

  return (
    <section id="contact" className="bg-grid border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 lg:grid-cols-2 lg:py-28">
        <div>
          <SectionHeading label="Contact" title="Let's build" accent="together" />
          <p className="mt-6 max-w-md text-lg text-muted">
            Have a project, an opportunity or feedback? Send me a message.
          </p>

          <ul className="mt-8 space-y-3">
            <li className="rounded-xl border border-line bg-surface p-4">
              <p className="font-mono text-xs text-accent">Email</p>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`mailto:${profile.email}`}
                  className="font-semibold break-all hover:text-accent"
                >
                  {profile.email}
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="cursor-pointer rounded-lg border border-line px-4 py-2 text-sm font-semibold transition hover:border-accent hover:text-accent"
                >
                  Copy email
                </button>
              </div>
              <p role="status" className="text-sm text-muted">
                {copyStatus}
              </p>
            </li>

            {socialLinks.map(({ label, text, url }) => (
              <li key={label}>
                <a href={url} target="_blank" rel="noreferrer" className={linkRow}>
                  <span>
                    <span className="block font-mono text-xs text-accent">{label}</span>
                    <span className="font-semibold">{text}</span>
                  </span>
                  <ArrowIcon />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="self-center">
          <WindowCard file="new-message">
            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              <label className="block font-mono text-sm">
                Your name
                <input name="name" autoComplete="name" required maxLength={80} className={field} />
              </label>
              <label className="block font-mono text-sm">
                Subject
                <input name="subject" required maxLength={120} className={field} />
              </label>
              <label className="block font-mono text-sm">
                Message
                <textarea name="message" required rows={5} maxLength={1000} className={field} />
              </label>
              <button
                type="submit"
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-on-accent transition hover:opacity-90"
              >
                Open in email app <ArrowIcon />
              </button>
              <p role="status" className="text-sm text-muted">
                {formStatus}
              </p>
            </form>
          </WindowCard>
        </div>
      </div>
    </section>
  )
}

export default Contact