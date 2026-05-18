const { GITHUB_TOKEN } = process.env

// ─── PATTERN 1: Page-based Pagination ──────────────────────────────────────
// APIs with ?page=1&per_page=30 style (GitHub, NewsAPI, etc.)

async function fetchAllRepos(username, perPage = 30) {
  const headers = {
    Accept: 'application/vnd.github+json',
    ...(GITHUB_TOKEN ? { Authorization: `Bearer ${GITHUB_TOKEN}` } : {}),
  }

  let page = 1
  let allRepos = []

  console.log(`📄 Fetching all repos for ${username} (page-based)...\n`)

  while (true) {
    const res = await fetch(
      `https://api.github.com/users/${username}/repos?per_page=${perPage}&page=${page}&sort=updated`,
      { headers }
    )
    if (!res.ok) throw new Error(`GitHub error: ${res.status}`)
    const repos = await res.json()

    if (repos.length === 0) break // no more results
    allRepos = [...allRepos, ...repos]
    console.log(`  Page ${page}: got ${repos.length} repos (total so far: ${allRepos.length})`)

    // Check Link header for next page (GitHub style)
    const link = res.headers.get('Link') || ''
    if (!link.includes('rel="next"')) break // last page

    page++
  }

  return allRepos
}

// ─── PATTERN 2: Cursor-based Pagination ────────────────────────────────────
// APIs that return a cursor/token for the next page instead of page numbers
// (Twitter API v2, Stripe, Slack, etc.)
// This simulates the Stripe pattern (most common cursor style)

async function fetchAllStripePayments() {
  const STRIPE_KEY = process.env.STRIPE_SECRET_KEY
  if (!STRIPE_KEY) {
    console.log('⚠️  Skipping Stripe cursor demo (no STRIPE_SECRET_KEY)\n')
    return []
  }

  const headers = { Authorization: `Bearer ${STRIPE_KEY}` }
  let hasMore = true
  let startingAfter = null
  let allPayments = []

  console.log('💳 Cursor-based pagination (Stripe)...\n')

  while (hasMore) {
    let url = 'https://api.stripe.com/v1/payment_intents?limit=10'
    if (startingAfter) url += `&starting_after=${startingAfter}`

    const res = await fetch(url, { headers })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(`Stripe error: ${err.error?.message}`)
    }
    const data = await res.json()

    allPayments = [...allPayments, ...data.data]
    hasMore = data.has_more                           // Stripe tells you if there's more
    startingAfter = data.data[data.data.length - 1]?.id // cursor = last item's ID

    console.log(`  Batch: ${data.data.length} payments | has_more: ${hasMore}`)
    if (!hasMore) break
  }

  return allPayments
}

// ─── PATTERN 3: Rate Limit Handling + Retry ────────────────────────────────
// Read X-RateLimit headers, wait and retry when you hit 429

async function fetchWithRetry(url, options = {}, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const res = await fetch(url, options)

    // Read rate limit headers (GitHub / most REST APIs)
    const remaining = res.headers.get('X-RateLimit-Remaining')
    const resetAt = res.headers.get('X-RateLimit-Reset')
    const retryAfter = res.headers.get('Retry-After')

    if (remaining !== null) {
      console.log(`  Rate limit: ${remaining} requests remaining`)
    }

    if (res.status === 429 || res.status === 403) {
      if (attempt === maxRetries) throw new Error(`Rate limited after ${maxRetries} retries`)

      let waitMs = 1000 * attempt // default exponential backoff
      if (retryAfter) waitMs = parseInt(retryAfter) * 1000
      if (resetAt) waitMs = (parseInt(resetAt) - Math.floor(Date.now() / 1000)) * 1000

      console.log(`  ⏳ Rate limited. Waiting ${waitMs / 1000}s before retry ${attempt}/${maxRetries}...`)
      await new Promise(r => setTimeout(r, waitMs))
      continue
    }

    if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`)
    return res
  }
}

// ─── PATTERN 4: Collect All Pages into a flat array ───────────────────────
// Utility wrapper — fetch all pages and return everything at once

async function fetchAllPages(buildUrl, extractItems, hasNextPage, getNextCursor) {
  let cursor = null
  let all = []
  let page = 0

  while (true) {
    page++
    const url = buildUrl(cursor, page)
    const res = await fetch(url)
    if (!res.ok) break
    const data = await res.json()
    const items = extractItems(data)
    all = [...all, ...items]
    if (!hasNextPage(data)) break
    cursor = getNextCursor(data)
  }

  return all
}

async function main() {
  const username = process.env.USERNAME || 'torvalds'

  try {
    // Demo 1: Page-based
    const repos = await fetchAllRepos(username)
    console.log(`\n✅ Total repos fetched: ${repos.length}`)
    console.log(`   Most starred: ${repos.sort((a, b) => b.stargazers_count - a.stargazers_count)[0]?.name}\n`)

    // Demo 2: Cursor-based (Stripe, only if key provided)
    await fetchAllStripePayments()

    // Demo 3: Rate limit retry
    console.log('🔁 Fetch with retry + rate limit handling\n')
    const res = await fetchWithRetry(
      `https://api.github.com/users/${username}`,
      { headers: { Accept: 'application/vnd.github+json', ...(GITHUB_TOKEN ? { Authorization: `Bearer ${GITHUB_TOKEN}` } : {}) } }
    )
    const user = await res.json()
    console.log(`  Fetched: ${user.name} (${user.public_repos} repos)\n`)

    // Demo 4: Generic paginator
    console.log('🔧 Generic fetchAllPages utility\n')
    const allRepos = await fetchAllPages(
      (cursor, page) => `https://api.github.com/users/${username}/repos?per_page=10&page=${page}`,
      data => data,
      data => data.length === 10,
      () => null
    )
    console.log(`  Generic paginator fetched: ${allRepos.length} repos`)
  } catch (err) {
    console.error('❌', err.message)
  }
}

main()
