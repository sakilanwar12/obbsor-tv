import { NextRequest } from "next/server"
import { fetchChannels, searchChannels } from "@/lib/iptv"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get("q") || ""
  const group = searchParams.get("group") || ""
  const limit = Math.min(Number(searchParams.get("limit")) || 50, 200)
  const offset = Number(searchParams.get("offset")) || 0

  let channels = await fetchChannels()

  if (query) {
    channels = searchChannels(channels, query)
  }

  if (group) {
    channels = channels.filter((c) => c.group === group)
  }

  const total = channels.length
  const items = channels.slice(offset, offset + limit)

  return Response.json({ channels: items, total, limit, offset })
}
