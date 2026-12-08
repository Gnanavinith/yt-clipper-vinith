import React, { Suspense, lazy, useEffect, useState } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { Loader2, Server } from 'lucide-react'
import Home from './pages/Home'
import BrandLogo from './components/BrandLogo'
import BuyMeServerModal from './components/BuyMeServerModal'

const JobPage = lazy(() => import('./pages/JobPage'))
const ClipEditor = lazy(() => import('./pages/ClipEditor'))
const SeoLandingPage = lazy(() => import('./pages/SeoLandingPage'))
const PolicyPage = lazy(() => import('./pages/PolicyPage'))
const NotFound = lazy(() => import('./pages/NotFound'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])
  return null
}

function RouteFallback() {
  return (
    <div className="flex-1 flex items-center justify-center p-12 text-gray-400 gap-2.5 text-sm">
      <Loader2 className="animate-spin text-red-500" size={18} />
      <span>Loading...</span>
    </div>
  )
}

export default function App() {
  const [isDonateOpen, setIsDonateOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col">
      <ScrollToTop />
      <header className="border-b border-gray-800 px-4 sm:px-6 py-3 sm:py-3.5 bg-gray-900 flex justify-between items-center shadow-md gap-2 sm:gap-4">
        <Link to="/" className="min-w-0">
          <BrandLogo markSize={32} textClassName="text-lg sm:text-xl" showTagline />
        </Link>
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden lg:block text-sm text-gray-400">Powered by yt-dlp &amp; Whisper</div>
          <button
            type="button"
            onClick={() => setIsDonateOpen(true)}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-gradient-to-r from-red-600/20 to-purple-600/20 hover:from-red-600/30 hover:to-purple-600/30 border border-red-500/30 text-xs sm:text-sm font-semibold text-white transition cursor-pointer shadow-sm whitespace-nowrap"
          >
            <Server size={14} className="text-red-400 shrink-0" />
            <span>Buy Me a Server</span>
          </button>
        </div>
      </header>
      <main className="flex-1 flex flex-col">
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/youtube-to-shorts" element={<SeoLandingPage slug="youtube-to-shorts" />} />
            <Route path="/free-ai-clip-maker" element={<SeoLandingPage slug="free-ai-clip-maker" />} />
            <Route path="/auto-subtitles" element={<SeoLandingPage slug="auto-subtitles" />} />
            <Route path="/tamil-shorts-maker" element={<SeoLandingPage slug="tamil-shorts-maker" />} />
            <Route path="/opus-clip-alternative" element={<SeoLandingPage slug="opus-clip-alternative" />} />
            <Route path="/privacy-policy" element={<PolicyPage slug="privacy-policy" />} />
            <Route path="/terms-and-conditions" element={<PolicyPage slug="terms-and-conditions" />} />
            <Route path="/cancellations-and-refunds" element={<PolicyPage slug="cancellations-and-refunds" />} />
            <Route path="/shipping-policy" element={<PolicyPage slug="shipping-policy" />} />
            <Route path="/job/:jobId" element={<JobPage onOpenDonate={() => setIsDonateOpen(true)} />} />
            <Route path="/clip/:clipId" element={<ClipEditor />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <footer className="border-t border-gray-800/80 bg-gray-900/60 px-4 sm:px-6 py-8 text-xs text-gray-400">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between gap-6">
          <div className="space-y-2.5 max-w-md">
            <div className="flex items-center gap-2">
              <BrandLogo markSize={26} textClassName="text-base" />
              <span className="text-xs text-gray-400">by Tanglome</span>
            </div>
            <p className="leading-relaxed text-gray-500">
              Free AI YouTube to Shorts, Reels, and TikTok converter with 9:16 reframing and word-highlighted subtitles. Only clip videos you own or have permission to repurpose.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="https://tanglome.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition underline underline-offset-4"
              >
                Tanglome Tools
              </a>
              <button
                type="button"
                onClick={() => setIsDonateOpen(true)}
                className="text-red-400 hover:text-red-300 transition cursor-pointer"
              >
                Buy Me a Server
              </button>
              <a
                href="/llms.txt"
                className="text-gray-400 hover:text-white transition underline underline-offset-4"
              >
                llms.txt
              </a>
            </div>
          </div>

          <nav aria-label="SEO Tool Pages" className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-2">
            <Link to="/youtube-to-shorts" className="hover:text-white transition">
              YouTube to Shorts
            </Link>
            <Link to="/free-ai-clip-maker" className="hover:text-white transition">
              AI Clip Maker
            </Link>
            <Link to="/auto-subtitles" className="hover:text-white transition">
              Auto Subtitles
            </Link>
            <Link to="/tamil-shorts-maker" className="hover:text-white transition">
              Tamil Shorts Maker
            </Link>
            <Link to="/opus-clip-alternative" className="hover:text-white transition">
              Opus Clip Alternative
            </Link>
            <Link to="/privacy-policy" className="hover:text-white transition">
              Privacy Policy
            </Link>
            <Link to="/terms-and-conditions" className="hover:text-white transition">
              Terms &amp; Conditions
            </Link>
            <Link to="/cancellations-and-refunds" className="hover:text-white transition">
              Cancellations &amp; Refunds
            </Link>
            <Link to="/shipping-policy" className="hover:text-white transition">
              Shipping Policy
            </Link>
          </nav>
        </div>
      </footer>
      <BuyMeServerModal isOpen={isDonateOpen} onClose={() => setIsDonateOpen(false)} />
    </div>
  )
}
