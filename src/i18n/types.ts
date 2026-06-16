export interface TranslationKeys {
  appTitle: string
  tagline: string
  play: string
  leaderboard: string
  community: string
  learnSkills: string
  bestScore: string
  games: string
  accuracy: string
  questionOf: (n: number, total: number) => string
  level: string
  easy: string
  medium: string
  hard: string
  lockInAnswer: string
  didYouKnow: string
  continueBtn: string
  exitGame: string
  fiftyFifty: string
  askAi: string
  audiencePoll: string
  switchQuestion: string
  levelComplete: string
  youCanBank: string
  continueToLevel: (n: number) => string
  wrongAnswerWarning: string
  walkAway: string
  quitGame: string
  areYouSureQuit: string
  keepPlaying: string
  quit: string
  aiSuggestion: string
  aiSuggests: string
  gotIt: string
  audiencePollTitle: string
  audienceVoters: string
  prizeLadder: string
  close: string
  settings: string
  soundEffects: string
  backgroundMusic: string
  vibration: string
  theme: string
  difficulty: string
  language: string
  resetProgress: string
  credits: string
  midnightGold: string
  neonArcade: string
  softPastel: string
  simple: string
  classic: string
  expert: string
  resetProgressQ: string
  resetWarning: string
  cancel: string
  reset: string
  creditsTitle: string
  gameOver: string
  youWon: string
  playAgain: string
  viewLeaderboard: string
  newBest: string
  whatIsYourName: string
  yourName: string
  selectCountry: string
  letsGo: string
  leaderboardTitle: string
  rank: string
  player: string
  winnings: string
  noGamesYet: string
  getReady: string
  go: string
  version: string
  audioSection: string
  preferencesSection: string
  othersSection: string
  showHints: string
  privacyPolicy: string
  termsConditions: string
  helpSupport: string
  privacyPolicyBody: string
  termsConditionsBody: string
  winUpTo: (amount: string) => string
  continueGame: string
  explore: string
  exploreLeaderboardSub: string
  exploreSettingsSub: string
  exploreCommunitySub: string
  exploreLearnSub: string
  home: string
  developmentTeam: string
  builtWith: string
  forLearners: string
}

export type Language =
  | 'en' | 'es' | 'fr' | 'pt' | 'de' | 'it' | 'nl' | 'ru' | 'tr' | 'pl'
  | 'ar' | 'hi' | 'zh' | 'ja' | 'ko' | 'id' | 'sw' | 'yo' | 'ha' | 'ig'

export const RTL_LANGUAGES: Language[] = ['ar']

export const LANGUAGE_META: Record<Language, { flag: string; native: string; name: string }> = {
  en: { flag: '🇬🇧', native: 'English', name: 'English' },
  es: { flag: '🇪🇸', native: 'Español', name: 'Spanish' },
  fr: { flag: '🇫🇷', native: 'Français', name: 'French' },
  pt: { flag: '🇧🇷', native: 'Português', name: 'Portuguese' },
  de: { flag: '🇩🇪', native: 'Deutsch', name: 'German' },
  it: { flag: '🇮🇹', native: 'Italiano', name: 'Italian' },
  nl: { flag: '🇳🇱', native: 'Nederlands', name: 'Dutch' },
  ru: { flag: '🇷🇺', native: 'Русский', name: 'Russian' },
  tr: { flag: '🇹🇷', native: 'Türkçe', name: 'Turkish' },
  pl: { flag: '🇵🇱', native: 'Polski', name: 'Polish' },
  ar: { flag: '🇸🇦', native: 'العربية', name: 'Arabic' },
  hi: { flag: '🇮🇳', native: 'हिंदी', name: 'Hindi' },
  zh: { flag: '🇨🇳', native: '中文', name: 'Chinese' },
  ja: { flag: '🇯🇵', native: '日本語', name: 'Japanese' },
  ko: { flag: '🇰🇷', native: '한국어', name: 'Korean' },
  id: { flag: '🇮🇩', native: 'Bahasa', name: 'Indonesian' },
  sw: { flag: '🇰🇪', native: 'Kiswahili', name: 'Swahili' },
  yo: { flag: '🇳🇬', native: 'Yorùbá', name: 'Yoruba' },
  ha: { flag: '🇳🇬', native: 'Hausa', name: 'Hausa' },
  ig: { flag: '🇳🇬', native: 'Igbo', name: 'Igbo' },
}
