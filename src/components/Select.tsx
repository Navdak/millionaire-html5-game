import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Check } from 'lucide-react'

interface Props {
  value: string
  onChange: (v: string) => void
  options: string[]
  placeholder?: string
}

export function Select({ value, onChange, options, placeholder = 'Select…' }: Props) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="input-focus-glow w-full px-4 py-3 rounded-xl glass-card border border-[var(--border-subtle)] flex items-center justify-between gap-2 text-left bg-transparent focus:outline-none focus:border-[var(--highlight)] transition-all"
      >
        <span className={value ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}>
          {value || placeholder}
        </span>
        <ChevronDown
          size={16}
          className={[
            'text-[var(--text-muted)] shrink-0 transition-transform duration-200',
            open ? 'rotate-180' : '',
          ].join(' ')}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute z-20 mt-2 w-full max-h-56 overflow-y-auto rounded-xl glass-card border border-[var(--border-subtle)] shadow-2xl py-1 backdrop-blur-xl bg-[var(--bg-secondary)]"
          >
            {options.map((o) => (
              <button
                key={o}
                type="button"
                role="option"
                aria-selected={o === value}
                onClick={() => { onChange(o); setOpen(false) }}
                className={[
                  'w-full flex items-center justify-between gap-2 px-4 py-2.5 text-sm text-left transition-colors hover:bg-[var(--bg-card-hover)]',
                  o === value ? 'text-[var(--highlight)] font-semibold' : 'text-[var(--text-primary)]',
                ].join(' ')}
              >
                {o}
                {o === value && <Check size={14} className="shrink-0" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
