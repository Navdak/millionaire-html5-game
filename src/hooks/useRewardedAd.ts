import { useState, useRef } from 'react'

export type AdState = 'idle' | 'showing' | 'completed' | 'skipped'

export interface UseRewardedAdReturn {
  adState: AdState
  countdown: number
  showAd: () => void
  skipAd: () => void
  reset: () => void
}

const AD_DURATION = 5

export function useRewardedAd(onReward: () => void): UseRewardedAdReturn {
  const [adState, setAdState] = useState<AdState>('idle')
  const [countdown, setCountdown] = useState(AD_DURATION)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  const showAd = () => {
    setAdState('showing')
    setCountdown(AD_DURATION)
    timerRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearTimer()
          setAdState('completed')
          onReward()
          return 0
        }
        return c - 1
      })
    }, 1000)
  }

  const skipAd = () => {
    clearTimer()
    setAdState('skipped')
  }

  const reset = () => {
    clearTimer()
    setAdState('idle')
    setCountdown(AD_DURATION)
  }

  return { adState, countdown, showAd, skipAd, reset }
}
