"use client"

import { useEffect, useRef } from "react"
import Hls from "hls.js"

interface VideoPlayerProps {
  src: string
  poster?: string
  title?: string
  referrer?: string
  userAgent?: string
}

export function VideoPlayer({ src, poster, title, referrer, userAgent }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    let hls: Hls | null = null

    if (src.endsWith(".m3u8")) {
      if (Hls.isSupported()) {
        hls = new Hls()
        hls.loadSource(src)
        hls.attachMedia(video)
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = src
      }
    } else {
      video.src = src
    }

    return () => {
      if (hls) hls.destroy()
    }
  }, [src])

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
      {referrer && (
        <meta httpEquiv="referrer" content={referrer} />
      )}
      <video
        ref={videoRef}
        controls
        autoPlay
        playsInline
        poster={poster}
        className="h-full w-full"
      />
      {title && (
        <div className="absolute left-4 top-4 rounded-lg bg-black/60 px-3 py-1.5 text-sm font-medium text-white backdrop-blur-sm">
          {title}
        </div>
      )}
    </div>
  )
}
