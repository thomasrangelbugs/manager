import type { ReactNode } from 'react'
import { Card } from '../ui/Card'

export function MetricCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string
  value: string
  detail?: string
  icon?: ReactNode
}) {
  return (
    <Card className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-white/55">
        <p className="text-xs uppercase tracking-[0.28em]">{label}</p>
        {icon}
      </div>
      <p className="font-display text-3xl font-bold text-white">{value}</p>
      {detail ? <p className="text-sm text-white/60">{detail}</p> : null}
    </Card>
  )
}
