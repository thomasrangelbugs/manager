import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from './Button'
import { Card } from './Card'

export function Modal({
  open,
  title,
  description,
  children,
  onClose,
}: {
  open: boolean
  title: string
  description?: string
  children: ReactNode
  onClose: () => void
}) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/70 p-4 backdrop-blur md:items-center md:justify-center">
      <Card className="mx-auto w-full max-w-lg space-y-4 border-white/15 bg-pitch-900/95">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display text-2xl font-bold text-white">{title}</h3>
            {description ? <p className="text-sm text-white/60">{description}</p> : null}
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} leftIcon={<X size={16} />} aria-label="Fechar" />
        </div>
        {children}
      </Card>
    </div>
  )
}
