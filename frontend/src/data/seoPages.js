export const HOME_FAQS = [
  {
    question: 'Is YT-Clipper really free with no signup or watermark?',
    answer:
      'Yes. YT-Clipper by Tanglome is completely free to use with no account signup, no login wall, and no watermark added to your exported 1080x1920 MP4 clips.',
  },
  {
    question: 'Can I convert a long YouTube video into Shorts, Reels, and TikToks?',
    answer:
      'Yes. Paste any YouTube link and the pipeline downloads the video, transcribes speech with AI, detects up to 3 top highlight moments (15-60 seconds each), center-crops from 16:9 to 9:16 vertical format, and burns in animated word-level captions.',
  },
  {
    question: 'Does it support Tamil, Tanglish, and multilingual subtitles?',
    answer:
      'Yes. Powered by faster-whisper, YT-Clipper supports English, Tamil, and multilingual speech transcription with word-by-word timestamps rendered cleanly using Noto Sans Tamil and modern caption fonts.',
  },
  {
    question: 'Can I trim the clip or change subtitle styles after generating?',
    answer:
      'Yes. Every generated clip includes an online Clip Editor where you can adjust start and end timestamps, rename the clip title, pick a caption preset (Default, Bold, or Neon), and re-render the final MP4.',
  },
  {
    question: 'What is the maximum YouTube video length YT-Clipper supports?',
    answer:
      'YT-Clipper supports single YouTube videos under 20 minutes (1200 seconds). Live streams and playlists are not supported.',
  },
  {
    question: 'Am I allowed to clip any YouTube video?',
    answer:
      'You should only download, clip, and repurpose YouTube videos that you own, have licensed, or have explicit permission from the copyright holder to reuse.',
  },
]

