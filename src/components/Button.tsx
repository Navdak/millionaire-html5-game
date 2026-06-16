import { motion } from 'framer-motion'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'gold' | 'accent' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
  fullWidth?: boolean
}

const sizeClasses: Record<string, string> = {
  sm: 'px-4 py-2 text-sm rounded-xl',
  md: 'px-6 py-3 text-base rounded-2xl',
  lg: 'px-8 py-4 text-lg rounded-2xl',
}

const variantBase: Record<string, string> = {
  gold: [
    'relative overflow-hidden btn-shimmer btn-tactile-gold',
    'bg-gradient-to-r from-[var(--gold-start)] via-[var(--gold-mid)] to-[var(--gold-end)]',
    'text-black font-bold tracking-wide',
    'hover:brightness-110',
    'border border-[var(--gold-start)]/30',
  ].join(' '),

  accent: [
    'relative overflow-hidden btn-shimmer btn-tactile-accent',
    'bg-gradient-to-r from-[var(--accent-start)] via-[var(--accent-mid)] to-[var(--accent-end)]',
    'text-white font-bold tracking-wide',
    'hover:brightness-110',
    'border border-[var(--accent-start)]/30',
  ].join(' '),

  outline: [
    'relative overflow-hidden btn-tactile-outline',
    'bg-[var(--bg-card)] backdrop-blur-md',
    'border border-[var(--border-subtle)]',
    'text-[var(--text-primary)]',
    'hover:bg-[var(--bg-card-hover)]',
    'hover:border-[var(--highlight)]/60',
    'hover:text-[var(--highlight)]',
  ].join(' '),

  ghost: [
    'text-[var(--text-secondary)]',
    'hover:text-[var(--text-primary)]',
    'hover:bg-[var(--bg-card)]',
  ].join(' '),

  danger: [
    'relative overflow-hidden btn-tactile-danger',
    'bg-gradient-to-r from-red-700/20 to-red-500/20',
    'border border-red-500/40',
    'text-red-400 font-semibold',
    'hover:from-red-700/35 hover:to-red-500/35',
    'hover:border-red-400/70',
    'hover:text-red-300',
  ].join(' '),
}

export function Button({
  variant = 'outline',
  size = 'md',
  children,
  fullWidth,
  className = '',
  disabled,
  ...props
}: Props) {
  return (
    <motion.button
      whileHover={disabled ? {} : { scale: 1.02, y: -1 }}
      whileTap={disabled ? {} : { scale: 0.97, y: 3 }}
      transition={{ type: 'spring', stiffness: 600, damping: 30 }}
      className={[
        'inline-flex items-center justify-center gap-2 font-medium',
        'transition-all duration-200 cursor-pointer select-none',
        'focus-visible:outline-2 focus-visible:outline-[var(--highlight)] focus-visible:outline-offset-2',
        variantBase[variant],
        sizeClasses[size],
        fullWidth ? 'w-full' : '',
        disabled ? 'opacity-40 cursor-not-allowed pointer-events-none' : '',
        className,
      ].join(' ')}
      disabled={disabled}
      {...(props as any)}
    >
      {children}
    </motion.button>
  )
}
