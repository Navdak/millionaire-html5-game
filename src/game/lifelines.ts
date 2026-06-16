export type LifelineId = 'fifty-fifty' | 'ask-ai' | 'audience-poll' | 'switch-question'

export interface LifelineState {
  'fifty-fifty': boolean
  'ask-ai': boolean
  'audience-poll': boolean
  'switch-question': boolean
}

export const DEFAULT_LIFELINES: LifelineState = {
  'fifty-fifty': false,
  'ask-ai': false,
  'audience-poll': false,
  'switch-question': false,
}

export interface AiSuggestion {
  suggestedIndex: number
  confidence: number
  reasoning: string
}

export interface AudiencePoll {
  percentages: number[]
}

// Returns two indices of wrong answers to remove for 50:50
export function getFiftyFiftyRemovals(correctIndex: number, optionCount = 4): number[] {
  const wrong = Array.from({ length: optionCount }, (_, i) => i).filter(
    (i) => i !== correctIndex
  )
  // Shuffle and take 2
  for (let i = wrong.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[wrong[i], wrong[j]] = [wrong[j], wrong[i]]
  }
  return wrong.slice(0, 2)
}

// Simulates an AI suggestion — usually correct but occasionally misleading
export function getAiSuggestion(correctIndex: number, optionCount = 4): AiSuggestion {
  const isCorrect = Math.random() < 0.80 // 80% accurate
  const suggestedIndex = isCorrect
    ? correctIndex
    : (() => {
        const wrong = Array.from({ length: optionCount }, (_, i) => i).filter(
          (i) => i !== correctIndex
        )
        return wrong[Math.floor(Math.random() * wrong.length)]
      })()

  const confidence = isCorrect
    ? Math.floor(Math.random() * 20) + 75 // 75–94%
    : Math.floor(Math.random() * 25) + 45 // 45–69%

  const reasonings = isCorrect
    ? [
        'My analysis strongly points to this answer.',
        'Based on available data, this is most likely correct.',
        'High confidence — this matches multiple sources.',
      ]
    : [
        'This appears consistent with what I know.',
        'I have moderate confidence in this response.',
        'This seems plausible, but verify if unsure.',
      ]

  return {
    suggestedIndex,
    confidence,
    reasoning: reasonings[Math.floor(Math.random() * reasonings.length)],
  }
}

// Simulates audience poll — weighted toward correct but noisy
export function getAudiencePoll(correctIndex: number, optionCount = 4): AudiencePoll {
  const correctWeight = Math.random() * 30 + 50 // 50–80% for correct
  const remaining = 100 - correctWeight
  const others = Array.from({ length: optionCount - 1 }, () => Math.random())
  const othersSum = others.reduce((a, b) => a + b, 0)
  const normalized = others.map((v) => (v / othersSum) * remaining)

  const percentages = Array(optionCount).fill(0)
  let othersIdx = 0
  for (let i = 0; i < optionCount; i++) {
    if (i === correctIndex) {
      percentages[i] = Math.round(correctWeight)
    } else {
      percentages[i] = Math.round(normalized[othersIdx++])
    }
  }

  // Fix rounding to sum to 100
  const diff = 100 - percentages.reduce((a, b) => a + b, 0)
  percentages[correctIndex] += diff

  return { percentages }
}
