import allQuestions from '../data/questions.json'

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert'

export interface Question {
  id: string
  category: string
  difficulty: Difficulty
  question: string
  options: string[]
  correctIndex: number
  funFact: string
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function shuffleOptions(q: Question): Question {
  const order = shuffle(q.options.map((_, i) => i))
  return {
    ...q,
    options: order.map((i) => q.options[i]),
    correctIndex: order.indexOf(q.correctIndex),
  }
}

export class QuestionEngine {
  private usedIds: Set<string> = new Set()
  private pools: Record<Difficulty, Question[]> = {
    easy: [],
    medium: [],
    hard: [],
    expert: [],
  }

  constructor() {
    this.reset()
  }

  reset() {
    this.usedIds = new Set()
    const typed = allQuestions as Question[]
    this.pools = {
      easy: shuffle(typed.filter((q) => q.difficulty === 'easy')),
      medium: shuffle(typed.filter((q) => q.difficulty === 'medium')),
      hard: shuffle(typed.filter((q) => q.difficulty === 'hard')),
      expert: shuffle(typed.filter((q) => q.difficulty === 'expert')),
    }
  }

  draw(difficulty: Difficulty, count: number): Question[] {
    const result: Question[] = []
    let pool = this.pools[difficulty]

    while (result.length < count) {
      const available = pool.filter((q) => !this.usedIds.has(q.id))
      if (available.length === 0) {
        pool = shuffle(this.pools[difficulty])
        const batchIds = new Set(result.map((q) => q.id))
        const fresh = pool.filter((q) => !batchIds.has(q.id))
        if (fresh.length === 0) break
        result.push(fresh[0])
        this.usedIds.add(fresh[0].id)
      } else {
        result.push(available[0])
        this.usedIds.add(available[0].id)
        pool = pool.filter((q) => q.id !== available[0].id)
      }
    }

    this.pools[difficulty] = pool
    return result.map(shuffleOptions)
  }

  markUsed(id: string) {
    this.usedIds.add(id)
  }
}
