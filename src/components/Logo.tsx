import { motion } from 'framer-motion'

interface Props {
  size?: number
  animated?: boolean
  className?: string
}

export function Logo({ size = 48, animated = false, className = '' }: Props) {
  const svgSize = size
  const scale = svgSize / 48

  const ringVariants = {
    animate: {
      scale: [1, 1.04, 1],
      opacity: [0.7, 1, 0.7],
    },
  }

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: svgSize * 1.2, height: svgSize * 1.2 }}>
      {/* Outer glow ring */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: svgSize * 1.2,
          height: svgSize * 1.2,
          border: `${2 * scale}px solid color-mix(in srgb, var(--gold-start) 20%, transparent)`,
          boxShadow: '0 0 30px color-mix(in srgb, var(--gold-start) 15%, transparent), inset 0 0 30px color-mix(in srgb, var(--gold-start) 5%, transparent)',
        }}
        variants={ringVariants}
        animate={animated ? 'animate' : undefined}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Logo SVG */}
      <svg
        width={svgSize}
        height={svgSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10"
      >
        <defs>
          <linearGradient id="logoGold" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop style={{ stopColor: 'var(--gold-start)' }} />
            <stop offset="0.5" style={{ stopColor: 'var(--gold-mid)' }} />
            <stop offset="1" style={{ stopColor: 'var(--gold-end)' }} />
          </linearGradient>
          <linearGradient id="logoGoldLight" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop style={{ stopColor: 'color-mix(in srgb, var(--gold-start) 60%, white)' }} />
            <stop offset="0.5" style={{ stopColor: 'var(--gold-start)' }} />
            <stop offset="1" style={{ stopColor: 'var(--gold-mid)' }} />
          </linearGradient>
          <filter id="logoGlow">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Dollar sign - bold, stylized */}
        <text
          x="24"
          y="32"
          textAnchor="middle"
          fill="url(#logoGold)"
          fontFamily="Sora, system-ui, sans-serif"
          fontWeight="800"
          fontSize="30"
          filter="url(#logoGlow)"
        >
          $
        </text>

        {/* Question mark accent - small, top-right */}
        <text
          x="34"
          y="18"
          textAnchor="middle"
          fill="url(#logoGoldLight)"
          fontFamily="Sora, system-ui, sans-serif"
          fontWeight="700"
          fontSize="14"
          opacity="0.9"
        >
          ?
        </text>

        {/* Bottom underline accent */}
        <rect x="14" y="36" width="20" height="2.5" rx="1.25" fill="url(#logoGold)" opacity="0.7" />
      </svg>
    </div>
  )
}
