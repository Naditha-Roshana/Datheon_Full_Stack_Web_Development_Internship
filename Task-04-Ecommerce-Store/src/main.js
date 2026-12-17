import './style.css'

const out = document.querySelector('#out')

async function check() {
  try {
    const response = await fetch('https://fakestoreapi.com/products')
    if (!response.ok) throw new Error(`Server answered ${response.status}`)
    const products = await response.json()

    const categories = [...new Set(products.map((p) => p.category))]
    const first = products[0]

    out.textContent = [
      `Products: ${products.length}`,
      `Categories: ${categories.join(' | ')}`,
      `First product: ${first.title}`,
      `Price: ${first.price}`,
      `Rating: ${JSON.stringify(first.rating)}`,
      `Image: ${first.image}`,
    ].join('\n')
  } catch (error) {
    out.textContent = `Failed: ${error.message}`
  }
}

check()