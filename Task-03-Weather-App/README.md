# Weather Telemetry

A real-time weather dashboard. Search any city in the world and see its current conditions and a 5-day forecast, with an animated sky that matches the weather.

Built for **Task 03** of the Datheon Full Stack Web Development Internship (Cohort 2026), with plain JavaScript, HTML and CSS on top of Vite. There is no framework.

## Features

- **City search** for any city worldwide, with a suggestion list while you type (for example `Col` suggests Colombo, Sri Lanka). Keyboard friendly: arrow keys, Enter, Esc.
- **Current weather**: temperature, "feels like", conditions, humidity, wind speed and direction, and atmospheric pressure.
- **Dynamic icons** for sun, moon, partly cloudy day and night, cloud, rain, thunderstorm, snow and mist.
- **Animated sky** behind the weather card. Sun rays, stars, drifting clouds, rain, snow, mist and lightning, chosen from the real condition and from day or night in that city.
- **5-day forecast** built from OpenWeather's 3-hourly data and grouped by the city's own calendar days. Each card shows the day, icon, condition, high and low, and the chance of rain when it is 20% or more.
- **°C / °F switch**. Temperatures and wind (m/s or mph) are converted in the browser, so switching needs no new request.
- **Remembers your last city and units** on your device, using `localStorage`.
- **Loading spinner** while data is fetched.
- **Clear error messages** for an unknown city, a missing or invalid API key, rate limits, timeouts, no connection and server problems.
- **Responsive and accessible**: works from 320 px phones to wide desktops, uses semantic HTML and ARIA for the suggestion list, announces changes to screen readers, and respects "reduce motion" settings.

## Tech

| Part | Used for |
| --- | --- |
| Vite + vanilla JavaScript (ES modules) | Dev server and build |
| Fetch API, `async` / `await`, `try` / `catch` | Talking to the APIs and handling failures |
| OpenWeatherMap API | Geocoding, current weather, 5-day forecast |
| Open-Meteo Geocoding API | City suggestions while typing (no key needed) |
| CSS Flexbox, Grid and custom properties | Layout, themes and animations |
| `localStorage` | Remembering the last city and units |

## Getting started

You need [Node.js](https://nodejs.org/) and a free [OpenWeatherMap](https://openweathermap.org/api) API key.

```bash
# 1. Install dependencies
npm install

# 2. Create your key file (see below), then start the dev server
npm run dev
```

### API key

1. Create a free account at openweathermap.org and copy your key from **My API keys**. A new key can take up to 2 hours to start working.
2. Copy `.env.example` to a new file named `.env.local`.
3. Put your key in it:

```
VITE_OWM_API_KEY=your_key_here
```

`.env.local` is ignored by Git, so your key is never committed. Restart `npm run dev` after changing it.

Other commands:

```bash
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

## Project structure

```
index.html        Page markup and the SVG icon sprite
src/
  main.js         Page logic: search, suggestions, units, start-up
  api.js          OpenWeather and Open-Meteo requests, timeouts and errors
  weather.js      Rules: conditions to icons and skies, units, forecast grouping
  card.js         Draws the weather card and forecast cards
  scene.js        Builds the animated sky layers
  storage.js      Safe reading and writing of saved city and units
  style.css       All styles, skies and animations
.env.example      Shows which variable is needed (no real key)
```

## How it works

1. Typing 3 or more letters asks Open-Meteo for matching places (debounced, and older requests are cancelled).
2. Choosing a suggestion, or pressing Enter with a typed name, finds the place's coordinates. A typed name goes through OpenWeather's geocoding. A chosen suggestion already has its coordinates.
3. Current weather and the forecast are fetched together with `Promise.all`, always in metric units, with a 10 second timeout.
4. `weather.js` turns the data into icons, a sky, readable numbers and 5 forecast days. `card.js` and `scene.js` draw them.
5. The place is saved, so the next visit opens on it without searching again.

## Good to know

- **The API key is visible in the browser.** This is a front-end-only app, so the key is sent from the visitor's browser and can be seen in the Network tab. That is acceptable for a free learning key. A real product would send requests through its own server. If a key is ever exposed, regenerate it in your OpenWeather account.
- The free OpenWeather plan allows 60 requests per minute.
- The forecast comes in 3-hour steps, so daily highs and lows are taken from those steps. They can differ slightly from other weather sites.
- Suggestions depend on Open-Meteo, so if that service is down you can still search by typing a full city name and pressing Enter.

## Credits

- Weather data by [OpenWeather](https://openweathermap.org/).
- City search by [Open-Meteo](https://open-meteo.com/).
- Icons are drawn as inline SVG for this project.