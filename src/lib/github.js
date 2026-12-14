import site from '../data/site.js'

// Build-time fetch of the site owner's repositories. A missing token or a
// failed request must not fail the build: PRs from forks get no secrets.
export async function fetchViewer() {
  const token = process.env.GITHUB_TOKEN

  if (!token) {
    console.warn('[github] GITHUB_TOKEN is not set - rendering an empty list')
    return null
  }

  try {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'linkletter-portfolio',
      },
      body: JSON.stringify({
        query: site.githubApiQuery,
        variables: site.githubApiVariables,
      }),
    })

    if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`)

    const json = await res.json()
    if (json.errors) throw new Error(json.errors.map((e) => e.message).join('; '))

    return json.data.viewer
  } catch (err) {
    console.warn(`[github] ${err.message} - rendering an empty list`)
    return null
  }
}
