import { describe, it, expect, beforeEach } from 'vitest'
import { QuestionEngine } from '../game/questionEngine'

describe('QuestionEngine', () => {
  let engine: QuestionEngine

  beforeEach(() => {
    engine = new QuestionEngine()
  })

  it('draws 12 easy questions', () => {
    const qs = engine.draw('easy', 12)
    expect(qs).toHaveLength(12)
    qs.forEach((q) => expect(q.difficulty).toBe('easy'))
  })

  it('draws 12 medium questions', () => {
    const qs = engine.draw('medium', 12)
    expect(qs).toHaveLength(12)
    qs.forEach((q) => expect(q.difficulty).toBe('medium'))
  })

  it('draws 12 hard questions', () => {
    const qs = engine.draw('hard', 12)
    expect(qs).toHaveLength(12)
    qs.forEach((q) => expect(q.difficulty).toBe('hard'))
  })

  it('draws 12 expert questions', () => {
    const qs = engine.draw('expert', 12)
    expect(qs).toHaveLength(12)
    qs.forEach((q) => expect(q.difficulty).toBe('expert'))
  })

  it('does not repeat IDs within a single draw', () => {
    const qs = engine.draw('easy', 12)
    const ids = qs.map((q) => q.id)
    expect(new Set(ids).size).toBe(12)
  })

  it('does not repeat questions across successive draws (until pool exhausted)', () => {
    const first = engine.draw('easy', 12)
    const second = engine.draw('easy', 12)
    const firstIds = new Set(first.map((q) => q.id))
    const secondIds = second.map((q) => q.id)
    const overlap = secondIds.filter((id) => firstIds.has(id))
    expect(overlap).toHaveLength(0)
  })

  it('resets cleanly so all questions are available again', () => {
    engine.draw('easy', 30) // drain easy pool
    engine.reset()
    const qs = engine.draw('easy', 12)
    expect(qs).toHaveLength(12)
  })

  it('each question has required fields', () => {
    const qs = engine.draw('medium', 5)
    qs.forEach((q) => {
      expect(q.id).toBeTruthy()
      expect(q.question).toBeTruthy()
      expect(q.options).toHaveLength(4)
      expect(q.correctIndex).toBeGreaterThanOrEqual(0)
      expect(q.correctIndex).toBeLessThan(4)
      expect(q.funFact).toBeTruthy()
    })
  })
})
