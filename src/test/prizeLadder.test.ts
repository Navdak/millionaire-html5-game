import { describe, it, expect } from 'vitest'
import {
  PRIZE_LADDER,
  MILESTONE_AMOUNTS,
  DEMOTION_BANK,
  QUESTIONS_PER_LEVEL,
  TOTAL_LEVELS,
  TOTAL_QUESTIONS,
  formatAmount,
  getLevelForQuestion,
  levelStartQuestion,
  getCurrentAmount,
} from '../game/prizeLadder'

describe('Prize Ladder structure', () => {
  it('has exactly 100 rungs (10 levels × 10 questions)', () => {
    expect(PRIZE_LADDER).toHaveLength(TOTAL_QUESTIONS)
    expect(TOTAL_QUESTIONS).toBe(100)
  })

  it('has milestones at questions 10, 20, 30 ... 100', () => {
    const milestones = PRIZE_LADDER.filter((r) => r.isMilestone).map((r) => r.question)
    const expected = Array.from({ length: TOTAL_LEVELS }, (_, i) => (i + 1) * QUESTIONS_PER_LEVEL)
    expect(milestones).toEqual(expected)
  })

  it('milestone amounts scale from $3,000 to $1,000,000', () => {
    expect(MILESTONE_AMOUNTS[1]).toBe(3000)
    expect(MILESTONE_AMOUNTS[5]).toBe(200000)
    expect(MILESTONE_AMOUNTS[10]).toBe(1000000)
  })

  it('questions 1–10 are Level 1', () => {
    for (let q = 1; q <= 10; q++) {
      expect(getLevelForQuestion(q)).toBe(1)
    }
  })

  it('questions 11–20 are Level 2', () => {
    for (let q = 11; q <= 20; q++) {
      expect(getLevelForQuestion(q)).toBe(2)
    }
  })

  it('questions 91–100 are Level 10', () => {
    for (let q = 91; q <= 100; q++) {
      expect(getLevelForQuestion(q)).toBe(10)
    }
  })

  it('amounts increase monotonically', () => {
    for (let i = 1; i < PRIZE_LADDER.length; i++) {
      expect(PRIZE_LADDER[i].amount).toBeGreaterThan(PRIZE_LADDER[i - 1].amount)
    }
  })
})

describe('Level start questions', () => {
  it('Level 1 starts at question 1', () => expect(levelStartQuestion(1)).toBe(1))
  it('Level 2 starts at question 11', () => expect(levelStartQuestion(2)).toBe(11))
  it('Level 5 starts at question 41', () => expect(levelStartQuestion(5)).toBe(41))
  it('Level 10 starts at question 91', () => expect(levelStartQuestion(10)).toBe(91))
})

describe('Demotion banking', () => {
  it('wrong on Level 1 gives $0 (game over)', () => {
    expect(DEMOTION_BANK[1]).toBe(0)
  })
  it('wrong on Level 2 demotes to Level 1, banks $0', () => {
    expect(DEMOTION_BANK[2]).toBe(0)
  })
  it('wrong on Level 3 demotes to Level 2, banks $3,000 (L1 milestone)', () => {
    expect(DEMOTION_BANK[3]).toBe(3000)
  })
  it('wrong on Level 6 demotes to Level 5, banks $75,000 (L4 milestone)', () => {
    expect(DEMOTION_BANK[6]).toBe(75000)
  })
  it('wrong on Level 10 demotes to Level 9, banks $800,000 (L8 milestone)', () => {
    expect(DEMOTION_BANK[10]).toBe(800000)
  })
})

describe('formatAmount', () => {
  it('formats zero as $0', () => expect(formatAmount(0)).toBe('$0'))
  it('formats 1000 as $1,000', () => expect(formatAmount(1000)).toBe('$1,000'))
  it('formats 1000000 as $1,000,000', () => expect(formatAmount(1000000)).toBe('$1,000,000'))
})

describe('getCurrentAmount', () => {
  it('returns correct amount for each question', () => {
    expect(getCurrentAmount(1)).toBe(100)
    expect(getCurrentAmount(10)).toBe(3000)
    expect(getCurrentAmount(20)).toBe(10000)
    expect(getCurrentAmount(100)).toBe(1000000)
  })
})
