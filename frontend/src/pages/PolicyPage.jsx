import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, FileText, Mail } from 'lucide-react'
import SeoHead from '../components/SeoHead'
import { POLICY_PAGES } from '../data/policyPages'

export default function PolicyPage({ slug }) {
  const page = POLICY_PAGES[slug]

  if (!page) {
    return null
  }

  return (
    <>
      <SeoHead
        title={page.title}
        description={page.description}
        path={page.path}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: page.h1, path: page.path },
        ]}
      />

      <div className="flex-1 px-4 sm:px-6 py-8 sm:py-12 max-w-4xl mx-auto w-full">
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white transition"
          >
            <ArrowLeft size={14} /> Back to YT Clipper
          </Link>
        </div>

        {/* Policy Tabs */}
        <nav aria-label="Policy pages" className="flex flex-wrap gap-2 mb-8">
          {Object.entries(POLICY_PAGES).map(([key, item]) => {
            const active = key === slug
            return (
              <Link
                key={key}
                to={item.path}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                  active
                    ? 'bg-red-500/15 border-red-500/50 text-white'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:border-white/20'
                }`}
              >
                {item.h1}
              </Link>
            )
          })}
        </nav>

        <article className="rounded-2xl sm:rounded-3xl bg-gray-900/60 border border-white/10 p-5 sm:p-8 space-y-6">
          <header className="border-b border-white/10 pb-5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-red-400 mb-2">
              <FileText size={13} /> {page.badge}
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white">{page.h1}</h1>
            <p className="text-xs text-gray-400 mt-2">
              Effective / Last updated: {page.lastUpdated} • Operated by Tanglome
            </p>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed mt-4">{page.summary}</p>
          </header>

          <div className="space-y-6">
            {page.sections.map((section) => (
              <section key={section.heading} className="space-y-2">
                <h2 className="text-base sm:text-lg font-bold text-white">{section.heading}</h2>
                {section.body.map((paragraph, idx) => (
                  <p key={idx} className="text-sm text-gray-300 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <footer className="pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-400">
            <span className="inline-flex items-center gap-1.5">
              <Mail size={14} className="text-red-400" />
              Questions? Email{' '}
              <a
                href="mailto:support@tanglome.com"
                className="text-white underline underline-offset-4 hover:text-red-300"
              >
                support@tanglome.com
              </a>
            </span>
            <a
              href="https://tanglome.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition underline underline-offset-4"
            >
              tanglome.com
            </a>
          </footer>
        </article>
      </div>
    </>
  )
}
