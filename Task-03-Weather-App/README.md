# Task 03 | Weather Telemetry

**Naditha Roshana** · Datheon Full Stack Web Development Internship, Cohort 2026

A real-time weather dashboard. Search any city in the world to see its current conditions and a 5-day forecast, with an animated sky that matches the weather.

**Live:** Not deployed. Run it locally with your own OpenWeatherMap key (see below).

## Screenshots

![Current weather card with animated sky](screenshots/weather.png)
![5-day forecast](screenshots/forecast.png)

## Architecture

The app uses plain JavaScript modules on top of Vite, with no framework. `main.js` handles the search box and page flow. `api.js` is the only file that talks to the network: it calls Open-Meteo for city suggestions and OpenWeather for geocoding, current weather and the forecast. `weather.js` turns the raw data into icons, sky types, readable numbers and five forecast days. `card.js` and `scene.js` draw the result, and `storage.js` remembers the last city and units on the device.

```mermaid
flowchart TB
    User(["Visitor"]) --> Search["Search box and suggestions<br/>src/main.js"]
    Search -- "3+ letters, debounced" --> API
    Search -- "typed name + Enter" --> API
    API["src/api.js<br/>suggestions, geocoding, weather<br/>10 s timeout, typed errors"]
    API --> OpenMeteo["Open-Meteo<br/>city suggestions, no key"]
    API --> OpenWeather["OpenWeather<br/>geocoding, current, 5-day forecast"]
    OpenWeather --> Weather["src/weather.js<br/>icons, skies, units, forecast days"]
    Weather --> Card["src/card.js<br/>weather and forecast cards"]
    Weather --> Scene["src/scene.js<br/>animated sky layers"]
    Card --> Page(["Page"])
    Scene --> Page
    Search --> Storage["src/storage.js"]
    Storage <--> LS[("localStorage<br/>last place and units")]
```

### Project structure

```text
index.html        Page markup and the SVG icon sprite
public/           Favicon
src/
├── main.js       Page logic: search, suggestions, units, start-up
├── api.js        OpenWeather and Open-Meteo requests, timeouts and errors
├── weather.js    Rules: conditions to icons and skies, units, forecast grouping
├── card.js       Draws the weather card and forecast cards
├── scene.js      Builds the animated sky layers
├── storage.js    Safe reading and writing of the saved city and units
└── style.css     All styles, skies and animations
.env.example      Shows which variable is needed (no real key)
```

## Features

- **City search** for any city worldwide, with a suggestion list while you type (for example `Col` suggests Colombo, Sri Lanka). Keyboard friendly: arrow keys, Enter and Esc.
- **Current weather**: temperature, "feels like", conditions, humidity, wind speed and direction, and air pressure.
- **Dynamic icons** for sun, moon, partly cloudy day and night, cloud, rain, thunderstorm, snow and mist.
- **Animated sky** behind the weather card: sun rays, stars, drifting clouds, rain, snow, mist and lightning, chosen from the real condition and from day or night in that city.
- **5-day forecast** built from OpenWeather's 3-hourly data and grouped by the city's own calendar days. Each card shows the day, icon, condition, high and low, and the chance of rain when it is 20% or more.
- **°C / °F switch**. Temperatures and wind (m/s or mph) are converted in the browser, so switching needs no new request.
- **Remembers your last city and units** on your device, using `localStorage`.
- **Clear error messages** for an unknown city, a missing or invalid API key, rate limits, timeouts, no connection and server problems.
- **Responsive and accessible**: works from 320 px phones to wide desktops, uses semantic HTML and ARIA for the suggestion list, announces changes to screen readers, and respects reduced motion.

## Tech stack

| Layer | Technology |
| --- | --- |
| Build | Vite 8 with vanilla JavaScript (ES modules) |
| Networking | Fetch API, `async` / `await`, `try` / `catch`, `AbortSignal` timeouts |
| Weather data | OpenWeatherMap API (geocoding, current weather, 5-day forecast) |
| City suggestions | Open-Meteo Geocoding API (no key needed) |
| Layout and animation | CSS Flexbox, Grid, custom properties and keyframes |
| Saved settings | `localStorage` |

## Run locally

Requires Node.js 22.12 or newer and a free [OpenWeatherMap](https://openweathermap.org/api) API key. From this folder:

```bash
npm install
npm run dev
```

### API key setup

1. Create a free account at openweathermap.org and copy your key from **My API keys**. A new key can take up to 2 hours to start working.
2. Copy `.env.example` to a new file named `.env.local`.
3. Put your key in it:

```text
VITE_OWM_API_KEY=your_key_here
```

`.env.local` is ignored by Git, so your key is never committed. Restart `npm run dev` after changing it.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Serve the production build locally |

## Task specifics

### How it works

1. Typing 3 or more letters asks Open-Meteo for matching places (debounced, and older requests are cancelled).
2. Choosing a suggestion, or pressing Enter with a typed name, finds the place's coordinates. A typed name goes through OpenWeather's geocoding. A chosen suggestion already has its coordinates.
3. Current weather and the forecast are fetched together with `Promise.all`, always in metric units, with a 10 second timeout.
4. `weather.js` turns the data into icons, a sky, readable numbers and five forecast days. `card.js` and `scene.js` draw them.
5. The place is saved, so the next visit opens on it without searching again.

### Good to know

- **The API key is visible in the browser.** This is a front-end-only app, so the key is sent from the visitor's browser and can be seen in the Network tab. That is acceptable for a free learning key. A real product would send requests through its own server. If a key is ever exposed, regenerate it in your OpenWeather account.
- The free OpenWeather plan allows 60 requests per minute.
- The forecast comes in 3-hour steps, so daily highs and lows are taken from those steps. They can differ slightly from other weather sites.
- Suggestions depend on Open-Meteo. If that service is down, you can still search by typing a full city name and pressing Enter.

### Deployment

Not deployed. Run locally with `npm run dev`, or build with `npm run build` and serve `dist/`.

## Credits

- Weather data by [OpenWeather](https://openweathermap.org/).
- City search by [Open-Meteo](https://open-meteo.com/).
- Icons are drawn as inline SVG for this project.

## Author

**Naditha Roshana**

- [GitHub](https://github.com/Naditha-Roshana)
- [LinkedIn](https://www.linkedin.com/in/naditha-roshana-465045447/)