# 📦 API Cheat Sheet — Copy-Paste Integration Examples

Working code for **12 popular APIs**. Each folder is standalone — `npm install`, add your key, and go. No frameworks, no boilerplate. Just clean `fetch()` with error handling.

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
| 7 | [Stripe](07-stripe) | Payments, customers, webhooks, form-encoded body |
| 8 | [Google Maps](08-google-maps) | Geocoding, reverse geocode, nearby places, distance |
| 9 | [Twilio](09-twilio) | SMS sending, Basic Auth, message status |
| 10 | [Cloudinary](10-cloudinary) | File upload, signed requests, URL transformations |
| 11 | [Anthropic (Claude)](11-anthropic) | AI chat, multi-turn conversations, streaming |
| 12 | [Pagination Demo](12-pagination-demo) | Page-based, cursor-based, rate limit retry |

---

## 🔑 How to Get API Keys

| API | Free Plan | Where to Sign Up |
|-----|-----------|-----------------|
| OpenWeather | 1,000 calls/day | openweathermap.org/api |
| OpenAI | $5 free credit | platform.openai.com/api-keys |
| GitHub | 5,000 calls/hr (with token) | github.com/settings/tokens |
| Spotify | Unlimited (read-only) | developer.spotify.com/dashboard |
| NewsAPI | 100 calls/day (localhost) | newsapi.org |
| Pexels | Unlimited | pexels.com/api |
| Stripe | Test mode unlimited | dashboard.stripe.com/apikeys |
| Google Maps | $200/month free credit | console.cloud.google.com |
| Twilio | ~$15 free trial credit | console.twilio.com |
| Cloudinary | 25 credits/month free | console.cloudinary.com |
| Anthropic | $5 free credit | console.anthropic.com |
| Pagination Demo | Uses GitHub (free) | — |

---

## 📁 Each Example Includes

- `index.js` — Working code with error handling
- `package.json` — Dependencies (just `dotenv`)
- `.env.example` — Template for your API key(s)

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

### 5. Form-encoded Body (Stripe / Twilio pattern)
```js
// Some APIs want application/x-www-form-urlencoded, not JSON
const res = await fetch('https://api.stripe.com/v1/payment_intents', {
  method: 'POST',
  headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ amount: '1000', currency: 'usd' }),
})
```

### 6. HTTP Basic Auth (Twilio / Cloudinary pattern)
```js
const auth = Buffer.from(`${ACCOUNT_SID}:${AUTH_TOKEN}`).toString('base64')
headers: { Authorization: `Basic ${auth}` }
```

### 7. File Upload with FormData (Cloudinary pattern)
```js
const body = new FormData()
body.append('file', imageUrl)
body.append('api_key', API_KEY)
const res = await fetch('https://api.cloudinary.com/v1_1/cloud/image/upload', { method: 'POST', body })
```

### 8. Page-based Pagination
```js
let page = 1
while (true) {
  const res = await fetch(`https://api.example.com/items?page=${page}&per_page=30`)
  const data = await res.json()
  if (data.length === 0) break
  // process data...
  const link = res.headers.get('Link') || ''
  if (!link.includes('rel="next"')) break
  page++
}
```

### 9. Cursor-based Pagination (Stripe / Slack pattern)
```js
let hasMore = true
let startingAfter = null
while (hasMore) {
  let url = 'https://api.stripe.com/v1/charges?limit=10'
  if (startingAfter) url += `&starting_after=${startingAfter}`
  const data = await (await fetch(url, { headers })).json()
  hasMore = data.has_more
  startingAfter = data.data[data.data.length - 1]?.id
}
```

### 10. Rate Limit Retry with Backoff
```js
if (res.status === 429) {
  const waitMs = parseInt(res.headers.get('Retry-After') || '1') * 1000
  await new Promise(r => setTimeout(r, waitMs))
  // retry...
}
```

### 11. Error Handling (every example)
```js
if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`)
```

---

## 🔧 Add Your Own API

1. Copy any folder
2. Rename it (e.g. `13-sendgrid`)
3. Replace the URL and API key
4. Follow the same pattern — `fetch()` + error handling + `.env`

---

## 🗺️ Which Pattern Does Each API Use?

| Auth Type | APIs |
|-----------|------|
| Bearer Token | OpenAI, GitHub, Spotify*, NewsAPI, Pexels, Anthropic, Stripe |
| Basic Auth | Twilio, Cloudinary (admin) |
| Query Param | OpenWeather, Google Maps |
| OAuth Client Creds | Spotify (token exchange) |

| Body Type | APIs |
|-----------|------|
| JSON | OpenAI, Anthropic, GitHub |
| Form-encoded | Stripe, Twilio, Spotify (token) |
| FormData (multipart) | Cloudinary (upload) |

---

**MIT License** — Use these in your projects.
