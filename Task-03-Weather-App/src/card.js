import { renderScene } from './scene.js'
import { describeCondition, localTime, placeDetail, placeName, readings, summarizeForecast } from './weather.js'

const byId = (id) => document.getElementById(id)

const placeTitle = byId('place-name')
const placeMeta = byId('place-meta')
const icon = byId('current-icon').querySelector('use')
const tempValue = byId('temp-value')
const condition = byId('condition')
const forecastTitle = byId('forecast-title')
const forecastList = byId('forecast')

const SVG = 'http://www.w3.org/2000/svg'

// The sky colours come from the data-sky attribute on <body>. See the "sky" rules in style.css.
export function setSky(sky) {
  document.body.dataset.sky = sky
}

// Shows one number with a small unit after it, for example 74 + "%".
function setMetric(id, value, unit) {
  const nodes = [value]
  if (value !== '–') {
    const small = document.createElement('span')
    small.textContent = unit
    nodes.push(small)
  }
  byId(id).replaceChildren(...nodes)
}

// One element with a class and some text, for example text('p', 'day-name', 'Tue')
function text(tag, className, content) {
  const element = document.createElement(tag)
  element.className = className
  element.textContent = content
  return element
}

// A temperature for screen readers ("High 31°") that looks like plain "31°" on screen.
function temperature(className, label, value) {
  const element = text('span', className, `${value}°`)
  element.prepend(text('span', 'sr-only', `${label} `))
  return element
}

// One forecast card: day, icon, condition, high and low.
function dayCard(day) {
  const item = document.createElement('li')
  item.className = 'day'

  const name = text('p', 'day-name', '')
  const time = text('time', '', day.label)
  time.dateTime = day.key
  name.append(time)

  const picture = document.createElementNS(SVG, 'svg')
  picture.setAttribute('class', 'icon')
  picture.setAttribute('aria-hidden', 'true')
  const use = document.createElementNS(SVG, 'use')
  use.setAttribute('href', `#i-${day.icon}`)
  picture.append(use)

  const summary = text('p', 'day-condition', day.text)
  if (day.rainChance >= 20) summary.append(text('span', '', `${day.rainChance}% chance`))

  const temps = text('p', 'day-temps', '')
  temps.append(temperature('hi', 'High', day.high), ' ', temperature('lo', 'Low', day.low))

  item.append(name, picture, summary, temps)
  return item
}

// Builds the 5 cards. If OpenWeather sent no usable forecast, the whole section is hidden.
function renderForecast(days) {
  forecastTitle.hidden = forecastList.hidden = days.length === 0
  forecastList.replaceChildren(...days.map(dayCard))
}

// Fills the weather card and changes the sky. Returns what a screen reader should hear.
export function renderCard({ place, current, forecast }) {
  const look = describeCondition(current)
  const values = readings(current)
  const name = placeName(place)

  placeTitle.textContent = name
  placeMeta.textContent = [placeDetail(place), localTime(current.timezone)].filter(Boolean).join(' · ')

  icon.setAttribute('href', `#i-${look.icon}`)
  tempValue.textContent = values.temp
  condition.textContent = look.text

  setMetric('m-humidity', values.humidity, '%')
  setMetric('m-wind', values.wind, `m/s ${values.windDirection}`.trim())
  setMetric('m-pressure', values.pressure, 'hPa')
  setMetric('m-feels', values.feelsLike, '°C')

  setSky(look.sky)
  renderScene(look.scene)
  renderForecast(summarizeForecast({ forecast, current }))
  return { name, summary: `${values.temp}°C, ${look.text}` }
}