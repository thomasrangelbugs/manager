import type { ReactNode } from 'react'

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="font-display text-3xl font-bold text-white md:text-4xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-white/60">{description}</p>
      </div>
      {action}
    </div>
  )
}
