export const POLICY_PAGES = {
  'privacy-policy': {
    path: '/privacy-policy',
    badge: 'Legal & Privacy',
    title: 'Privacy Policy | YT Clipper',
    description:
      'Privacy Policy for YT Clipper by Tanglome: how YouTube links, temporary video clips, server logs, and optional Razorpay donations are handled.',
    h1: 'Privacy Policy',
    lastUpdated: 'December 8, 2026',
    summary:
      'YT Clipper does not require user accounts or logins. We process only the YouTube URLs you submit to generate clips and the minimal payment metadata returned by Razorpay if you choose to make an optional server support donation.',
    sections: [
      {
        heading: '1. Information We Process',
        body: [
          'Submitted URLs & Clips: When you paste a YouTube link, our backend temporarily downloads the video, extracts speech transcripts, and generates up to 3 vertical MP4 clips so you can preview, trim, and download them.',
          'Optional Donations: If you choose to support server costs via the optional "Buy Me a Server" overlay, we store your optional display name, optional note, donation amount, Razorpay Order ID, and Razorpay Payment ID to verify and display payment confirmation.',
          'Technical Logs: Basic HTTP request metadata (method, path, status code, response duration) is logged for reliability and abuse prevention.',
        ],
      },
      {
        heading: '2. Payment Data Security',
        body: [
          'All optional payments are processed directly by Razorpay. YT Clipper never sees, collects, or stores your credit/debit card numbers, UPI PINs, net-banking credentials, or bank account details.',
        ],
      },
      {
        heading: '3. No Account Tracking or Sale of Data',
        body: [
          'We do not require account registration, and we do not sell, rent, or trade user data to third parties.',
        ],
      },
      {
        heading: '4. Data Retention & Deletion',
        body: [
          'Downloaded source videos and generated clips are stored temporarily to serve previews, downloads, and clip edits, and may be deleted automatically or on request. Payment verification records are retained as needed for accounting and dispute resolution.',
        ],
      },
      {
        heading: '5. Contact',
        body: [
          'For privacy questions or removal requests, contact Tanglome at support@tanglome.com or visit https://tanglome.com.',
        ],
      },
    ],
  },
  'terms-and-conditions': {
    path: '/terms-and-conditions',
    badge: 'Terms of Use',
    title: 'Terms and Conditions | YT Clipper',
    description:
      'Terms and Conditions for using YT Clipper by Tanglome, including acceptable use, copyright responsibility, and optional Razorpay support.',
    h1: 'Terms and Conditions',
    lastUpdated: 'December 8, 2026',
    summary:
      'By accessing or using YT Clipper (https://ytclipper.tanglome.com), operated by Tanglome, you agree to these Terms and Conditions.',
    sections: [
      {
        heading: '1. Service Description',
        body: [
          'YT Clipper is a free online tool that converts single YouTube videos under 20 minutes into vertical 9:16 MP4 clips with AI-generated subtitles. Live streams and playlists are not supported.',
        ],
      },
      {
        heading: '2. Copyright & User Responsibility',
        body: [
          'You represent and warrant that you own the rights to, have a valid license for, or have explicit permission from the copyright holder to download, clip, edit, and repurpose any YouTube video you submit to YT Clipper.',
          'You are solely responsible for how you publish or distribute exported clips and for complying with YouTube Terms of Service and applicable copyright laws.',
        ],
      },
      {
        heading: '3. Acceptable Use',
        body: [
          'You agree not to abuse the service with automated scraping, denial-of-service traffic, illegal content, or attempts to circumvent technical rate limits or duration caps.',
        ],
      },
      {
        heading: '4. Optional Support Payments',
        body: [
          'Using YT Clipper is free. The "Buy Me a Server" feature allows users to make voluntary monetary contributions in INR via Razorpay to help cover hosting and compute costs. Contributions do not grant exclusive ownership or guaranteed SLA.',
        ],
      },
      {
        heading: '5. Availability & Limitation of Liability',
        body: [
          'YT Clipper is provided "as is" and "as available" without warranties of uninterrupted uptime or accuracy of AI transcripts. To the maximum extent permitted by law, Tanglome shall not be liable for any indirect, incidental, or consequential damages arising from use of the service.',
        ],
      },
      {
        heading: '6. Governing Law & Contact',
        body: [
          'These terms are governed by the laws of India. Questions may be sent to support@tanglome.com.',
        ],
      },
    ],
  },
  'cancellations-and-refunds': {
    path: '/cancellations-and-refunds',
    badge: 'Billing & Refunds',
    title: 'Cancellations and Refunds Policy | YT Clipper',
    description:
      'Cancellations and Refunds Policy for optional Buy Me a Server contributions on YT Clipper via Razorpay.',
    h1: 'Cancellations and Refunds',
    lastUpdated: 'December 8, 2026',
    summary:
      'YT Clipper is completely free to use with no recurring subscriptions. Any payment made through "Buy Me a Server" is a voluntary one-time contribution.',
    sections: [
      {
        heading: '1. No Subscriptions or Recurring Charges',
        body: [
          'YT Clipper does not charge subscription fees or automatic renewals. There is no paid plan to cancel.',
        ],
      },
      {
        heading: '2. Voluntary Contributions',
        body: [
          'Because "Buy Me a Server" payments are one-time voluntary tips to support server infrastructure, completed contributions are generally non-refundable once confirmed.',
        ],
      },
      {
        heading: '3. Duplicate or Failed Transactions',
        body: [
          'If your bank account or card was debited due to a technical error, duplicate transaction, or failed payment verification, please email support@tanglome.com within 7 days of the transaction with your Razorpay Payment ID, Order ID, and transaction date.',
        ],
      },
      {
        heading: '4. Refund Processing Timeline',
        body: [
          'Approved refunds for duplicate or erroneous charges will be initiated back to your original payment method via Razorpay within 5–7 business days (subject to your bank or card issuer timelines).',
        ],
      },
    ],
  },
  'shipping-policy': {
    path: '/shipping-policy',
    badge: 'Digital Delivery',
    title: 'Shipping Policy | YT Clipper',
    description:
      'Shipping Policy for YT Clipper by Tanglome: 100% digital web application with instant online MP4 delivery and no physical shipping.',
    h1: 'Shipping Policy',
    lastUpdated: 'December 8, 2026',
    summary:
      'Not Applicable (Digital Service Only). YT Clipper is an online software tool—we do not sell, pack, or ship any physical goods.',
    sections: [
      {
        heading: '1. Digital Delivery Only',
        body: [
          'All video clips generated on YT Clipper are delivered digitally in your web browser as downloadable MP4 files immediately upon job completion.',
        ],
      },
      {
        heading: '2. No Physical Shipping',
        body: [
          'No physical items are shipped for either free clip generation or optional "Buy Me a Server" contributions. Razorpay payment confirmations are shown digitally on-screen immediately after verification.',
        ],
      },
      {
        heading: '3. Support',
        body: [
          'If you experience any issue downloading a generated digital clip or confirming a Razorpay transaction, contact us at support@tanglome.com.',
        ],
      },
    ],
  },
}
