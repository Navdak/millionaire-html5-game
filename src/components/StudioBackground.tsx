import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

const SPOTLIGHT_BEAMS = 5
const FLOATING_PARTICLES = 18
const PARTICLE_COLORS = [
  'color-mix(in srgb, var(--gold-start) 60%, transparent)',
  'color-mix(in srgb, var(--gold-start) 30%, transparent)',
  'color-mix(in srgb, var(--accent-start) 40%, transparent)',
  'rgba(255,255,255,0.15)',
]

function SpotlightBeam({ index }: { index: number }) {
  const left = 10 + (index * 20) + (Math.sin(index * 1.7) * 8)
  const delay = index * 0.4
  const duration = 6 + index * 1.5
  const angle = -8 + (index - 2) * 4

  return (
    <motion.div
      className="absolute top-0 w-20 origin-top"
      style={{
        left: `${left}%`,
        height: '120%',
        background: `linear-gradient(180deg,
          color-mix(in srgb, var(--gold-start) 12%, transparent) 0%,
          color-mix(in srgb, var(--gold-start) 6%, transparent) 30%,
          color-mix(in srgb, var(--accent-start) 3%, transparent) 60%,
          transparent 100%)`,
        transform: `rotate(${angle}deg)`,
        filter: 'blur(30px)',
      }}
      animate={{
        opacity: [0.15, 0.35, 0.15],
        scaleX: [0.8, 1.15, 0.8],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: 'easeInOut',
        delay,
      }}
    />
  )
}

function FloatingParticle({ index }: { index: number }) {
  const left = Math.random() * 100
  const delay = index * 0.7
  const duration = 8 + Math.random() * 10
  const size = 3 + Math.random() * 8
  const color = PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)]

  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{
        left: `${left}%`,
        bottom: '-10%',
        width: size,
        height: size,
        background: color,
        boxShadow: `0 0 ${size * 2}px ${color}`,
      }}
      animate={{
        y: ['-110vh', '110vh'],
        x: [0, (Math.random() - 0.5) * 80, 0],
        opacity: [0, 0.8, 0.4, 0],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: 'linear',
        delay,
      }}
    />
  )
}

function StageFloor() {
  return (
    <div className="absolute bottom-0 left-0 right-0 pointer-events-none" style={{ height: '35%' }}>
      {/* Floor gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 80% 100% at 50% 100%, color-mix(in srgb, var(--gold-start) 8%, transparent) 0%, transparent 70%),
            radial-gradient(ellipse 60% 80% at 50% 100%, color-mix(in srgb, var(--accent-start) 6%, transparent) 0%, transparent 60%),
            linear-gradient(0deg, color-mix(in srgb, var(--gold-start) 4%, transparent) 0%, transparent 50%)
          `,
        }}
      />
      {/* Floor reflection lines */}
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="absolute bottom-0 left-1/2 -translate-x-1/2"
          style={{
            bottom: `${i * 5}%`,
            width: `${60 + i * 15}%`,
            height: 1,
            background: `color-mix(in srgb, var(--gold-start) ${(0.06 - i * 0.008) * 100}%, transparent)`,
            filter: `blur(${1 + i * 0.5}px)`,
          }}
        />
      ))}
    </div>
  )
}

interface Props {
  /** Photographic stage backdrop. Omit to keep the painted-only look (Splash). */
  image?: string
  /** Visibility of the image itself before the darkening overlay is applied. */
  imageOpacity?: number
  /** Softens the photo so it reads as atmosphere, not a sharp photograph. */
  imageBlur?: number
  /** How strongly the center/edges fade back to --bg-primary, protecting card legibility. */
  overlayStrength?: number
}

export function StudioBackground({ image, imageOpacity = 0.2, imageBlur = 2, overlayStrength = 0.85 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Subtle canvas starfield
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = canvas.parentElement!.offsetWidth
      canvas.height = canvas.parentElement!.offsetHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const stars = Array.from({ length: 45 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.6,
      r: 0.3 + Math.random() * 0.8,
      twinkle: Math.random() * Math.PI * 2,
      speed: 0.005 + Math.random() * 0.015,
    }))

    let raf: number
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (const s of stars) {
        s.twinkle += s.speed
        const alpha = 0.15 + Math.sin(s.twinkle) * 0.1
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${alpha})`
        ctx.fill()
      }
      raf = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
      {/* Photographic stage backdrop — cropped to cover, never stretched */}
      {image && (
        <>
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${image})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              opacity: imageOpacity,
              filter: imageBlur ? `blur(${imageBlur}px)` : undefined,
              transform: imageBlur ? 'scale(1.05)' : undefined,
            }}
          />
          {/* Center-weighted darkening — protects the card/text zone while letting the
              stage lighting at the edges show through, so the photo reads as atmosphere
              rather than a wallpaper sitting under the UI. */}
          <div
            className="absolute inset-0"
            style={{
              background: `
                radial-gradient(ellipse 65% 55% at 50% 45%, var(--bg-primary) 0%, transparent 70%),
                linear-gradient(180deg, var(--bg-primary) 0%, transparent 28%, transparent 62%, var(--bg-primary) 100%)
              `,
              opacity: overlayStrength,
            }}
          />
        </>
      )}

      {/* Starfield canvas */}
      <canvas ref={canvasRef} className="absolute inset-0" />

      {/* Spotlight beams */}
      {Array.from({ length: SPOTLIGHT_BEAMS }).map((_, i) => (
        <SpotlightBeam key={i} index={i} />
      ))}

      {/* Floating particles */}
      {Array.from({ length: FLOATING_PARTICLES }).map((_, i) => (
        <FloatingParticle key={i} index={i} />
      ))}

      {/* Stage floor glow */}
      <StageFloor />
    </div>
  )
}
