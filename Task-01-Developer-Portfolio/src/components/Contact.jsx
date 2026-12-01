import { useState } from 'react'
import { profile } from '../data/profile.js'
import { ArrowIcon } from './Icons.jsx'
import SectionHeading from './SectionHeading.jsx'
import WindowCard from './WindowCard.jsx'

const fieldStyle =
  'mt-2 w-full rounded-lg border border-line bg-bg px-4 py-3 font-sans text-base text-ink aria-[invalid=true]:border-red-500'
const linkRow =
  'flex items-center justify-between gap-4 rounded-xl border border-line bg-surface p-4 transition hover:border-accent'

// WhatsApp links need the country code and number as digits only.
const whatsappNumber = (profile.whatsapp || '').replace(/\D/g, '')
const hasWhatsapp = /^[1-9]\d{7,14}$/.test(whatsappNumber)
const whatsappUrl = `https://wa.me/${whatsappNumber}`

const sendNote = 'This opens WhatsApp. Your message is sent only when you press Send there.'

const fields = [
  {
    name: 'name',
    label: 'Your name',
    maxLength: 80,
    autoComplete: 'name',
    error: 'Please enter your name.',
  },
  { name: 'subject', label: 'Subject', maxLength: 120, error: 'Please enter a subject.' },
  {
    name: 'message',
    label: 'Message',
    maxLength: 1000,
    multiline: true,
    error: 'Please enter your message.',
  },
]

const contactLinks = [
  hasWhatsapp && { label: 'WhatsApp', text: 'Chat with me', url: whatsappUrl },
  { label: 'Email', text: 'Send me an email', url: `mailto:${profile.email}` },
  { label: 'LinkedIn', text: 'Connect with me', url: profile.linkedin },
  { label: 'GitHub', text: 'See my repositories', url: profile.github },
].filter(Boolean)

function Contact() {
  const [errors, setErrors] = useState({})
  const [formStatus, setFormStatus] = useState(sendNote)

  // There is no server: the form prepares a message in the visitor's WhatsApp.
  const handleSubmit = (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const values = {}
    const nextErrors = {}

    for (const { name, error } of fields) {
      values[name] = data.get(name).trim()
      if (!values[name]) nextErrors[name] = error
    }
    setErrors(nextErrors)

    // Move the cursor to the first field that needs attention.
    const firstInvalid = Object.keys(nextErrors)[0]
    if (firstInvalid) {
      setFormStatus(sendNote)
      form.elements.namedItem(firstInvalid).focus()
      return
    }

    if (!hasWhatsapp) {
      setFormStatus('WhatsApp is not available yet. Please contact me through LinkedIn.')
      return
    }

    const text = `Name: ${values.name}\nSubject: ${values.subject}\n\n${values.message}`
    window.open(`${whatsappUrl}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
    setFormStatus('Not sent yet. Press Send in WhatsApp to deliver your message.')
  }

  // Typing clears the error for that field.
  const handleInput = (event) => {
    const { name } = event.target
    setErrors((current) => ({ ...current, [name]: '' }))
    setFormStatus(sendNote)
  }

  // The reset button empties the fields; this clears the messages too.
  const handleReset = () => {
    setErrors({})
    setFormStatus(sendNote)
  }

  return (
    <section id="contact" className="bg-grid border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 lg:grid-cols-2 lg:py-28">
        <div>
          <SectionHeading label="Contact" title="Let's build" accent="together" />
          <p className="mt-6 max-w-md text-lg text-muted">
            Have a project, an opportunity or feedback? Send me a message on WhatsApp.
          </p>

          <ul className="mt-8 space-y-3">
            {contactLinks.map(({ label, text, url }) => (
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
            {/* noValidate turns off browser pop-ups so our own messages are shown. */}
            <form
              noValidate
              onSubmit={handleSubmit}
              onInput={handleInput}
              onReset={handleReset}
              className="space-y-5 p-5 sm:p-6"
            >
              {fields.map(({ name, label, multiline, maxLength, autoComplete }) => {
                const Field = multiline ? 'textarea' : 'input'
                const id = `contact-${name}`

                return (
                  <div key={name}>
                    <label htmlFor={id} className="block font-mono text-sm">
                      {label}
                    </label>
                    <Field
                      id={id}
                      name={name}
                      rows={multiline ? 5 : undefined}
                      maxLength={maxLength}
                      autoComplete={autoComplete}
                      aria-invalid={Boolean(errors[name])}
                      aria-describedby={errors[name] ? `${id}-error` : undefined}
                      className={fieldStyle}
                    />
                    {errors[name] && (
                      <p id={`${id}-error`} className="mt-2 text-sm text-red-600 dark:text-red-400">
                        {errors[name]}
                      </p>
                    )}
                  </div>
                )
              })}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-on-accent transition hover:opacity-90"
                >
                  Send on WhatsApp <ArrowIcon />
                </button>
                <button
                  type="reset"
                  className="cursor-pointer rounded-lg border border-line px-6 py-3 font-semibold transition hover:border-accent hover:text-accent"
                >
                  Reset
                </button>
              </div>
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