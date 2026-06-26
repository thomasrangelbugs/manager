import type { HTMLAttributes } from 'react'
import { cn } from '../../utils/format'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('glass-panel panel-sheen p-5', className)} {...props} />
}
