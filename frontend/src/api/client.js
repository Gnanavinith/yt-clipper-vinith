import axios from 'axios'

export const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '')

const api = axios.create({
  baseURL: `${API_ORIGIN}/api`,
})

export function getMediaUrl(path) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${API_ORIGIN}${normalized}`
}

export function getClipDownloadUrl(clipId) {
  return `${API_ORIGIN}/api/clips/${clipId}/download`
}

export default api
