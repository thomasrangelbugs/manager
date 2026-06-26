import type { ReactNode } from 'react'

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        {eyebrow ? (
          <p className="text-xs uppercase tracking-[0.35em] text-white/45">{eyebrow}</p>
        ) : null}
        <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">{title}</h2>
        {description ? <p className="max-w-2xl text-sm text-white/65">{description}</p> : null}
      </div>
      {action}
    </div>
  )
}
