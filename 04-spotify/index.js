const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, QUERY } = process.env

// Get access token (Client Credentials flow)
async function getToken() {
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString('base64')}`,
    },
    body: 'grant_type=client_credentials',
  })
  if (!res.ok) throw new Error(`Spotify token error: ${res.status}`)
  const data = await res.json()
  return data.access_token
}

// Search tracks
async function searchTracks(query = QUERY, limit = 5) {
  const token = await getToken()
  const res = await fetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=${limit}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error(`Spotify API error: ${res.status}`)
  const data = await res.json()
  return data.tracks.items.map(t => ({
    name: t.name,
    artist: t.artists.map(a => a.name).join(', '),
    album: t.album.name,
    preview: t.preview_url,
    url: t.external_urls.spotify,
    duration: `${Math.floor(t.duration_ms / 60000)}:${String(Math.floor((t.duration_ms % 60000) / 1000)).padStart(2, '0')}`,
  }))
}

// Search artists
async function searchArtists(query = QUERY, limit = 3) {
  const token = await getToken()
  const res = await fetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=artist&limit=${limit}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error(`Spotify API error: ${res.status}`)
  const data = await res.json()
  return data.artists.items.map(a => ({
    name: a.name,
    genres: a.genres.join(', ') || 'N/A',
    followers: a.followers.total,
    url: a.external_urls.spotify,
  }))
}

async function main() {
  try {
    console.log(`🎵 Search: "${QUERY}"\n`)
    const tracks = await searchTracks()
    for (const t of tracks) {
      console.log(`🎧 ${t.name}`)
      console.log(`   by ${t.artist}`)
      console.log(`   Album: ${t.album} | Duration: ${t.duration}`)
      console.log(`   Listen: ${t.url}\n`)
    }

    console.log('🎤 Artists\n')
    const artists = await searchArtists()
    for (const a of artists) {
      console.log(`${a.name} | ${a.followers} followers`)
      console.log(`   Genres: ${a.genres}\n`)
    }
  } catch (err) {
    console.error('❌', err.message)
  }
}

main()
