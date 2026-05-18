# 📦 API Cheat Sheet — Copy-Paste Integration Examples

Working code for **6 popular APIs**. Each folder is standalone — `npm install`, add your key, and go. No frameworks, no boilerplate. Just clean `fetch()` with error handling.

---

## 📋 Quick Start

```bash
cd 01-openweather
npm install
# Rename .env.example to .env → paste your API key
npm start
```

---

## 🗂️ APIs Included

| # | API | What You Learn |
|---|-----|---------------|
| 1 | [OpenWeather](01-openweather) | Query params, units, weather data, forecasts |
| 2 | [OpenAI](02-openai) | Auth headers, POST body, streaming responses |
| 3 | [GitHub](03-github-api) | Optional auth tokens, pagination, search API |
| 4 | [Spotify](04-spotify) | OAuth client credentials, base64 encoding, music data |
| 5 | [NewsAPI](05-newsapi) | News headlines, keyword search, article data |
| 6 | [Pexels](06-pexels) | Photo search, curated collections, image URLs |

---

## 🔑 How to Get API Keys

| API | Free Plan | Where to Sign Up |
|-----|-----------|-----------------|
| OpenWeather | 1000 calls/day | openweathermap.org/api |
| OpenAI | $5 free credit | platform.openai.com/api-keys |
| GitHub | 5000 calls/hr (with token) | github.com/settings/tokens |
| Spotify | Unlimited (read-only) | developer.spotify.com/dashboard |
| NewsAPI | 100 calls/day (localhost) | newsapi.org |
| Pexels | Unlimited | pexels.com/api |

---

## 📁 Each Example Includes

- `index.js` — Working code with error handling
- `package.json` — Dependencies (just `dotenv`)
- `.env.example` — Template for your API key

---

## ⚡ Common Patterns You'll Learn

### 1. GET Request (with query params)
```js
const res = await fetch(`https://api.example.com/data?key=${API_KEY}&city=${city}`)
```

### 2. POST Request (with body + auth header)
```js
const res = await fetch('https://api.example.com/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
  body: JSON.stringify({ prompt: 'Hello' }),
})
```

### 3. Streaming Response
```js
const reader = res.body.getReader()
const { done, value } = await reader.read()
```

### 4. OAuth Client Credentials (Spotify pattern)
```js
const token = await fetch('https://accounts.spotify.com/api/token', {
  method: 'POST',
  headers: { Authorization: `Basic ${btoa(`${id}:${secret}`)}` },
  body: 'grant_type=client_credentials',
})
```

### 5. Error Handling (every example)
```js
if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`)
```

---

## 🔧 Add Your Own API

1. Copy any folder
2. Rename it (e.g. `07-weather`)
3. Replace the URL and API key
4. Follow the same pattern — `fetch()` + error handling + `.env`

---

**MIT License** — Use these in your projects.
