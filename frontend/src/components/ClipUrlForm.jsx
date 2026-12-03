import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import { ArrowRight, PlaySquare } from 'lucide-react'

export default function ClipUrlForm({ buttonLabel = 'Generate Shorts' }) {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!url.trim()) return

    setLoading(true)
    setError('')
    try {
      const res = await api.post('/jobs', { url })
      const jobId = res.data.id
      navigate(`/job/${jobId}`)
    } catch (err) {
      const detail = err.response?.data?.detail
      if (Array.isArray(detail) && detail.length > 0) {
        setError(detail[0]?.msg || 'Please enter a valid YouTube URL.')
      } else if (typeof detail === 'string') {
        setError(detail)
      } else {
        setError('Failed to start clipping job.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form
        onSubmit={handleSubmit}
        className="w-full flex flex-col sm:flex-row gap-2.5 sm:gap-3 bg-gray-900/60 border border-white/10 p-2 sm:p-2.5 rounded-2xl shadow-2xl backdrop-blur-2xl"
      >
        <div className="relative flex-1 flex items-center">
          <PlaySquare className="absolute left-3.5 sm:left-4 text-gray-400 shrink-0" size={18} />
          <input
            type="url"
            placeholder="Paste YouTube link (e.g. https://youtu.be/...)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-3.5 sm:py-4 rounded-xl bg-transparent focus:outline-none text-white placeholder-gray-500 text-base sm:text-sm font-medium"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 font-bold text-white transition-all disabled:opacity-50 shadow-xl shadow-red-600/25 flex items-center justify-center gap-2 text-sm tracking-wide cursor-pointer shrink-0"
        >
          {loading ? (
            <>Processing...</>
          ) : (
            <>
              {buttonLabel} <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>

      <p className="mt-3 text-xs text-gray-400">
        Supports YouTube videos <span className="text-gray-200 font-semibold">under 20 minutes</span> • Free • No signup
      </p>

      {error && (
        <div className="mt-4 p-4 bg-red-950/80 border border-red-800 text-red-200 rounded-2xl max-w-md mx-auto text-sm">
          {error}
        </div>
      )}
    </div>
  )
}
