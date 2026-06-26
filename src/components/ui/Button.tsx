import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { playSound } from '../../utils/audio'
import { cn } from '../../utils/format'
import { useGameStore } from '../../store/gameStore'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  leftIcon?: ReactNode
  sound?: Parameters<typeof playSound>[0]
}

export function Button({
  className,
  children,
  variant = 'primary',
  size = 'md',
  leftIcon,
  sound = 'click',
  onClick,
  ...props
}: ButtonProps) {
  const settings = useGameStore((state) => state.settings)

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-2xl font-medium transition duration-200 disabled:cursor-not-allowed disabled:opacity-50',
        size === 'sm' && 'px-3 py-2 text-sm',
        size === 'md' && 'px-4 py-3 text-sm sm:text-[15px]',
        size === 'lg' && 'px-5 py-3.5 text-base',
        variant === 'primary' &&
          'bg-[linear-gradient(135deg,var(--club-primary),var(--club-secondary))] text-white shadow-soft hover:scale-[1.01]',
        variant === 'secondary' &&
          'border border-white/10 bg-white/7 text-white hover:border-white/20 hover:bg-white/10',
        variant === 'ghost' && 'text-white/80 hover:bg-white/5 hover:text-white',
        variant === 'danger' && 'bg-rose-500/85 text-white hover:bg-rose-500',
        className,
      )}
      onClick={(event) => {
        if (!props.disabled) {
          playSound(sound, settings)
        }
        onClick?.(event)
      }}
      {...props}
    >
      {leftIcon}
      {children}
    </button>
  )
}
