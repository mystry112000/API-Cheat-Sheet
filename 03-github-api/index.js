const { GITHUB_TOKEN, USERNAME } = process.env

const headers = {
  Accept: 'application/vnd.github+json',
  ...(GITHUB_TOKEN ? { Authorization: `Bearer ${GITHUB_TOKEN}` } : {}),
}

async function getUser(username = USERNAME) {
  const res = await fetch(`https://api.github.com/users/${username}`, { headers })
  if (!res.ok) throw new Error(`GitHub API error: ${res.status} ${res.statusText}`)
  const data = await res.json()
  return {
    name: data.name || username,
    bio: data.bio || 'No bio',
    repos: data.public_repos,
    followers: data.followers,
    following: data.following,
    avatar: data.avatar_url,
    url: data.html_url,
  }
}

async function getRepos(username = USERNAME, sort = 'updated', limit = 5) {
  const res = await fetch(`https://api.github.com/users/${username}/repos?sort=${sort}&per_page=${limit}`, { headers })
  if (!res.ok) throw new Error(`GitHub API error: ${res.status} ${res.statusText}`)
  const data = await res.json()
  return data.map(r => ({
    name: r.name,
    desc: r.description || 'No description',
    stars: r.stargazers_count,
    forks: r.forks_count,
    lang: r.language || 'Unknown',
    url: r.html_url,
    updated: new Date(r.updated_at).toLocaleDateString(),
  }))
}

async function searchRepos(query, limit = 5) {
  const res = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=${limit}`, { headers })
  if (!res.ok) throw new Error(`GitHub API error: ${res.status} ${res.statusText}`)
  const data = await res.json()
  return data.items.map(r => ({
    name: r.full_name,
    desc: r.description || 'No description',
    stars: r.stargazers_count,
    lang: r.language || 'Unknown',
    url: r.html_url,
  }))
}

async function main() {
  try {
    console.log('👤 User Info\n')
    const user = await getUser()
    console.log(`${user.name} | ${user.repos} repos | ${user.followers} followers`)
    console.log(`${user.bio}\n`)

    console.log('📂 Latest Repos\n')
    const repos = await getRepos()
    for (const r of repos) {
      console.log(`⭐ ${r.stars} | ${r.lang} | ${r.name}`)
      console.log(`   ${r.desc}\n`)
    }

    console.log('🔍 Search: "beginner javascript"\n')
    const search = await searchRepos('beginner javascript')
    for (const r of search) {
      console.log(`⭐ ${r.stars} | ${r.name} (${r.lang})`)
    }
  } catch (err) {
    console.error('❌', err.message)
  }
}

main()
