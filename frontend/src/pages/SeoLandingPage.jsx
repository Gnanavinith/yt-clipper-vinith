import React from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, Check, HelpCircle, ArrowLeft, ArrowUpRight } from 'lucide-react'
import SeoHead from '../components/SeoHead'
import ClipUrlForm from '../components/ClipUrlForm'
import { SEO_LANDING_PAGES } from '../data/seoPages'

export default function SeoLandingPage({ slug }) {
  const page = SEO_LANDING_PAGES[slug]

  if (!page) {
    return null
  }

  const otherPages = Object.entries(SEO_LANDING_PAGES).filter(([key]) => key !== slug)

  return (
    <>
      <SeoHead
        title={page.title}
        description={page.description}
        keywords={page.keywords}
        path={page.path}
        faqs={page.faqs}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: page.badge, path: page.path },
        ]}
      />

      <div className="flex-1 flex flex-col items-center px-4 sm:px-6 py-8 sm:py-12 max-w-5xl mx-auto w-full relative overflow-hidden">
        <div className="absolute top-24 left-1/2 -translate-x-1/2 w-[320px] sm:w-[480px] h-[320px] sm:h-[480px] bg-red-600/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="w-full text-left mb-5 sm:mb-6 relative z-10">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white transition"
          >
            <ArrowLeft size={14} /> Back to YT-Clipper Home
          </Link>
        </div>

        <section className="w-full text-center relative z-10 pb-8 sm:pb-10">
          <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-red-400 text-[11px] sm:text-xs font-semibold uppercase tracking-wider mb-5 sm:mb-6">
            <Sparkles size={13} /> {page.badge}
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold mb-4 sm:mb-5 tracking-tight leading-[1.1] text-white">
            {page.h1}
          </h1>
          <p className="text-gray-400 text-sm sm:text-base md:text-lg mb-7 sm:mb-9 max-w-2xl mx-auto leading-relaxed">
            {page.subtitle}
          </p>

          <ClipUrlForm buttonLabel={page.ctaLabel} />

          <p className="mt-4 text-xs text-gray-500">
            Free • No signup • No watermark • Only clip videos you own or have permission to reuse.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 mt-6 sm:mt-8 w-full text-left relative z-10">
          {page.highlights.map((item) => (
            <div
              key={item.title}
              className="p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-gray-900/50 border border-white/10 space-y-2 sm:space-y-2.5"
            >
              <h2 className="text-base sm:text-lg font-bold text-white">{item.title}</h2>
              <p className="text-sm text-gray-400 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </section>

        {page.quickAnswer && (
          <aside className="w-full mt-8 sm:mt-10 p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white/[0.03] border border-white/10 text-left relative z-10">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-red-400 mb-2">
              Quick Summary
            </h2>
            <p className="text-sm sm:text-base text-gray-200 leading-relaxed">{page.quickAnswer}</p>
          </aside>
        )}

        <section className="w-full mt-10 sm:mt-16 p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-gray-900/50 border border-white/10 text-left relative z-10">
          <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-4 sm:mb-5">{page.useCasesTitle}</h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-3.5 text-sm text-gray-300">
            {page.useCases.map((uc) => (
              <li key={uc} className="flex items-start gap-2.5">
                <Check size={16} className="text-green-400 shrink-0 mt-0.5" />
                <span>{uc}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="w-full mt-10 sm:mt-16 text-left relative z-10">
          <div className="flex items-center gap-2 mb-4 sm:mb-5">
            <HelpCircle size={20} className="text-red-400 shrink-0" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {page.faqs.map((faq) => (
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

        <section className="w-full mt-14 pt-8 border-t border-white/10 text-left relative z-10">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-4">
            More YT-Clipper Tools
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {otherPages.map(([key, other]) => (
              <Link
                key={key}
                to={other.path}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-gray-300 hover:text-white transition"
              >
                {other.badge} <ArrowUpRight size={13} />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
