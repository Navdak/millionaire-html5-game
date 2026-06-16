import { useSettingsStore } from '../game/settingsStore'
import { translations } from './translations'
import type { TranslationKeys } from './types'

export function useT(): TranslationKeys {
  const language = useSettingsStore((s) => s.language)
  return translations[language] ?? translations['en']
}
