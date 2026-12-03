import React from 'react'
import { Link } from 'react-router-dom'
import {
  Sparkles,
  Zap,
  Scissors,
  Film,
  Check,
  Mic,
  Video,
  Globe,
  HelpCircle,
  ArrowUpRight,
} from 'lucide-react'
import SeoHead from '../components/SeoHead'
import ClipUrlForm from '../components/ClipUrlForm'
import { HOME_FAQS } from '../data/seoPages'

const HOME_TITLE = 'Free YouTube to Shorts Converter | AI Clipper - YT Clipper'
const HOME_DESCRIPTION =
  'Turn any YouTube video into viral Shorts, Reels and TikToks for free. AI picks the best moments, crops to 9:16 and adds animated subtitles. No signup.'
const HOME_KEYWORDS =
  'free youtube clipper, youtube to shorts converter free, youtube video to shorts, free youtube shorts maker, youtube clip maker free, youtube to reels converter, ai youtube clipper free, turn youtube video into shorts, long video to shorts free, free ai video clipper'

const HOW_TO_STEPS = [
  {
    step: '01',
    title: 'Paste YouTube Link',
    desc: 'Drop any single YouTube URL under 20 minutes—podcasts, interviews, webinars, or tutorials—with no login or account required.',
  },
  {
    step: '02',
    title: 'AI Finds Best Moments',
    desc: 'Whisper transcribes every word with timestamps while our highlight detector scores top 15–60 second segments.',
  },
  {
    step: '03',
    title: '9:16 Crop & Subtitles',
    desc: 'FFmpeg center-crops widescreen video to 1080x1920 and burns in animated word-highlighted ASS captions.',
  },
  {
    step: '04',
    title: 'Edit & Download MP4',
    desc: 'Trim start/end timestamps, switch caption presets, and export watermark-free MP4 clips ready to upload.',
  },
]

const HOW_TO_SCHEMA = {
  name: 'How to Convert a YouTube Video to Shorts for Free',
  description:
    'Turn any YouTube video under 20 minutes into 9:16 vertical Shorts, Reels, and TikToks with burned-in captions using YT Clipper.',
  steps: HOW_TO_STEPS,
}