export const SEO_LANDING_PAGES = {
  'youtube-to-shorts': {
    path: '/youtube-to-shorts',
    badge: 'YouTube to 9:16 Converter',
    title: 'Free YouTube to Shorts Converter Online | 9:16 Vertical - YT Clipper',
    description:
      'Convert any YouTube link to 1080x1920 vertical Shorts, Instagram Reels and TikTok clips for free. Auto crops 16:9 to 9:16 with burned-in captions. No signup.',
    keywords:
      'youtube to shorts converter free, convert youtube video to shorts free, youtube to reels converter, youtube to tiktok converter free, 16:9 to 9:16 video converter free, 1080x1920 video export online',
    h1: 'Free YouTube to Shorts, Reels & TikTok Converter',
    subtitle:
      'Paste a YouTube URL to convert horizontal 16:9 videos into crisp 1080x1920 vertical clips ready for YouTube Shorts, Instagram Reels, and TikTok—with zero watermark.',
    quickAnswer:
      'YT Clipper converts single YouTube videos under 20 minutes into up to 3 vertical 1080x1920 MP4 clips with burned-in word-highlighted subtitles—free, with no signup and no watermark.',
    ctaLabel: 'Convert to Shorts',
    highlights: [
      {
        title: '16:9 to 9:16 Center Crop',
        body: 'Automatically scales and crops widescreen YouTube videos into 1080x1920 vertical MP4 files optimized for mobile feeds.',
      },
      {
        title: '3 Ready-to-Post Clips per Link',
        body: 'Generates up to 3 distinct 15–60 second short clips from one YouTube video in a single background job.',
      },
      {
        title: 'No Watermark, Direct MP4 Download',
        body: 'Preview every vertical short in the browser, fine-tune start/end seconds, and download clean MP4 files without signing up.',
      },
    ],
    useCasesTitle: 'Built for Shorts, Instagram Reels & TikTok',
    useCases: [
      'Repurpose long YouTube uploads into vertical Shorts to grow channel reach',
      'Export 9:16 clips for Instagram Reels from interviews, vlogs, and podcasts',
      'Turn webinars, livestreams, and lectures into bite-sized vertical video clips',
      'Trim start/end timestamps online before downloading your final MP4',
    ],
    faqs: [
      {
        question: 'What resolution are the converted YouTube Shorts exported in?',
        answer:
          'Every clip is reframed to 1080x1920 (9:16 vertical aspect ratio) using FFmpeg H.264/AAC encoding, matching YouTube Shorts, Instagram Reels, and TikTok requirements.',
      },
      {
        question: 'Do I need to install software or create an account?',
        answer:
          'No. YT-Clipper runs online in your browser with no signup and no watermark on downloaded MP4 clips.',
      },
      {
        question: 'Can I convert a YouTube link to Instagram Reels and TikTok too?',
        answer:
          'Yes. The 1080x1920 vertical MP4 output with burned-in captions works directly on YouTube Shorts, Instagram Reels, and TikTok.',
      },
    ],
  },
  'free-ai-clip-maker': {
    path: '/free-ai-clip-maker',
    badge: 'AI Highlight Detector',
    title: 'Free AI Clip Maker & Highlight Generator from YouTube | YT Clipper',
    description:
      'Turn long YouTube videos, podcasts and interviews into viral short clips automatically. AI finds the most replayed moments and exports 3 clips free.',
    keywords:
      'ai video clipper, ai highlight generator, ai podcast clip generator free, most replayed clips youtube, youtube heatmap clip tool, viral clip generator free, repurpose long videos into short clips',
    h1: 'Free AI Clip Maker & Highlight Generator for YouTube',
    subtitle:
      'Automatically extract high-engagement moments from podcasts, interviews, webinars, and long-form YouTube videos using Whisper transcripts and YouTube heatmap retention data.',
    quickAnswer:
      'YT Clipper detects up to 3 non-overlapping 15–60 second highlights from any YouTube video under 20 minutes by pairing faster-whisper word timestamps with YouTube heatmap retention data.',
    ctaLabel: 'Find Best Moments',
    highlights: [
      {
        title: 'YouTube Heatmap + Transcript Scoring',
        body: 'Combines YouTube most-replayed heatmap retention signals with sliding transcript windows to isolate top 15–60s moments.',
      },
      {
        title: 'Ideal for Podcasts & Interviews',
        body: 'Turn podcast segments, founder interviews, gaming clips, and lectures (up to 20 minutes) into 3 non-overlapping highlight clips.',
      },
      {
        title: 'Interactive Clip Trimmer',
        body: 'Need tighter pacing? Open any AI-picked highlight in the Clip Editor to adjust start and end times and re-render instantly.',
      },
    ],
    useCasesTitle: 'What You Can Clip Automatically',
    useCases: [
      'AI podcast clip generator for creators and video podcasters',
      'Shorts from interviews, webinars, livestreams, and motivational talks',
      'Lecture and educational video highlights for YouTube channels',
      'Cricket, sports commentary, and gaming highlight clips',
    ],
    faqs: [
      {
        question: 'How does the AI highlight detector choose clips?',
        answer:
          'YT-Clipper transcribes the video with faster-whisper word timestamps, scans 15–60 second windows, scores them with YouTube heatmap data when available, and selects up to 3 non-overlapping highlights.',
      },
      {
        question: 'What happens if a YouTube video has no heatmap data?',
        answer:
          'If a video does not yet have YouTube most-replayed heatmap data, the clipper still extracts structured 15–60s transcript windows that you can preview and trim in the editor.',
      },
    ],
  },
  'auto-subtitles': {
    path: '/auto-subtitles',
    badge: 'Karaoke Word Highlighting',
    title: 'Free Auto Subtitles & Animated Captions for Shorts | YT Clipper',
    description:
      'Generate word-by-word karaoke subtitles and burn animated captions into YouTube Shorts and Reels for free. Choose Default, Bold or Neon styles.',
    keywords:
      'auto subtitles for shorts free, auto caption generator free, animated subtitles generator free, word by word captions free, karaoke style subtitles video, burn subtitles into video free, caption style presets neon bold',
    h1: 'Free Auto Subtitles with Word-by-Word Highlighting',
    subtitle:
      'Generate accurate word-level captions with faster-whisper and hardcode animated ASS subtitles directly into your vertical clips—styled with Bold, Neon, or Clean presets.',
    quickAnswer:
      'YT Clipper generates word-level timestamps with faster-whisper and permanently burns animated karaoke-style ASS subtitles into your 1080x1920 MP4 clips using Default, Bold, Clean, Impact, or Neon presets.',
    ctaLabel: 'Generate Captions',
    highlights: [
      {
        title: 'Word-by-Word Pop Highlight',
        body: 'Groups 2–3 words at a time and highlights each spoken word in real time with subtle pop scaling so viewers stay hooked.',
      },
      {
        title: 'Safe Margin Positioning',
        body: 'Places captions above the bottom Shorts/Reels UI buttons so your subtitles are never covered by titles or like icons.',
      },
      {
        title: 'Default, Bold & Neon Presets',
        body: 'Switch caption presets in the Clip Editor (Default yellow highlight, Bold outline, or Neon green glow) and re-burn via FFmpeg.',
      },
    ],
    useCasesTitle: 'Why Burned-In Animated Captions Matter',
    useCases: [
      'Boost watch time for viewers scrolling Shorts and Reels on mute',
      'Hardcoded ASS subtitles work everywhere without relying on platform auto-captions',
      'Supports English, Tamil, and multilingual speech transcription via Whisper',
      'Re-render caption styles anytime in the built-in Clip Editor',
    ],
    faqs: [
      {
        question: 'Are the subtitles burned into the video or separate files?',
        answer:
          'Subtitles are generated as styled ASS files and permanently burned into the 1080x1920 MP4 video using FFmpeg so they display identically on Shorts, Reels, and TikTok.',
      },
      {
        question: 'Can I change caption styles after the clip is generated?',
        answer:
          'Yes. Open the Clip Editor for any clip, choose Default, Bold, or Neon, and click Save & Re-render Clip.',
      },
    ],
  },
  'tamil-shorts-maker': {
    path: '/tamil-shorts-maker',
    badge: 'Tamil & Tanglish Ready',
    title: 'Free Tamil YouTube Shorts Maker & Tamil Subtitles | YT Clipper',
    description:
      'Create Tamil YouTube Shorts and Instagram Reels with free AI Tamil & Tanglish auto captions powered by Whisper. No signup, no watermark.',
    keywords:
      'youtube shorts maker tamil, tamil subtitles generator free, tamil auto captions for reels, youtube to shorts tamil, free shorts maker india, tamil video clipper online, tanglish captions generator, tamil whisper subtitles',
    h1: 'Free Tamil YouTube Shorts Maker & Auto Captions',
    subtitle:
      'Built for Tamil creators and podcasters in India: turn long Tamil YouTube videos into 9:16 Shorts and Reels with AI-transcribed Tamil & multilingual word-level captions.',
    quickAnswer:
      'YT Clipper supports Tamil and Tanglish audio transcription via faster-whisper, producing 9:16 vertical Shorts and Reels with word-highlighted captions and no watermark or login.',
    ctaLabel: 'Make Tamil Shorts',
    highlights: [
      {
        title: 'Whisper Tamil Speech Recognition',
        body: 'Uses faster-whisper multilingual speech recognition to capture Tamil and English/Tanglish dialogue with word-level timestamps.',
      },
      {
        title: 'Noto Sans Tamil Typography',
        body: 'Styled with clean, readable Tamil font support and high-contrast outlines designed for vertical mobile screens.',
      },
      {
        title: 'Free for Creators in India',
        body: 'Zero USD subscription fees, zero watermarks, and no signup—plus optional ₹ INR server support if you want to chip in.',
      },
    ],
    useCasesTitle: 'Popular Ways Tamil Creators Use YT-Clipper',
    useCases: [
      'Tamil podcast and interview highlight reels for Instagram and YouTube Shorts',
      'Educational, tech, and coding tutorials clipped into 60-second explainers',
      'Motivational clips, movie reviews, and cricket commentary Shorts',
      'Reels for Tamil creators who want fast 9:16 vertical reframing',
    ],
    faqs: [
      {
        question: 'Does YT-Clipper support Tamil audio and Tamil captions?',
        answer:
          'Yes. faster-whisper detects Tamil automatically and generates word-level timestamps that are burned into your 9:16 Short or Reel.',
      },
      {
        question: 'Is there any watermark or subscription required in India?',
        answer:
          'No. YT-Clipper is free to use without a credit card, login, or watermark.',
      },
    ],
  },
  'opus-clip-alternative': {
    path: '/opus-clip-alternative',
    badge: 'Free Alternative',
    title: 'Free Opus Clip Alternative (No Watermark, No Signup) | YT Clipper',
    description:
      'Looking for a free Opus Clip, Vizard AI or Klap alternative? YT-Clipper turns YouTube videos into 9:16 Shorts with animated captions, zero watermark and no signup.',
    keywords:
      'opus clip alternative free, free opus clip alternative, vizard ai alternative free, klap alternative free, submagic alternative free, best free ai clipper 2027, youtube clipper no login free, free shorts maker no watermark',
    h1: 'Free Opus Clip Alternative Without Watermarks or Signups',
    subtitle:
      'Skip credit limits and mandatory accounts. YT-Clipper by Tanglome converts YouTube videos into 9:16 vertical Shorts with Whisper word-highlight captions for free.',
    quickAnswer:
      'YT Clipper is a free Opus Clip alternative that exports up to 3 watermark-free 1080x1920 MP4 Shorts per YouTube link (under 20 minutes) without requiring a signup or monthly credits.',
    ctaLabel: 'Try It Free Now',
    highlights: [
      {
        title: 'No Monthly Credit Walls',
        body: 'Generate 3 vertical clips per YouTube video without hitting free-trial minute caps or watermarks.',
      },
      {
        title: 'No Login Required',
        body: 'Paste a YouTube URL and start processing immediately—no email verification or paywall popups.',
      },
      {
        title: 'Full Trim & Caption Control',
        body: 'Customize clip start/end seconds, titles, and Bold/Neon/Default subtitle presets right in the browser.',
      },
    ],
    useCasesTitle: 'YT-Clipper vs Paid AI Clipping Tools',
    useCases: [
      'Free Opus Clip alternative for creators testing YouTube Shorts workflows',
      'Lightweight Vizard AI and Klap alternative with no watermark on exports',
      'Submagic-style word-highlighted animated captions built into the export pipeline',
      'Open local-friendly architecture powered by yt-dlp, faster-whisper, and FFmpeg',
    ],
    faqs: [
      {
        question: 'How does YT-Clipper compare to Opus Clip, Vizard, or Klap?',
        answer:
          'Paid tools often restrict free users with minute credits, watermarks, or account signups. YT-Clipper is free with no login and no watermark, exporting 1080x1920 MP4 clips with word-level Whisper captions.',
      },
      {
        question: 'Can I still edit the clips YT-Clipper generates?',
        answer:
          'Yes. You can adjust start and end timestamps, edit the clip title, switch caption presets, and re-render the MP4 in the Clip Editor.',
      },
    ],
  },
}
