// Small safety checks shared by the whole store.

// Product photos may only come from FakeStoreAPI itself.
const IMAGE_HOST = 'fakestoreapi.com'

// Returns a clean https link to a FakeStoreAPI image, or '' if the link is anything else.
// It is used for API data AND for saved carts, because anyone can edit what is stored in their own browser.
export function safeImageUrl(value) {
  if (typeof value !== 'string' || value.length > 300) return ''
  try {
    const url = new URL(value)
    const clean = url.protocol === 'https:' && url.hostname === IMAGE_HOST && url.port === '' && !url.username && !url.password
    return clean ? url.href : ''
  } catch {
    return ''
  }
}