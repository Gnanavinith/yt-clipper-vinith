import React, { useEffect, useState } from 'react'
import api from '../api/client'
import {
  Server,
  Heart,
  X,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Sparkles,
  Cpu,
  Zap,
} from 'lucide-react'

const PRESET_TIERS = [
  { amount: 49, label: 'Small Tip', sub: 'Helps a little', icon: Cpu },
  { amount: 149, label: 'Day Pass', sub: 'Most picked', icon: Server, popular: true },
  { amount: 499, label: 'Big Help', sub: 'Keeps it fast', icon: Zap },
]

function ensureRazorpayLoaded() {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(true)
  }
  return new Promise((resolve) => {
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)))
      existing.addEventListener('error', () => resolve(false))
      return
    }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve(Boolean(window.Razorpay))
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export default function BuyMeServerModal({ isOpen, onClose }) {
  const [amountInr, setAmountInr] = useState(149)
  const [customAmount, setCustomAmount] = useState('149')
  const [supporterName, setSupporterName] = useState('')
  const [message, setMessage] = useState('')
  const [config, setConfig] = useState(null)
  const [loadingConfig, setLoadingConfig] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState(null)

  useEffect(() => {
    if (!isOpen) return
    setError('')
    fetchConfig()
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !processing) {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, processing, onClose])

  const fetchConfig = async () => {
    setLoadingConfig(true)
    try {
      const res = await api.get('/donations/config')
      setConfig(res.data)
    } catch {
      setError('Could not load donation settings.')
    } finally {
      setLoadingConfig(false)
    }
  }

  const handleSelectTier = (amt) => {
    setAmountInr(amt)
    setCustomAmount(String(amt))
    setError('')
  }

  const handleCustomChange = (val) => {
    setCustomAmount(val)
    const parsed = parseInt(val, 10)
    if (!Number.isNaN(parsed)) {
      setAmountInr(parsed)
    } else {
      setAmountInr(0)
    }
    setError('')
  }

  const handleDonate = async (e) => {
    e.preventDefault()
    setError('')

    const parsedAmount = parseInt(customAmount, 10)
    if (Number.isNaN(parsedAmount) || parsedAmount < 10 || parsedAmount > 100000) {
      setError('Please enter an amount between ₹10 and ₹1,00,000.')
      return
    }

    setProcessing(true)
    try {
      const sdkLoaded = await ensureRazorpayLoaded()
      if (!sdkLoaded) {
        setError('Failed to load Razorpay Checkout. Please check your internet connection.')
        setProcessing(false)
        return
      }

      const orderRes = await api.post('/donations/order', {
        amount_inr: parsedAmount,
        supporter_name: supporterName.trim() || null,
        message: message.trim() || null,
      })

      const { order_id, amount_paise, currency, key_id } = orderRes.data

      const options = {
        key: key_id,
        amount: amount_paise,
        currency,
        name: 'YT-Clipper',
        description: 'Buy Me a Server Support',
        order_id,
        prefill: {
          name: supporterName.trim() || undefined,
        },
        notes: {
          purpose: 'buy_me_a_server',
        },
        theme: {
          color: '#e11d48',
        },
        modal: {
          ondismiss: () => {
            setProcessing(false)
          },
        },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/donations/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            })
            setReceipt(verifyRes.data)
            fetchConfig()
          } catch (verifyErr) {
            setError(
              verifyErr.response?.data?.detail ||
                'Payment completed, but verification failed. Please contact support.'
            )
          } finally {
            setProcessing(false)
          }
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', (resp) => {
        setError(resp?.error?.description || 'Payment failed or was cancelled.')
        setProcessing(false)
      })
      rzp.open()
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to start Razorpay checkout.')
      setProcessing(false)
    }
  }

  const resetAndClose = () => {
    setReceipt(null)
    setError('')
    onClose()
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md"
      onClick={() => {
        if (!processing) resetAndClose()
      }}
    >
      <div
        className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl sm:rounded-3xl bg-gray-900 border border-white/10 shadow-2xl text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top ambient accent */}
        <div className="absolute -top-24 -right-24 w-56 h-56 bg-red-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-56 h-56 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="relative flex items-start justify-between p-4 sm:p-6 pb-3.5 sm:pb-4 border-b border-white/10 gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-red-500/20 to-purple-500/20 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
              <Server size={20} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-white">Buy Me a Server</h2>
                <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-white/5 border border-white/10 text-gray-300">
                  Optional
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                Help keep this free tool running smoothly
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            disabled={processing}
            aria-label="Close donation overlay"
            className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition cursor-pointer disabled:opacity-40 shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="relative p-4 sm:p-6">
          {receipt ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-green-500/15 border border-green-500/30 flex items-center justify-center text-green-400">
                <CheckCircle2 size={30} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-1">Thank you, {receipt.supporter_name}!</h3>
              <p className="text-sm text-gray-300 mb-5">
                Your <span className="font-bold text-white">₹{receipt.amount_inr}</span> gift helps keep YT-Clipper free.
              </p>

              <div className="rounded-2xl bg-gray-950/70 border border-white/10 p-4 text-xs text-gray-400 space-y-1.5 mb-6 text-left">
                <div className="flex justify-between">
                  <span>Payment ID</span>
                  <code className="text-gray-200">{receipt.payment_id}</code>
                </div>
                <div className="flex justify-between">
                  <span>Order ID</span>
                  <code className="text-gray-200">{receipt.order_id}</code>
                </div>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 font-bold text-white text-sm transition cursor-pointer"
              >
                Back to App
              </button>
            </div>
          ) : (
            <form onSubmit={handleDonate} className="space-y-5">
              {config?.stats?.total_donations > 0 && (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-xs text-gray-300">
                  <span className="flex items-center gap-1.5">
                    <Sparkles size={14} className="text-amber-400" />
                    <span>
                      <strong>{config.stats.total_donations}</strong>{' '}
                      {config.stats.total_donations === 1 ? 'supporter' : 'supporters'} chipped in
                    </span>
                  </span>
                  <span className="font-semibold text-white">₹{config.stats.total_amount_inr} raised</span>
                </div>
              )}

              {/* Preset Server Tiers */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2.5">
                  Pick an amount
                </label>
                <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                  {PRESET_TIERS.map((tier) => {
                    const Icon = tier.icon
                    const selected = Number(customAmount) === tier.amount
                    return (
                      <button
                        key={tier.amount}
                        type="button"
                        onClick={() => handleSelectTier(tier.amount)}
                        className={`relative p-2.5 sm:p-3 rounded-2xl border text-left transition cursor-pointer ${
                          selected
                            ? 'bg-red-500/15 border-red-500 text-white shadow-lg shadow-red-600/15'
                            : 'bg-gray-950/60 border-white/10 text-gray-300 hover:border-white/20'
                        }`}
                      >
                        {tier.popular && (
                          <span className="absolute -top-2 right-1.5 sm:right-2.5 px-1.5 sm:px-2 py-0.5 rounded-full bg-gradient-to-r from-red-500 to-pink-500 text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-white">
                            Popular
                          </span>
                        )}
                        <Icon size={15} className={selected ? 'text-red-400 mb-1' : 'text-gray-400 mb-1'} />
                        <div className="text-base sm:text-lg font-extrabold leading-tight">₹{tier.amount}</div>
                        <div className="text-[11px] font-semibold text-gray-300 mt-0.5 leading-tight">{tier.label}</div>
                        <div className="text-[10px] text-gray-500 leading-tight mt-0.5">{tier.sub}</div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Custom Amount */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Or enter amount (₹)
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3.5 text-gray-400 font-semibold text-sm">₹</span>
                    <input
                      type="number"
                      min="10"
                      max="100000"
                      value={customAmount}
                      onChange={(e) => handleCustomChange(e.target.value)}
                      className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-gray-950/70 border border-white/10 focus:border-red-500 focus:outline-none text-white text-base sm:text-sm"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Your Name <span className="text-gray-500 font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    placeholder="Your name"
                    value={supporterName}
                    onChange={(e) => setSupporterName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-950/70 border border-white/10 focus:border-red-500 focus:outline-none text-white placeholder-gray-500 text-base sm:text-sm"
                  />
                </div>
              </div>

              {/* Optional message */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                  Note <span className="text-gray-500 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  maxLength={240}
                  placeholder="Say hi..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-950/70 border border-white/10 focus:border-red-500 focus:outline-none text-white placeholder-gray-500 text-base sm:text-sm"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-950/80 border border-red-800 text-red-200 text-xs">
                  {error}
                </div>
              )}

              {config && !config.enabled && (
                <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-700/60 text-amber-200 text-xs">
                  Razorpay credentials are not configured on the backend yet.
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={resetAndClose}
                  disabled={processing}
                  className="sm:w-1/3 py-3.5 px-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 font-semibold text-sm transition cursor-pointer disabled:opacity-40"
                >
                  Not now
                </button>
                <button
                  type="submit"
                  disabled={processing || loadingConfig || (config && !config.enabled)}
                  className="sm:flex-1 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 font-bold text-white text-sm shadow-xl shadow-red-600/25 transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {processing ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Opening Razorpay...
                    </>
                  ) : (
                    <>
                      <Heart size={16} /> Donate ₹{amountInr > 0 ? amountInr : 0}
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-500">
                <ShieldCheck size={13} className="text-gray-400" />
                <span>Totally optional • Safe payment via Razorpay</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
