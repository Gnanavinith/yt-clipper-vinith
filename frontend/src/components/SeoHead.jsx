import { useEffect } from 'react'

const BASE_URL = 'https://ytclipper.tanglome.com'

function setMetaTag(selector, attrName, attrValue, content) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attrName, attrValue)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonicalLink(href) {
  let link = document.head.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)
}

export default function SeoHead({
  title,
  description,
  keywords,
  path = '/',
  noindex = false,
  faqs = [],
  howTo = null,
  breadcrumbs = [],
}) {
  useEffect(() => {
    const canonicalUrl = `${BASE_URL}${path === '/' ? '/' : path}`

    if (title) {
      document.title = title
      setMetaTag('meta[property="og:title"]', 'property', 'og:title', title)
      setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title)
    }

    if (description) {
      setMetaTag('meta[name="description"]', 'name', 'description', description)
      setMetaTag('meta[property="og:description"]', 'property', 'og:description', description)
      setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description)
    }

    if (keywords) {
      setMetaTag('meta[name="keywords"]', 'name', 'keywords', keywords)
    }

    setMetaTag('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl)
    setCanonicalLink(canonicalUrl)

    const existingJsonLd = document.head.querySelector('script[data-seo-jsonld="true"]')
    if (existingJsonLd) {
      existingJsonLd.remove()
    }

    if (!noindex) {
      const graph = [
        {
          '@type': 'WebApplication',
          name: 'YT Clipper',
          alternateName: 'YT-Clipper by Tanglome',
          url: BASE_URL,
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'Web',
          isAccessibleForFree: true,
          inLanguage: ['en', 'ta'],
          featureList: [
            'Convert YouTube videos under 20 minutes to 9:16 vertical Shorts, Reels, and TikTok MP4 clips',
            'AI highlight detection combining YouTube heatmap retention and Whisper transcripts',
            'Word-by-word animated ASS subtitles burned into 1080x1920 video',
            'English, Tamil, and multilingual transcription via faster-whisper',
            'Online clip trimmer and caption preset editor with no signup or watermark',
          ],
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          creator: {
            '@type': 'Organization',
            name: 'Tanglome',
            url: 'https://tanglome.com',
          },
          description: description || '',
        },
      ]

      if (howTo && Array.isArray(howTo.steps) && howTo.steps.length > 0) {
        graph.push({
          '@type': 'HowTo',
          name: howTo.name,
          description: howTo.description,
          step: howTo.steps.map((s, idx) => ({
            '@type': 'HowToStep',
            position: idx + 1,
            name: s.title,
            text: s.desc,
          })),
        })
      }

      if (breadcrumbs && breadcrumbs.length > 0) {
        graph.push({
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbs.map((crumb, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: crumb.name,
            item: `${BASE_URL}${crumb.path === '/' ? '/' : crumb.path}`,
          })),
        })
      }

      if (faqs && faqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        })
      }

      const script = document.createElement('script')
      script.type = 'application/ld+json'
      script.setAttribute('data-seo-jsonld', 'true')
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': graph,
      })
      document.head.appendChild(script)
    }
  }, [title, description, keywords, path, noindex, faqs, howTo, breadcrumbs])

  return null
}
