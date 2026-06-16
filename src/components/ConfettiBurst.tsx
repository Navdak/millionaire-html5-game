import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Particle {
  id: number
  x: number
  y: number
  angle: number
  velocity: number
  size: number
  color: string
  shape: 'circle' | 'square' | 'diamond'
  rotation: number
  rotationSpeed: number
}

const COLORS = [
  '#f5c842', '#e8a020', '#c97c10', // golds
  '#6366f1', '#818cf8', '#4f46e5', // indigos
  '#22c55e', '#34d399', // greens
  '#f472b6', '#e879f9', // pinks
  '#ffffff', '#fde68a', // whites/light
]

const PARTICLE_COUNT = 60

function generateParticles(centerX: number, centerY: number): Particle[] {
  return Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
    id: i,
    x: centerX,
    y: centerY,
    angle: (Math.PI * 2 * i) / PARTICLE_COUNT + (Math.random() - 0.5) * 0.3,
    velocity: 300 + Math.random() * 700,
    size: 4 + Math.random() * 10,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    shape: (['circle', 'square', 'diamond'] as const)[Math.floor(Math.random() * 3)],
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 720,
  }))
}

interface Props {
  active: boolean
  onComplete?: () => void
  label?: string
}

const DURATION = 2500

export function ConfettiBurst({ active, onComplete, label = 'Level Complete!' }: Props) {
  const [particles, setParticles] = useState<Particle[]>([])
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (!active) {
      setShow(false)
      return
    }

    const cx = window.innerWidth / 2
    const cy = window.innerHeight / 2
    setParticles(generateParticles(cx, cy))
    setShow(true)

    const timer = setTimeout(() => {
      setShow(false)
      onComplete?.()
    }, DURATION)

    return () => clearTimeout(timer)
  }, [active])

  const getShapeStyle = (p: Particle): React.CSSProperties => {
    switch (p.shape) {
      case 'square':
        return { borderRadius: '2px' }
      case 'diamond':
        return { borderRadius: '2px', transform: `rotate(${p.rotation}deg)` }
      default:
        return { borderRadius: '50%' }
    }
  }

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {/* Ambient flash */}
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.3, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, times: [0, 0.08, 1] }}
            style={{
              background: 'radial-gradient(ellipse at center, color-mix(in srgb, var(--gold-start) 40%, transparent) 0%, transparent 70%)',
            }}
          />

          {particles.map((p) => {
            const rad = p.angle
            const distance = p.velocity * (DURATION / 1000)
            const dx = Math.cos(rad) * distance
            const dy = Math.sin(rad) * distance - distance * 0.3 // gravity bias

            return (
              <motion.div
                key={p.id}
                className="absolute"
                style={{
                  left: p.x,
                  top: p.y,
                  width: p.size,
                  height: p.size,
                  backgroundColor: p.color,
                  boxShadow: `0 0 ${p.size * 2}px ${p.color}`,
                  ...getShapeStyle(p),
                }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 0, rotate: 0 }}
                animate={{
                  x: dx,
                  y: dy,
                  opacity: [1, 1, 0],
                  scale: [0, 1.2, 0.6],
                  rotate: p.rotation + p.rotationSpeed * (DURATION / 1000),
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: DURATION / 1000,
                  ease: 'easeOut',
                  times: [0, 0.3, 1],
                }}
              />
            )
          })}

          {/* Center burst text */}
          {label && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0, scale: 0.3 }}
              animate={{ opacity: [0, 0.9, 0.9, 0], scale: [0.3, 1.15, 1, 0.8] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, times: [0, 0.08, 0.15, 1] }}
            >
              <span
                className="text-4xl font-black tracking-tight"
                style={{
                  fontFamily: 'Sora, sans-serif',
                  background: 'linear-gradient(135deg, var(--gold-start), var(--gold-end))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: '0 0 60px var(--glow)',
                }}
              >
                {label}
              </span>
            </motion.div>
          )}
        </div>
      )}
    </AnimatePresence>
  )
}
