// The animated weather behind the card: glowing sun, stars, drifting clouds, rain, snow, fog and lightning.
// This file only creates the elements. style.css does all the moving (see "Weather scenes").

const scene = document.getElementById('scene')

const random = (min, max) => min + Math.random() * (max - min)

// A new element. The values in "vars" become CSS custom properties such as --x or --delay.
function make(tag, className, vars = {}) {
  const element = document.createElement(tag)
  element.className = className
  for (const [name, value] of Object.entries(vars)) element.style.setProperty(name, value)
  return element
}

// A negative delay starts the animation part-way through, so everything is already spread out on screen.
const head = (seconds) => `${(-random(0, seconds)).toFixed(2)}s`

// How many raindrops or snowflakes for light, medium and heavy weather.
const DROPS = [22, 38, 60]
const FLAKES = [18, 32, 50]

const BUILDERS = {
  sun: () => [make('i', 'sun-glow'), make('i', 'sun-rays')],

  stars: () => [
    make('i', 'moon-glow'),
    ...Array.from({ length: 36 }, () => {
      const seconds = random(2, 5)
      return make('i', 'star', {
        '--x': `${random(0, 100).toFixed(1)}%`,
        '--y': `${random(0, 100).toFixed(1)}%`,
        '--r': `${random(1, 2.6).toFixed(1)}px`,
        '--d': `${seconds.toFixed(1)}s`,
        '--delay': head(seconds),
      })
    }),
    make('i', 'shooting', { '--delay': `${random(2, 9).toFixed(1)}s` }),
  ],

  clouds: (count) =>
    Array.from({ length: count }, (_, i) => {
      const seconds = random(45, 80)
      return make('i', 'cloud', {
        '--y': `${(8 + i * (68 / count) + random(-4, 4)).toFixed(1)}%`,
        '--wf': random(0.45, 0.7).toFixed(2), // cloud width as a fraction of the card
        '--o': random(0.35, 0.55).toFixed(2),
        '--d': `${seconds.toFixed(0)}s`,
        '--delay': head(seconds),
      })
    }),

  rain: (amount) =>
    Array.from({ length: DROPS[amount - 1] }, () => {
      const seconds = [random(1.3, 2.2), random(0.9, 1.5), random(0.6, 1)][amount - 1]
      return make('i', 'drop', {
        '--x': `${random(0, 100).toFixed(1)}%`,
        '--len': `${random(10, 16 + amount * 4).toFixed(0)}px`,
        '--o': random(0.25, 0.6).toFixed(2),
        '--d': `${seconds.toFixed(2)}s`,
        '--delay': head(seconds),
      })
    }),

  snow: (amount) =>
    Array.from({ length: FLAKES[amount - 1] }, () => {
      const seconds = [random(9, 14), random(7, 11), random(5, 8)][amount - 1]
      return make('i', 'flake', {
        '--x': `${random(0, 100).toFixed(1)}%`,
        '--r': `${random(2, 5.5).toFixed(1)}px`,
        '--o': random(0.5, 0.95).toFixed(2),
        '--d': `${seconds.toFixed(1)}s`,
        '--sway': `${random(2.5, 4.5).toFixed(1)}s`,
        '--delay': head(seconds),
      })
    }),

  mist: () =>
    [8, 36, 62].map((y, i) => {
      const seconds = 26 + i * 13
      return make('i', 'fog', { '--y': `${y}%`, '--d': `${seconds}s`, '--delay': head(seconds) })
    }),

  lightning: () => {
    const x = `${random(15, 80).toFixed(0)}%`
    return [make('i', 'flash', { '--x': x, '--delay': head(8) }), make('i', 'bolt', { '--x': x, '--delay': head(8) })]
  },
}

// Replaces whatever is playing with the layers for a new report, for example
// [{ type: 'clouds', amount: 2 }, { type: 'rain', amount: 3 }]
export function renderScene(layers) {
  scene.replaceChildren(
    ...layers.map(({ type, amount }) => {
      const wrapper = make('div', `layer layer-${type}`)
      wrapper.append(...BUILDERS[type](amount))
      return wrapper
    }),
  )
  scene.dataset.effects = layers.map((item) => item.type).join(' ')
}