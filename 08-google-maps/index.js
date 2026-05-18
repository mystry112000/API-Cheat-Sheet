const { GOOGLE_MAPS_API_KEY, ADDRESS } = process.env

const BASE = 'https://maps.googleapis.com/maps/api'

// Geocode an address → get lat/lng
async function geocode(address = ADDRESS) {
  const url = `${BASE}/geocode/json?address=${encodeURIComponent(address)}&key=${GOOGLE_MAPS_API_KEY}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Maps API error: ${res.status}`)
  const data = await res.json()
  if (data.status !== 'OK') throw new Error(`Geocode failed: ${data.status} — ${data.error_message || ''}`)
  const result = data.results[0]
  return {
    formatted: result.formatted_address,
    lat: result.geometry.location.lat,
    lng: result.geometry.location.lng,
    placeId: result.place_id,
  }
}

// Reverse geocode → address from lat/lng
async function reverseGeocode(lat, lng) {
  const url = `${BASE}/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_MAPS_API_KEY}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Maps API error: ${res.status}`)
  const data = await res.json()
  if (data.status !== 'OK') throw new Error(`Reverse geocode failed: ${data.status}`)
  return data.results[0]?.formatted_address || 'Unknown'
}

// Search nearby places
async function nearbySearch(lat, lng, type = 'restaurant', radius = 1000) {
  const url = `${BASE}/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&type=${type}&key=${GOOGLE_MAPS_API_KEY}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Places API error: ${res.status}`)
  const data = await res.json()
  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') throw new Error(`Places failed: ${data.status}`)
  return (data.results || []).slice(0, 5).map(p => ({
    name: p.name,
    address: p.vicinity,
    rating: p.rating || 'N/A',
    open: p.opening_hours?.open_now ?? 'Unknown',
    placeId: p.place_id,
  }))
}

// Get distance between two addresses
async function getDistance(origin, destination) {
  const url = `${BASE}/distancematrix/json?origins=${encodeURIComponent(origin)}&destinations=${encodeURIComponent(destination)}&key=${GOOGLE_MAPS_API_KEY}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Distance Matrix error: ${res.status}`)
  const data = await res.json()
  if (data.status !== 'OK') throw new Error(`Distance failed: ${data.status}`)
  const element = data.rows[0].elements[0]
  return {
    distance: element.distance?.text || 'N/A',
    duration: element.duration?.text || 'N/A',
    status: element.status,
  }
}

async function main() {
  try {
    console.log('📍 Geocode Address\n')
    const location = await geocode()
    console.log(`Address: ${location.formatted}`)
    console.log(`Lat: ${location.lat}, Lng: ${location.lng}`)
    console.log(`Place ID: ${location.placeId}\n`)

    console.log('🔄 Reverse Geocode\n')
    const address = await reverseGeocode(location.lat, location.lng)
    console.log(`Address from coords: ${address}\n`)

    console.log('🍽️ Nearby Restaurants\n')
    const places = await nearbySearch(location.lat, location.lng, 'restaurant')
    for (const p of places) {
      console.log(`⭐ ${p.rating} | ${p.name}`)
      console.log(`   ${p.address} | Open: ${p.open}\n`)
    }

    console.log('📏 Distance\n')
    const dist = await getDistance(ADDRESS, 'Times Square, New York')
    console.log(`Distance: ${dist.distance} | Duration: ${dist.duration}`)
  } catch (err) {
    console.error('❌', err.message)
  }
}

main()
