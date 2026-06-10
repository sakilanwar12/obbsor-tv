"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { VideoPlayer } from "@/components/video-player"
import { ChannelCard } from "@/components/channel-card"
import { Input } from "@/components/ui/input"

interface Channel {
  id: string
  name: string
  logo: string
  group: string
  url: string
  referrer?: string
  userAgent?: string
}

export default function WatchPage() {
  const params = useParams()
  const router = useRouter()
  const id = decodeURIComponent(params.id as string)
  const [channel, setChannel] = useState<Channel | null>(null)
  const [related, setRelated] = useState<Channel[]>([])
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/channels?limit=200`)
      const data = await res.json()
      const found = data.channels.find(
        (c: Channel) => c.id === id || c.name === id
      )
      setChannel(found || null)

      if (found) {
        const sameGroup = data.channels
          .filter((c: Channel) => c.group === found.group && c.id !== found.id)
          .slice(0, 12)
        setRelated(sameGroup)
      }
    }
    load()
  }, [id])

  const searchResults = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    const res = await fetch(`/api/channels?q=${encodeURIComponent(searchQuery)}&limit=1`)
    const data = await res.json()
    if (data.channels.length > 0) {
      router.push(`/watch/${encodeURIComponent(data.channels[0].id)}`)
    }
  }

  if (!channel) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
          <button
            onClick={() => router.push("/")}
            className="text-sm font-medium hover:underline"
          >
            &larr; Back
          </button>
          <form onSubmit={searchResults} className="flex-1">
            <Input
              placeholder="Search and go to channel..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-sm"
            />
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-8">
          <VideoPlayer
            src={channel.url}
            poster={channel.logo}
            title={channel.name}
            referrer={channel.referrer}
            userAgent={channel.userAgent}
          />
          <div className="mt-4">
            <h2 className="text-2xl font-bold">{channel.name}</h2>
            <p className="text-sm text-muted-foreground">{channel.group}</p>
          </div>
        </div>

        {related.length > 0 && (
          <section>
            <h3 className="mb-4 text-lg font-semibold">
              More in {channel.group}
            </h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {related.map((ch) => (
                <ChannelCard
                  key={`${ch.id}-${ch.url}`}
                  id={ch.id}
                  name={ch.name}
                  logo={ch.logo}
                  group={ch.group}
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
