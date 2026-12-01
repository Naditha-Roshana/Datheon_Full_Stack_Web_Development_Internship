import { useInView } from '../hooks/useInView.js'

// Fades and slides its content in when it first scrolls into view.
function Reveal({ as = 'div', delay = 0, className = '', children }) {
  const Tag = as
  const [ref, inView] = useInView()

  return (
    <Tag
      ref={ref}
      style={{ '--delay': `${delay}ms` }}
      className={`reveal ${inView ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </Tag>
  )
}

export default Reveal