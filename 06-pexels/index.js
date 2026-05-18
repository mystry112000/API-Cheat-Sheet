const { PEXELS_API_KEY, QUERY } = process.env

const headers = { Authorization: PEXELS_API_KEY }

// Search photos
async function searchPhotos(query = QUERY, limit = 5) {
  const res = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=${limit}`, { headers })
  if (!res.ok) throw new Error(`Pexels API error: ${res.status}`)
  const data = await res.json()
  return data.photos.map(p => ({
    id: p.id,
    photographer: p.photographer,
    width: p.width,
    height: p.height,
    url: p.url,
    small: p.src.small,
    medium: p.src.medium,
    large: p.src.large,
    original: p.src.original,
  }))
}

// Curated (trending) photos
async function getCurated(limit = 5) {
  const res = await fetch(`https://api.pexels.com/v1/curated?per_page=${limit}`, { headers })
  if (!res.ok) throw new Error(`Pexels API error: ${res.status}`)
  const data = await res.json()
  return data.photos.map(p => ({
    id: p.id,
    photographer: p.photographer,
    url: p.url,
    small: p.src.small,
    large: p.src.large,
  }))
}

// Get photo by ID
async function getPhoto(id) {
  const res = await fetch(`https://api.pexels.com/v1/photos/${id}`, { headers })
  if (!res.ok) throw new Error(`Pexels API error: ${res.status}`)
  const p = await res.json()
  return {
    id: p.id,
    photographer: p.photographer,
    url: p.url,
    medium: p.src.medium,
    original: p.src.original,
  }
}

async function main() {
  try {
    console.log(`🖼️ Search: "${QUERY}"\n`)
    const photos = await searchPhotos()
    for (const p of photos) {
      console.log(`📷 ${p.photographer}`)
      console.log(`   View: ${p.url}`)
      console.log(`   Small: ${p.small}`)
      console.log(`   Large: ${p.large}\n`)
    }

    console.log('🔥 Curated Photos\n')
    const curated = await getCurated()
    for (const c of curated) {
      console.log(`${c.photographer} | ${c.url}`)
    }
  } catch (err) {
    console.error('❌', err.message)
  }
}

main()
