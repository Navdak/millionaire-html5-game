import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { MonitorPlay, CircleCheck } from 'lucide-react'
import { Modal } from './Modal'
import { Button } from './Button'
import { useRewardedAd } from '../hooks/useRewardedAd'

interface Props {
  open: boolean
  onReward: () => void
  onClose: () => void
}

export function AdGate({ open, onReward, onClose }: Props) {
  const { adState, countdown, showAd, skipAd, reset } = useRewardedAd(() => {
    setTimeout(() => {
      onReward()
      onClose()
      reset()
    }, 800)
  })

  useEffect(() => {
    if (open) {
      reset()
    }
  }, [open])

  const handleStart = () => showAd()

  const handleSkip = () => {
    skipAd()
    onClose()
    reset()
  }

  return (
    <Modal open={open} title="Switch Question" className="text-center">
      <div className="flex flex-col items-center gap-4">
        {adState === 'idle' && (
          <>
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-black"
              style={{ background: 'linear-gradient(135deg, var(--gold-start), var(--gold-end))' }}
            >
              <MonitorPlay size={30} strokeWidth={1.5} />
            </div>
            <p className="text-[var(--text-secondary)] text-sm">
              Watch a short ad to unlock <strong className="text-[var(--text-primary)]">Switch Question</strong> and replace this question with a new one of the same difficulty.
            </p>
            <p className="text-[10px] text-[var(--text-muted)] bg-[var(--bg-card)] px-3 py-1.5 rounded-lg border border-[var(--border-subtle)]">
              Ad simulation — real ads coming soon
            </p>
            <div className="flex gap-3 w-full mt-2">
              <Button variant="ghost" onClick={handleSkip} fullWidth>Cancel</Button>
              <Button variant="gold" onClick={handleStart} fullWidth>Watch Ad</Button>
            </div>
          </>
        )}

        {adState === 'showing' && (
          <>
            <motion.div
              className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-[var(--highlight)] border-2 border-[var(--highlight)]/40"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
            >
              {countdown}
            </motion.div>
            <p className="text-[var(--text-secondary)] text-sm">Ad playing…</p>
            <p className="text-[10px] text-[var(--text-muted)]">
              Ad simulation — real ads coming soon
            </p>
            {countdown <= 0 && (
              <Button variant="ghost" size="sm" onClick={handleSkip}>Close Ad</Button>
            )}
          </>
        )}

        {adState === 'completed' && (
          <>
            <CircleCheck size={48} className="text-green-400" strokeWidth={1.5} />
            <p className="text-green-400 font-semibold">Reward earned!</p>
            <p className="text-[var(--text-secondary)] text-sm">Switching your question…</p>
          </>
        )}
      </div>
    </Modal>
  )
}
