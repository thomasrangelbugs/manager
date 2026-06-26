import { useEffect } from 'react'
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import { useGameStore } from '../../store/gameStore'
import { cn } from '../../utils/format'

const toneIcon = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
}

export function ToastStack() {
  const toasts = useGameStore((state) => state.toasts)
  const dismissToast = useGameStore((state) => state.dismissToast)

  useEffect(() => {
    if (!toasts.length) return
    const timers = toasts.map((toast) =>
      window.setTimeout(() => dismissToast(toast.id), 3600),
    )
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [toasts, dismissToast])

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-[min(92vw,360px)] flex-col gap-3">
      {toasts.map((toast) => {
        const Icon = toneIcon[toast.tone]
        return (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto animate-fade-slide rounded-2xl border p-4 shadow-soft backdrop-blur-xl',
              toast.tone === 'success' && 'border-emerald-400/25 bg-emerald-400/12',
              toast.tone === 'error' && 'border-rose-400/25 bg-rose-400/12',
              toast.tone === 'warning' && 'border-amber-400/25 bg-amber-400/12',
              toast.tone === 'info' && 'border-white/10 bg-black/55',
            )}
          >
            <div className="flex items-start gap-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-white" />
              <div>
                <p className="text-sm font-semibold text-white">{toast.title}</p>
                <p className="mt-1 text-xs text-white/70">{toast.description}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
