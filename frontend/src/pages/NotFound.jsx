import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import SeoHead from '../components/SeoHead'

export default function NotFound() {
  return (
    <>
      <SeoHead title="Page Not Found | YT-Clipper" path="/404" noindex />
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center">
        <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-6">
          <Compass size={28} />
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-white mb-3">404 — Page Not Found</h1>
        <p className="text-sm text-gray-400 max-w-md mb-8">
          The page you requested does not exist. Head back to the YouTube to Shorts generator to create vertical clips.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 font-bold text-white text-sm transition"
        >
          <ArrowLeft size={16} /> Back to Home
        </Link>
      </div>
    </>
  )
}
