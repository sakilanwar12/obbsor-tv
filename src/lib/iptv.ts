export interface Channel {
  id: string
  name: string
  logo: string
  group: string
  url: string
  referrer?: string
  userAgent?: string
}

const M3U_URL = "https://iptv-org.github.io/iptv/index.m3u"

let cached: { channels: Channel[]; timestamp: number } | null = null
const CACHE_TTL = 5 * 60 * 1000

export async function fetchChannels(): Promise<Channel[]> {
  const now = Date.now()
  if (cached && now - cached.timestamp < CACHE_TTL) {
    return cached.channels
  }

  const res = await fetch(M3U_URL, { next: { revalidate: 300 } })
  const text = await res.text()

  const lines = text.split("\n")
  const channels: Channel[] = []

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line.startsWith("#EXTINF:")) continue

    const tvgId = line.match(/tvg-id="([^"]*)"/)?.[1] || ""
    const logo = line.match(/tvg-logo="([^"]*)"/)?.[1] || ""
    const group = line.match(/group-title="([^"]*)"/)?.[1] || "Uncategorized"
    const referrer = line.match(/http-referrer="([^"]*)"/)?.[1] || ""
    const userAgent = line.match(/http-user-agent="([^"]*)"/)?.[1] || ""
    const name = line.split(",").slice(1).join(",").trim()

    const urlLine = lines[i + 1]?.trim()
    if (!urlLine || urlLine.startsWith("#")) continue

    channels.push({
      id: tvgId || name,
      name,
      logo,
      group,
      url: urlLine,
      referrer: referrer || undefined,
      userAgent: userAgent || undefined,
    })
  }

  cached = { channels, timestamp: now }
  return channels
}

export function getGroups(channels: Channel[]): string[] {
  const groups = new Set(channels.map((c) => c.group))
  return Array.from(groups).sort()
}

export function searchChannels(
  channels: Channel[],
  query: string
): Channel[] {
  const q = query.toLowerCase()
  return channels.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.group.toLowerCase().includes(q)
  )
}
