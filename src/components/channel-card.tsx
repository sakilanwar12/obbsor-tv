"use client"

import { useRouter } from "next/navigation"

interface ChannelCardProps {
  id: string
  name: string
  logo: string
  group: string
}

export function ChannelCard({ id, name, logo, group }: ChannelCardProps) {
  const router = useRouter()

  return (
    <button
      onClick={() => router.push(`/watch/${encodeURIComponent(id)}`)}
      className="group flex flex-col items-center gap-2 rounded-xl border bg-card p-4 transition-all hover:border-primary hover:shadow-md"
    >
      <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg bg-muted">
        {logo ? (
          <img
            src={logo}
            alt={name}
            className="h-full w-full object-contain p-1"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-muted-foreground">
            {name.charAt(0)}
          </div>
        )}
      </div>
      <span className="line-clamp-2 text-center text-xs font-medium leading-tight">
        {name}
      </span>
      <span className="text-[10px] uppercase text-muted-foreground">
        {group}
      </span>
    </button>
  )
}
