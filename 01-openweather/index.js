const { WEATHER_API_KEY, CITY } = process.env

// Current weather
async function getWeather(city = CITY) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${WEATHER_API_KEY}&units=metric`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Weather API error: ${res.status} ${res.statusText}`)
  const data = await res.json()
  return {
    city: data.name,
    temp: data.main.temp,
    feelsLike: data.main.feels_like,
    humidity: data.main.humidity,
    desc: data.weather[0].description,
    icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
  }
}

// 5-day forecast (3h intervals)
async function getForecast(city = CITY, days = 3) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${WEATHER_API_KEY}&units=metric&cnt=${days * 8}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Forecast API error: ${res.status} ${res.statusText}`)
  const data = await res.json()
  return data.list.map(f => ({
    date: new Date(f.dt * 1000).toLocaleString(),
    temp: f.main.temp,
    desc: f.weather[0].description,
    icon: `https://openweathermap.org/img/wn/${f.weather[0].icon}.png`,
  }))
}

// Run examples
async function main() {
  try {
    console.log('🌤️ Current Weather\n')
    const w = await getWeather()
    console.log(`${w.city}: ${w.temp}°C (feels like ${w.feelsLike}°C)`)
    console.log(`${w.desc} | Humidity: ${w.humidity}%\n`)

    console.log('📅 3-Day Forecast\n')
    const f = await getForecast()
    for (const d of f) {
      console.log(`${d.date} | ${d.temp}°C | ${d.desc}`)
    }
  } catch (err) {
    console.error('❌', err.message)
  }
}

main()