export default function Home() {
  return (
    <>
      <SeoHead
        title={HOME_TITLE}
        description={HOME_DESCRIPTION}
        keywords={HOME_KEYWORDS}
        path="/"
        faqs={HOME_FAQS}
        howTo={HOW_TO_SCHEMA}
      />

      <div className="flex-1 flex flex-col items-center px-4 sm:px-6 py-8 sm:py-14 max-w-6xl mx-auto w-full relative overflow-hidden">
        {/* Background ambient glow */}
        <div className="absolute top-32 left-1/2 -translate-x-1/2 w-[320px] sm:w-[500px] h-[320px] sm:h-[500px] bg-red-600/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-56 left-1/3 -translate-x-1/2 w-[320px] sm:w-[500px] h-[320px] sm:h-[500px] bg-purple-600/15 rounded-full blur-[120px] pointer-events-none" />

        {/* Hero */}
        <section className="w-full text-center relative z-10 pt-2 sm:pt-4 pb-8 sm:pb-12">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/5 border border-white/10 text-red-400 text-[11px] sm:text-xs font-semibold uppercase tracking-wider mb-6 sm:mb-8 backdrop-blur-xl shadow-lg shadow-red-500/5">
            <Sparkles size={13} className="shrink-0" /> Free AI Short &amp; Reel Studio • No Signup • No Watermark
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold mb-4 sm:mb-6 tracking-tight leading-[1.1] max-w-4xl mx-auto">
            Free AI YouTube Clipper:{' '}
            <span className="bg-gradient-to-r from-red-500 via-rose-400 to-purple-600 bg-clip-text text-transparent">
              Turn Videos into Shorts
            </span>{' '}
            in Minutes
          </h1>
          <p className="text-gray-400 text-sm sm:text-base md:text-xl mb-7 sm:mb-10 max-w-2xl mx-auto font-normal leading-relaxed">
            Convert any long YouTube video into up to 3 vertical 1080x1920 clips for YouTube Shorts, Instagram Reels, and TikTok—with AI highlight detection and burned-in word-level subtitles.
          </p>

          <ClipUrlForm buttonLabel="Generate Shorts" />

          <p className="mt-4 text-xs text-gray-500 max-w-xl mx-auto">
            By using YT-Clipper, please only clip YouTube videos you own or have permission to repurpose.
          </p>
        </section>

        {/* Core Feature Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mt-6 sm:mt-10 w-full text-left relative z-10">
          <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-gray-900/40 border border-white/5 backdrop-blur-xl hover:border-white/10 transition group">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-4 sm:mb-6 group-hover:scale-110 transition duration-300">
              <Zap size={22} />
            </div>
            <h3 className="font-bold text-base sm:text-lg mb-2 text-white tracking-tight">Smart Highlight Engine</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Combines YouTube heatmap retention peaks and AI transcript windows to extract up to 3 best moments (15–60s) from one video.
            </p>
          </div>

          <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-gray-900/40 border border-white/5 backdrop-blur-xl hover:border-white/10 transition group">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-4 sm:mb-6 group-hover:scale-110 transition duration-300">
              <Scissors size={22} />
            </div>
            <h3 className="font-bold text-base sm:text-lg mb-2 text-white tracking-tight">9:16 Vertical Reframing</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Automatically center-crops horizontal 16:9 footage into crisp 1080x1920 vertical MP4 clips ready for Shorts, Reels, and TikTok.
            </p>
          </div>

          <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-gray-900/40 border border-white/5 backdrop-blur-xl hover:border-white/10 transition group">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 mb-4 sm:mb-6 group-hover:scale-110 transition duration-300">
              <Film size={22} />
            </div>
            <h3 className="font-bold text-base sm:text-lg mb-2 text-white tracking-tight">Animated Subtitles</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Powered by faster-whisper word timestamps with English, Tamil, and multilingual support plus Bold and Neon caption presets.
            </p>
          </div>
        </section>

        {/* How It Works */}
        <section className="w-full mt-14 sm:mt-24 text-left relative z-10">
          <div className="max-w-2xl mb-6 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mb-2.5 sm:mb-3">How It Works</h2>
            <p className="text-gray-400 text-sm md:text-base">
              Our automated YouTube to Shorts converter handles downloading, AI transcription, vertical cropping, and subtitle rendering in one pipeline.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {HOW_TO_STEPS.map((item) => (
              <div
                key={item.step}
                className="p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-gray-900/50 border border-white/10 flex flex-col gap-2.5 sm:gap-3"
              >
                <span className="text-xs font-mono font-bold text-red-400">STEP {item.step}</span>
                <h3 className="text-base sm:text-lg font-bold text-white">{item.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* AEO Quick Answer & Key Specs */}
        <section className="w-full mt-14 sm:mt-20 p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-gray-900/60 border border-white/10 text-left relative z-10">
          <div className="max-w-3xl mb-5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-2">
              What is YT Clipper?
            </h2>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              YT Clipper by Tanglome is a free online AI YouTube to Shorts converter that turns single YouTube videos under 20 minutes into up to 3 vertical 1080x1920 MP4 clips with burned-in, word-highlighted captions—with no signup and no watermark.
            </p>
          </div>
          <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 pt-4 border-t border-white/10 text-xs sm:text-sm">
            <div>
              <dt className="text-gray-400">Price</dt>
              <dd className="font-bold text-white mt-0.5">Free</dd>
            </div>
            <div>
              <dt className="text-gray-400">Signup</dt>
              <dd className="font-bold text-white mt-0.5">Not required</dd>
            </div>
            <div>
              <dt className="text-gray-400">Watermark</dt>
              <dd className="font-bold text-white mt-0.5">None</dd>
            </div>
            <div>
              <dt className="text-gray-400">Max Video Length</dt>
              <dd className="font-bold text-white mt-0.5">Under 20 mins</dd>
            </div>
            <div>
              <dt className="text-gray-400">Export Format</dt>
              <dd className="font-bold text-white mt-0.5">1080x1920 MP4</dd>
            </div>
            <div>
              <dt className="text-gray-400">Languages</dt>
              <dd className="font-bold text-white mt-0.5">English, Tamil &amp; more</dd>
            </div>
          </dl>
        </section>

        {/* Auto Subtitles with Word Highlight */}
        <section className="w-full mt-14 sm:mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center text-left relative z-10">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-400">
              <Globe size={14} /> English, Tamil &amp; Multilingual Whisper Captions
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white">
              Auto Subtitles with Word Highlight
            </h2>
            <p className="text-gray-400 text-sm md:text-base leading-relaxed">
              Keep viewers watching even on mute. YT-Clipper generates karaoke-style word-by-word captions positioned cleanly above Shorts and Reels UI buttons, and permanently burns them into your video.
            </p>
            <ul className="space-y-2.5 pt-2 text-sm text-gray-300">
              <li className="flex items-center gap-2.5">
                <Check size={16} className="text-green-400 shrink-0" />
                Word-level pop highlight animation in ASS subtitles
              </li>
              <li className="flex items-center gap-2.5">
                <Check size={16} className="text-green-400 shrink-0" />
                Switch between Default, Bold, and Neon caption presets in the Clip Editor
              </li>
              <li className="flex items-center gap-2.5">
                <Check size={16} className="text-green-400 shrink-0" />
                Supports English, Tamil, and Tanglish creator content via faster-whisper
              </li>
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/auto-subtitles"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-400 hover:text-red-300 transition"
              >
                Explore Auto Subtitles <ArrowUpRight size={15} />
              </Link>
              <Link
                to="/tamil-shorts-maker"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-400 hover:text-purple-300 transition"
              >
                Tamil Shorts &amp; Captions <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 rounded-3xl bg-gray-900/70 border border-white/10 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Built-in Caption Presets
            </div>
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-gray-950 border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-white">Default / Bold</div>
                  <div className="text-xs text-gray-400">Montserrat uppercase • black outline</div>
                </div>
                <span className="font-extrabold text-sm tracking-wide text-white">
                  VIRAL <span className="text-[#FFD23F]">SHORTS</span>
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-gray-950 border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-white">Neon Glow</div>
                  <div className="text-xs text-gray-400">2-word punchy pacing • pop effect</div>
                </div>
                <span className="font-extrabold text-sm tracking-wide text-white">
                  AUTO <span className="text-[#39FF14]">CLIPS</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Free vs Paid Alternatives */}
        <section className="w-full mt-14 sm:mt-24 text-left relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mb-2.5 sm:mb-3">
                Free vs Paid Alternatives
              </h2>
              <p className="text-gray-400 text-sm md:text-base max-w-2xl">
                Compare YT-Clipper by Tanglome against subscription-based AI video clippers like Opus Clip, Vizard AI, and Klap.
              </p>
            </div>
            <Link
              to="/opus-clip-alternative"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-400 hover:text-red-300 transition shrink-0"
            >
              Read full comparison <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="overflow-x-auto rounded-2xl sm:rounded-3xl border border-white/10 bg-gray-900/50">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="bg-white/5 text-gray-300 text-[11px] sm:text-xs uppercase tracking-wider">
                <tr>
                  <th className="p-3 sm:p-4">Feature</th>
                  <th className="p-3 sm:p-4 text-red-400">YT-Clipper (Free)</th>
                  <th className="p-3 sm:p-4 text-gray-400">Typical Paid AI Clippers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                <tr>
                  <td className="p-3 sm:p-4 font-medium text-white">Account / Login Required</td>
                  <td className="p-3 sm:p-4 text-green-400 font-semibold">No signup required</td>
                  <td className="p-3 sm:p-4 text-gray-400">Account required</td>
                </tr>
                <tr>
                  <td className="p-3 sm:p-4 font-medium text-white">Watermark on Free Export</td>
                  <td className="p-3 sm:p-4 text-green-400 font-semibold">No watermark</td>
                  <td className="p-3 sm:p-4 text-gray-400">Often watermarked on free tier</td>
                </tr>
                <tr>
                  <td className="p-3 sm:p-4 font-medium text-white">9:16 Vertical Export (1080x1920)</td>
                  <td className="p-3 sm:p-4 text-green-400 font-semibold">Included (MP4)</td>
                  <td className="p-3 sm:p-4 text-gray-400">Credit-limited</td>
                </tr>
                <tr>
                  <td className="p-3 sm:p-4 font-medium text-white">Word-Highlighted Captions</td>
                  <td className="p-3 sm:p-4 text-green-400 font-semibold">Included (English, Tamil &amp; more)</td>
                  <td className="p-3 sm:p-4 text-gray-400">Included on paid plans</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Works for Podcasts and Interviews */}
        <section className="w-full mt-14 sm:mt-24 text-left relative z-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mb-2.5 sm:mb-3">
            Works for Podcasts and Interviews
          </h2>
          <p className="text-gray-400 text-sm md:text-base max-w-2xl mb-6 sm:mb-8">
            Turn long-form YouTube content into shareable vertical clips for creators, educators, and social media teams.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {[
              {
                icon: Mic,
                title: 'Podcasts & Interviews',
                desc: 'Extract punchy answers and founder stories from interviews up to 20 minutes into 30–60 second Shorts and Reels.',
              },
              {
                icon: Video,
                title: 'Webinars, Lectures & Tutorials',
                desc: 'Clip key takeaways from educational YouTube lectures and coding sessions with burned-in captions.',
              },
              {
                icon: Globe,
                title: 'Streams, Gaming & Tamil Creators',
                desc: 'Convert livestreams, commentary, and Tamil YouTube videos into 1080x1920 vertical clips quickly.',
              },
            ].map((card) => {
              const Icon = card.icon
              return (
                <div
                  key={card.title}
                  className="p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-gray-900/50 border border-white/10 space-y-2.5 sm:space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
                    <Icon size={18} />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white">{card.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{card.desc}</p>
                </div>
              )
            })}
          </div>
        </section>

        {/* FAQ */}
        <section className="w-full mt-14 sm:mt-24 mb-6 sm:mb-8 text-left relative z-10">
          <div className="flex items-center gap-2.5 mb-5 sm:mb-6">
            <HelpCircle size={22} className="text-red-400 shrink-0" />
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white">FAQ</h2>
          </div>

          <div className="space-y-3">
            {HOME_FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl bg-gray-900/60 border border-white/10 p-4 sm:p-5 open:border-red-500/30 transition"
              >
                <summary className="cursor-pointer font-semibold text-white text-sm md:text-base list-none flex items-center justify-between gap-4">
                  <span>{faq.question}</span>
                  <span className="text-gray-400 group-open:rotate-45 transition-transform text-xl leading-none">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm text-gray-400 leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
