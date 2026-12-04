type DownloadType = "png" | "pdf"

const downloadTimestamps: Record<DownloadType, number[]> = {
  png: [],
  pdf: [],
}

export function checkDownloadRateLimit(type: DownloadType, maxPerMinute = 3): boolean {
  const now = Date.now()
  downloadTimestamps[type] = downloadTimestamps[type].filter((timestamp) => now - timestamp < 60_000)
  if (downloadTimestamps[type].length >= maxPerMinute) return false
  downloadTimestamps[type].push(now)
  return true
}
