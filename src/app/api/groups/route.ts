import { fetchChannels, getGroups } from "@/lib/iptv"

export const dynamic = "force-dynamic"

export async function GET() {
  const channels = await fetchChannels()
  const groups = getGroups(channels)
  return Response.json({ groups })
}
