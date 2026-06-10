"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { ChannelCard } from "@/components/channel-card"
import { Input } from "@/components/ui/input"

interface Channel {
  id: string
  name: string
  logo: string
  group: string
  url: string
}

export default function Home() {
  const [channels, setChannels] = useState<Channel[]>([])
  const [groups, setGroups] = useState<string[]>([])
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState("")
  const [selectedGroup, setSelectedGroup] = useState("")
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const offsetRef = useRef(0)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const fetchGroups = useCallback(async () => {
    const res = await fetch("/api/groups")
    const data = await res.json()
    setGroups(data.groups)
  }, [])

  const fetchChannels = useCallback(async (reset = false) => {
    if (reset) {
      setLoading(true)
      offsetRef.current = 0
    } else {
      setLoadingMore(true)
    }

    const params = new URLSearchParams()
    if (query) params.set("q", query)
    if (selectedGroup) params.set("group", selectedGroup)
    params.set("limit", "50")
    params.set("offset", String(offsetRef.current))

    const res = await fetch(`/api/channels?${params}`)
    const data = await res.json()

    setChannels((prev) => (reset ? data.channels : [...prev, ...data.channels]))
    setTotal(data.total)
    setLoading(false)
    setLoadingMore(false)
  }, [query, selectedGroup])

  useEffect(() => {
    fetchGroups()
  }, [fetchGroups])

  useEffect(() => {
    fetchChannels(true)
  }, [fetchChannels])

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loadingMore && channels.length < total) {
          offsetRef.current += 50
          fetchChannels()
        }
      },
      { threshold: 0.1 }
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [channels.length, total, loadingMore, fetchChannels])

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
          <h1 className="shrink-0 text-xl font-bold tracking-tight">
            Obbsor TV
          </h1>
          <Input
            placeholder="Search channels..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="max-w-sm"
          />
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="h-10 rounded-lg border bg-background px-3 text-sm"
          >
            <option value="">All Categories</option>
            {groups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <span className="text-sm text-muted-foreground">
            {total > 0 ? `${total} channels` : ""}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {Array.from({ length: 24 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] animate-pulse rounded-xl bg-muted"
              />
            ))}
          </div>
        ) : channels.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <p className="text-lg font-medium">No channels found</p>
            <p className="text-sm">Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {channels.map((ch) => (
                <ChannelCard
                  key={`${ch.id}-${ch.url}`}
                  id={ch.id}
                  name={ch.name}
                  logo={ch.logo}
                  group={ch.group}
                />
              ))}
            </div>
            <div ref={sentinelRef} className="h-10" />
            {loadingMore && (
              <div className="flex justify-center py-4">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
