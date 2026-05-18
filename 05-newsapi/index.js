const { NEWS_API_KEY, COUNTRY, CATEGORY } = process.env

// Top headlines
async function getHeadlines(country = COUNTRY, category = CATEGORY, pageSize = 5) {
  const url = `https://newsapi.org/v2/top-headlines?country=${country}&category=${category}&pageSize=${pageSize}&apiKey=${NEWS_API_KEY}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`NewsAPI error: ${res.status}`)
  const data = await res.json()
  if (data.status !== 'ok') throw new Error(`NewsAPI: ${data.message}`)
  return data.articles.map(a => ({
    title: a.title,
    desc: a.description || 'No description',
    source: a.source.name,
    url: a.url,
    image: a.urlToImage,
    published: a.publishedAt ? new Date(a.publishedAt).toLocaleString() : 'Unknown',
  }))
}

// Search articles by keyword
async function searchNews(keyword, pageSize = 5) {
  const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(keyword)}&pageSize=${pageSize}&sortBy=publishedAt&apiKey=${NEWS_API_KEY}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`NewsAPI error: ${res.status}`)
  const data = await res.json()
  if (data.status !== 'ok') throw new Error(`NewsAPI: ${data.message}`)
  return data.articles.map(a => ({
    title: a.title,
    desc: a.description || 'No description',
    source: a.source.name,
    url: a.url,
    image: a.urlToImage,
    published: a.publishedAt ? new Date(a.publishedAt).toLocaleString() : 'Unknown',
  }))
}

async function main() {
  try {
    console.log(`📰 Top ${CATEGORY} Headlines (${COUNTRY.toUpperCase()})\n`)
    const headlines = await getHeadlines()
    for (const h of headlines) {
      console.log(`📌 ${h.title}`)
      console.log(`   Source: ${h.source} | ${h.published}`)
      console.log(`   Read: ${h.url}\n`)
    }

    console.log('🔍 Search: "AI"\n')
    const search = await searchNews('artificial intelligence')
    for (const s of search) {
      console.log(`📌 ${s.title}`)
      console.log(`   Source: ${s.source}\n`)
    }
  } catch (err) {
    console.error('❌', err.message)
  }
}

main()
