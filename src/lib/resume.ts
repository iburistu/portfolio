import { mkdir, readFile, writeFile } from 'node:fs/promises'

export type Highlight = string | { label: string; text: string }

export type ResumeRole = {
  title: string
  subtitle?: string
  start: string
  end: string
  highlights: Highlight[]
}

export type ResumeWork = {
  employer: string
  roles: ResumeRole[]
}

export type ResumeEducation = {
  school: string
  location: string
  degrees: string[]
  graduated: string
  gpa?: string
}

export type ResumeSkill = {
  label: string
  text: string
}

export type Resume = {
  name: string
  contact: {
    location: string
    email: string
    website: string
    linkedin: string
  }
  work: ResumeWork[]
  education: ResumeEducation[]
  skills: ResumeSkill[]
}

const url = process.env.RESUME_URL || 'https://resume.linkletter.dev/resume.json'
const cachePath = '.cache/resume.json'

function validate(data: unknown): data is Resume {
  const r = data as Partial<Resume> | null
  return (
    typeof r?.name === 'string' &&
    typeof r.contact === 'object' &&
    r.contact !== null &&
    Array.isArray(r.work) &&
    Array.isArray(r.education) &&
    Array.isArray(r.skills)
  )
}

async function loadResume(): Promise<Resume> {
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`)
    const data = await res.json()
    if (!validate(data)) throw new Error('invalid resume shape')

    // Cache for offline dev; failure to write is not fatal.
    await mkdir('.cache', { recursive: true }).then(() =>
      writeFile(cachePath, JSON.stringify(data), 'utf8')
    ).catch(() => {})

    return data
  } catch (err) {
    if (process.env.CI) {
      throw new Error(`[resume] ${(err as Error).message} - refusing to build`)
    }
    console.warn(`[resume] ${(err as Error).message} - using ${cachePath}`)
    const cached = await readFile(cachePath, 'utf8')
    const data = JSON.parse(cached)
    if (!validate(data)) throw new Error(`[resume] ${cachePath} is invalid`)
    return data
  }
}

let resumePromise: Promise<Resume> | undefined

export function fetchResume(): Promise<Resume> {
  return (resumePromise ??= loadResume())
}
