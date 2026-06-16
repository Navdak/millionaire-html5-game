export type GameLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10

export const QUESTIONS_PER_LEVEL = 10
export const TOTAL_LEVELS = 10
export const TOTAL_QUESTIONS = TOTAL_LEVELS * QUESTIONS_PER_LEVEL

export interface PrizeRung {
  question: number
  amount: number
  level: GameLevel
  isMilestone: boolean
}

const LEVEL_AMOUNTS: number[][] = [
  // Level 1 — Easy   ($100 → $3,000)
  [100, 200, 300, 500, 750, 1000, 1500, 2000, 2500, 3000],
  // Level 2 — Easy   ($3,500 → $10,000)
  [3500, 4000, 4500, 5000, 6000, 7000, 8000, 8500, 9000, 10000],
  // Level 3 — Medium ($11,000 → $25,000)
  [11000, 12500, 14000, 15500, 17000, 18500, 20000, 21500, 23000, 25000],
  // Level 4 — Medium ($27,000 → $75,000)
  [27000, 31000, 35000, 40000, 45000, 50000, 56000, 62000, 68000, 75000],
  // Level 5 — Medium ($82,000 → $200,000)
  [82000, 92000, 102000, 115000, 130000, 145000, 160000, 175000, 188000, 200000],
  // Level 6 — Hard   ($215,000 → $400,000)
  [215000, 235000, 255000, 275000, 295000, 315000, 335000, 355000, 378000, 400000],
  // Level 7 — Hard   ($415,000 → $600,000)
  [415000, 435000, 455000, 475000, 495000, 515000, 535000, 555000, 578000, 600000],
  // Level 8 — Hard   ($615,000 → $800,000)
  [615000, 635000, 655000, 675000, 695000, 715000, 735000, 755000, 778000, 800000],
  // Level 9 — Expert ($810,000 → $900,000)
  [810000, 822000, 834000, 846000, 858000, 868000, 876000, 884000, 892000, 900000],
  // Level 10 — Expert ($910,000 → $1,000,000)
  [910000, 922000, 934000, 946000, 958000, 968000, 976000, 984000, 992000, 1000000],
]

export const PRIZE_LADDER: PrizeRung[] = LEVEL_AMOUNTS.flatMap((amounts, levelIndex) => {
  const level = (levelIndex + 1) as GameLevel
  return amounts.map((amount, qi) => ({
    question: levelIndex * QUESTIONS_PER_LEVEL + qi + 1,
    amount,
    level,
    isMilestone: qi === QUESTIONS_PER_LEVEL - 1,
  }))
})

export const MILESTONE_AMOUNTS: Record<number, number> = {
  1: 3000,
  2: 10000,
  3: 25000,
  4: 75000,
  5: 200000,
  6: 400000,
  7: 600000,
  8: 800000,
  9: 900000,
  10: 1000000,
}

// Amount banked when wrong in this level (keep the previous-previous level's milestone)
export const DEMOTION_BANK: Record<number, number> = {
  1: 0,
  2: 0,
  3: 3000,
  4: 10000,
  5: 25000,
  6: 75000,
  7: 200000,
  8: 400000,
  9: 600000,
  10: 800000,
}

export function formatAmount(amount: number): string {
  return '$' + amount.toLocaleString('en-US')
}

export function getRungByQuestion(q: number): PrizeRung {
  return PRIZE_LADDER[q - 1]
}

export function getCurrentAmount(q: number): number {
  if (q < 1) return 0
  return PRIZE_LADDER[Math.min(q - 1, PRIZE_LADDER.length - 1)].amount
}

export function getLevelForQuestion(q: number): GameLevel {
  return Math.min(TOTAL_LEVELS, Math.ceil(q / QUESTIONS_PER_LEVEL)) as GameLevel
}

export function levelStartQuestion(level: GameLevel): number {
  return (level - 1) * QUESTIONS_PER_LEVEL + 1
}
