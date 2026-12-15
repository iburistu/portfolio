export type Repo = {
  name: string
  description: string | null
  homepageUrl: string | null
  forkCount: number
  updatedAt: string
  resourcePath: string
  isFork: boolean
  isArchived: boolean
  languages: { edges: { node: { name: string; color: string | null } }[] }
  licenseInfo: { name: string } | null
  stargazers: { totalCount: number }
}

export type Viewer = {
  pinnedItems: { nodes: (Repo | null)[] }
  repositories: { nodes: (Repo | null)[] }
}

type ApiRepo = {
  name: string
  full_name: string
  description: string | null
  homepage: string | null
  forks_count: number
  updated_at: string
  fork: boolean
  archived: boolean
  language: string | null
  license: { name: string } | null
  stargazers_count: number
}

// Build-time fetch of the site owner's public repositories. A missing token or
// a failed request must not fail the build.
export async function fetchViewer(): Promise<Viewer | null> {
  const token = process.env.GITHUB_TOKEN

  if (!token) {
    console.warn('[github] GITHUB_TOKEN is not set - rendering an empty list')
    return null
  }

  try {
    const res = await fetch(
      'https://api.github.com/users/iburistu/repos?per_page=100&type=owner&sort=pushed&direction=desc',
      {
        headers: {
          Authorization: `bearer ${token}`,
          'User-Agent': 'linkletter-portfolio',
        },
      }
    )

    if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`)

    const repos: ApiRepo[] = await res.json()
    return {
      pinnedItems: { nodes: [] },
      repositories: {
        nodes: repos.map((repo) => ({
          name: repo.name,
          description: repo.description,
          homepageUrl: repo.homepage || null,
          forkCount: repo.forks_count,
          updatedAt: repo.updated_at,
          resourcePath: `/${repo.full_name}`,
          isFork: repo.fork,
          isArchived: repo.archived,
          languages: {
            edges: repo.language
              ? [{ node: { name: repo.language, color: null } }]
              : [],
          },
          licenseInfo: repo.license ? { name: repo.license.name } : null,
          stargazers: { totalCount: repo.stargazers_count },
        })),
      },
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.warn(`[github] ${message} - rendering an empty list`)
    return null
  }
}

export function visibleRepos(nodes: (Repo | null)[]): Repo[] {
  return nodes.filter((r): r is Repo => !!r && !r.isFork && !r.isArchived)
}

// Pinned repos first, then the rest in pushed order; deduped by name.
export function pickRepos(viewer: Viewer | null, n: number) {
  if (!viewer) return []
  const pinned = visibleRepos(viewer.pinnedItems.nodes)
  const pinnedNames = new Set(pinned.map((repo) => repo.name))
  const repos = [
    ...pinned,
    ...visibleRepos(viewer.repositories.nodes).filter(
      (repo) => !pinnedNames.has(repo.name)
    ),
  ].slice(0, n)
  return repos.map((repo) => ({
    repo,
    pinned: pinnedNames.has(repo.name),
  }))
}
