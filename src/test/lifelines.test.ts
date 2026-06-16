import { describe, it, expect } from 'vitest'
import {
  getFiftyFiftyRemovals,
  getAiSuggestion,
  getAudiencePoll,
  DEFAULT_LIFELINES,
} from '../game/lifelines'

describe('DEFAULT_LIFELINES', () => {
  it('all lifelines start as unused (false)', () => {
    expect(DEFAULT_LIFELINES['fifty-fifty']).toBe(false)
    expect(DEFAULT_LIFELINES['ask-ai']).toBe(false)
    expect(DEFAULT_LIFELINES['audience-poll']).toBe(false)
    expect(DEFAULT_LIFELINES['switch-question']).toBe(false)
  })
})

describe('getFiftyFiftyRemovals', () => {
  it('removes exactly 2 options', () => {
    const removed = getFiftyFiftyRemovals(0)
    expect(removed).toHaveLength(2)
  })

  it('never removes the correct answer', () => {
    for (let correctIndex = 0; correctIndex < 4; correctIndex++) {
      const removed = getFiftyFiftyRemovals(correctIndex)
      expect(removed).not.toContain(correctIndex)
    }
  })

  it('all removed indices are valid (0–3)', () => {
    const removed = getFiftyFiftyRemovals(2)
    removed.forEach((i) => {
      expect(i).toBeGreaterThanOrEqual(0)
      expect(i).toBeLessThan(4)
    })
  })

  it('no duplicate removed indices', () => {
    const removed = getFiftyFiftyRemovals(1)
    expect(new Set(removed).size).toBe(removed.length)
  })
})

describe('getAiSuggestion', () => {
  it('returns a valid index', () => {
    const s = getAiSuggestion(0)
    expect(s.suggestedIndex).toBeGreaterThanOrEqual(0)
    expect(s.suggestedIndex).toBeLessThan(4)
  })

  it('confidence is between 1 and 100', () => {
    const s = getAiSuggestion(2)
    expect(s.confidence).toBeGreaterThan(0)
    expect(s.confidence).toBeLessThanOrEqual(100)
  })

  it('includes a non-empty reasoning string', () => {
    const s = getAiSuggestion(3)
    expect(typeof s.reasoning).toBe('string')
    expect(s.reasoning.length).toBeGreaterThan(0)
  })
})

describe('getAudiencePoll', () => {
  it('returns 4 percentages', () => {
    const poll = getAudiencePoll(0)
    expect(poll.percentages).toHaveLength(4)
  })

  it('percentages sum to 100', () => {
    const poll = getAudiencePoll(1)
    const sum = poll.percentages.reduce((a, b) => a + b, 0)
    expect(sum).toBe(100)
  })

  it('all percentages are non-negative', () => {
    const poll = getAudiencePoll(2)
    poll.percentages.forEach((p) => expect(p).toBeGreaterThanOrEqual(0))
  })

  it('correct answer gets the highest percentage on average', () => {
    // Run 20 trials to check statistical tendency
    const correctIndex = 0
    let correctLeads = 0
    for (let i = 0; i < 20; i++) {
      const poll = getAudiencePoll(correctIndex)
      const max = Math.max(...poll.percentages)
      if (poll.percentages[correctIndex] === max) correctLeads++
    }
    // Should lead in majority of trials (weight is 50–80%)
    expect(correctLeads).toBeGreaterThan(12)
  })
})
