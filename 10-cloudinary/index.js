const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env
const { createHash, createHmac } = await import('crypto')
const { createReadStream, statSync } = await import('fs')
const { basename } = await import('path')

const BASE = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}`

// Generate signed upload params (required for server-side uploads)
function signParams(params) {
  const sorted = Object.keys(params).sort().map(k => `${k}=${params[k]}`).join('&')
  return createHash('sha256').update(sorted + CLOUDINARY_API_SECRET).digest('hex')
}

// Upload an image from a URL
async function uploadFromUrl(imageUrl, folder = 'api-cheatsheet') {
  const timestamp = Math.floor(Date.now() / 1000)
  const params = { folder, timestamp }
  const signature = signParams(params)

  const body = new FormData()
  body.append('file', imageUrl)
  body.append('folder', folder)
  body.append('timestamp', String(timestamp))
  body.append('api_key', CLOUDINARY_API_KEY)
  body.append('signature', signature)

  const res = await fetch(`${BASE}/image/upload`, { method: 'POST', body })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(`Cloudinary error: ${err.error?.message || res.statusText}`)
  }
  const data = await res.json()
  return {
    publicId: data.public_id,
    url: data.secure_url,
    format: data.format,
    width: data.width,
    height: data.height,
    bytes: data.bytes,
    folder: data.folder,
  }
}

// List all images in a folder
async function listImages(folder = 'api-cheatsheet', maxResults = 5) {
  const auth = Buffer.from(`${CLOUDINARY_API_KEY}:${CLOUDINARY_API_SECRET}`).toString('base64')
  const res = await fetch(`${BASE}/resources/image?prefix=${folder}&max_results=${maxResults}`, {
    headers: { Authorization: `Basic ${auth}` },
  })
  if (!res.ok) throw new Error(`Cloudinary error: ${res.status}`)
  const data = await res.json()
  return data.resources.map(r => ({
    publicId: r.public_id,
    url: r.secure_url,
    format: r.format,
    bytes: r.bytes,
    created: new Date(r.created_at).toLocaleString(),
  }))
}

// Delete an image
async function deleteImage(publicId) {
  const timestamp = Math.floor(Date.now() / 1000)
  const params = { public_id: publicId, timestamp }
  const signature = signParams(params)

  const body = new FormData()
  body.append('public_id', publicId)
  body.append('timestamp', String(timestamp))
  body.append('api_key', CLOUDINARY_API_KEY)
  body.append('signature', signature)

  const res = await fetch(`${BASE}/image/destroy`, { method: 'POST', body })
  if (!res.ok) throw new Error(`Cloudinary delete error: ${res.status}`)
  const data = await res.json()
  return { result: data.result }
}

// Build a transformation URL (no API call needed — pure URL)
function transformUrl(publicId, options = {}) {
  const { width = 300, height = 300, crop = 'fill', quality = 'auto' } = options
  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/w_${width},h_${height},c_${crop},q_${quality}/${publicId}`
}

async function main() {
  try {
    console.log('☁️ Upload Image from URL\n')
    const uploaded = await uploadFromUrl('https://images.unsplash.com/photo-1682685797406-97f364419b4a?w=400')
    console.log(`Public ID: ${uploaded.publicId}`)
    console.log(`URL: ${uploaded.url}`)
    console.log(`Size: ${uploaded.width}x${uploaded.height} | ${(uploaded.bytes / 1024).toFixed(1)} KB\n`)

    console.log('🔗 Transformation URL (no API call)\n')
    const thumb = transformUrl(uploaded.publicId, { width: 150, height: 150, crop: 'thumb' })
    console.log(`Thumbnail: ${thumb}\n`)

    console.log('📂 List Images\n')
    const images = await listImages()
    for (const img of images) {
      console.log(`${img.publicId} | ${img.format} | ${(img.bytes / 1024).toFixed(1)} KB | ${img.created}`)
    }

    console.log('\n🗑️ Delete Image\n')
    const del = await deleteImage(uploaded.publicId)
    console.log(`Delete result: ${del.result}`)
  } catch (err) {
    console.error('❌', err.message)
  }
}

main()
