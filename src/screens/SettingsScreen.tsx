import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft, Settings, Volume2, Music, Smartphone, Trash2, Info, Mail, Users,
  Moon, Zap, Sparkles, Smile, Target, Flame, Coins, Heart, Lightbulb,
  Shield, FileText, HelpCircle,
} from 'lucide-react'
import { useSettingsStore, type Theme, type Difficulty } from '../game/settingsStore'
import { useProfileStore } from '../game/profileStore'
import { useMusic } from '../hooks/useSound'
import { Modal } from '../components/Modal'
import { Button } from '../components/Button'
import { useT } from '../i18n/useT'
import { LANGUAGE_META, type Language } from '../i18n/types'

function Toggle({ value, onChange, label, icon }: {
  value: boolean
  onChange: (v: boolean) => void
  label: string
  icon: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-[var(--border-subtle)]">
      <span className="flex items-center gap-2 text-[var(--text-primary)] text-sm">
        <span className="text-[var(--text-muted)]">{icon}</span>
        {label}
      </span>
      <motion.button
        onClick={() => onChange(!value)}
        whileTap={{ scale: 0.92 }}
        className={[
          'w-12 h-6 rounded-full transition-colors duration-300 relative',
          value ? 'bg-[var(--accent-mid)]' : 'bg-[var(--bg-card)]',
        ].join(' ')}
        style={{
          boxShadow: value
            ? 'inset 0 2px 4px rgba(0,0,0,0.25)'
            : 'inset 0 2px 4px rgba(0,0,0,0.35)',
        }}
        aria-label={label}
        role="switch"
        aria-checked={value}
      >
        <motion.div
          className="w-5 h-5 rounded-full bg-white absolute top-0.5"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.4), 0 0 0 1px rgba(0,0,0,0.05)' }}
          animate={{ left: value ? '26px' : '2px' }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </motion.button>
    </div>
  )
}

function VolumeSlider({ value, onChange, label, icon }: {
  value: number
  onChange: (v: number) => void
  label: string
  icon: React.ReactNode
}) {
  return (
    <div className="py-3 border-b border-[var(--border-subtle)]">
      <div className="flex items-center justify-between mb-2">
        <span className="flex items-center gap-2 text-[var(--text-primary)] text-sm">
          <span className="text-[var(--text-muted)]">{icon}</span>
          {label}
        </span>
        <span className="text-[var(--accent-start)] text-sm font-bold tabular-nums">{value}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="accent-slider"
        style={{
          background: `linear-gradient(to right, var(--accent-start) ${value}%, var(--bg-card) ${value}%)`,
        }}
        aria-label={label}
      />
    </div>
  )
}

function ListRow({ icon, label, onClick, href, danger }: {
  icon: React.ReactNode
  label: string
  onClick?: () => void
  href?: string
  danger?: boolean
}) {
  const rowClass = "w-full flex items-center justify-between py-2.5 px-2 -mx-2 rounded-xl border-b border-[var(--border-subtle)] last:border-b-0 text-left transition-colors hover:bg-[var(--bg-card-hover)]"
  const content = (
    <>
      <span className={[
        'flex items-center gap-3 text-sm',
        danger ? 'text-red-400' : 'text-[var(--text-primary)]',
      ].join(' ')}>
        <span className={[
          'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
          danger ? 'bg-red-500/10 text-red-400' : 'bg-[var(--bg-card)] text-[var(--text-muted)]',
        ].join(' ')}>
          {icon}
        </span>
        {label}
      </span>
    </>
  )

  if (href) {
    return (
      <motion.a href={href} whileTap={{ scale: 0.98 }} className={rowClass}>{content}</motion.a>
    )
  }
  return (
    <motion.button onClick={onClick} whileTap={{ scale: 0.98 }} className={rowClass}>{content}</motion.button>
  )
}

function OptionGroup<T extends string>({
  label, value, options, onChange,
}: {
  label: string
  value: T
  options: { id: T; label: string; icon: React.ReactNode }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="py-3 border-b border-[var(--border-subtle)]">
      <p className="text-[var(--text-muted)] text-xs uppercase tracking-wider mb-2">{label}</p>
      <div className="flex gap-2 flex-wrap">
        {options.map((o) => {
          const active = value === o.id
          return (
            <motion.button
              key={o.id}
              onClick={() => onChange(o.id)}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              className={[
                'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-colors border',
                active
                  ? 'bg-[var(--highlight)]/20 border-[var(--highlight)]/50 text-[var(--highlight)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--highlight)]/30 hover:text-[var(--text-primary)]',
              ].join(' ')}
            >
              <span className={active ? 'text-[var(--highlight)]' : 'text-[var(--text-muted)]'}>
                {o.icon}
              </span>
              {o.label}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

function LanguagePicker({ value, onChange }: { value: Language; onChange: (v: Language) => void }) {
  const t = useT()
  const langs = Object.entries(LANGUAGE_META) as [Language, typeof LANGUAGE_META[Language]][]

  return (
    <div className="py-3">
      <p className="text-[var(--text-muted)] text-xs uppercase tracking-wider mb-3">{t.language}</p>
      <div className="grid grid-cols-2 gap-2">
        {langs.map(([code, meta]) => (
          <motion.button
            key={code}
            onClick={() => onChange(code)}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 500, damping: 25 }}
            className={[
              'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-colors border text-left',
              value === code
                ? 'bg-[var(--highlight)]/20 border-[var(--highlight)]/50 text-[var(--highlight)]'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--highlight)]/30',
            ].join(' ')}
          >
            <span className="text-base leading-none">{meta.flag}</span>
            <span className="truncate">{meta.native}</span>
          </motion.button>
        ))}
      </div>
    </div>
  )
}

export function SettingsScreen() {
  const navigate = useNavigate()
  const t = useT()
  const settings = useSettingsStore()
  const resetProgress = useProfileStore((s) => s.resetProgress)
  const { toggleMusic } = useMusic()
  const [showResetModal, setShowResetModal] = useState(false)
  const [showCreditsModal, setShowCreditsModal] = useState(false)
  const [infoModal, setInfoModal] = useState<'privacy' | 'terms' | null>(null)

  const handleReset = () => {
    resetProgress()
    setShowResetModal(false)
    navigate('/setup', { replace: true })
  }

  const applyTheme = (th: Theme) => {
    document.documentElement.setAttribute('data-theme', th === 'midnight-gold' ? '' : th)
    settings.setTheme(th)
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] max-w-md mx-auto">
      <div className="flex items-center gap-3 px-4 pt-6 pb-4">
        <motion.button
          onClick={() => navigate(-1)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 500, damping: 25 }}
          className="btn-tactile-outline w-10 h-10 rounded-xl glass-card flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          aria-label="Back"
        >
          <ArrowLeft size={20} />
        </motion.button>
        <div className="flex items-center gap-2 flex-1">
          <Settings size={18} className="text-[var(--accent-start)]" />
          <h1 className="text-xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'Sora' }}>
            {t.settings}
          </h1>
        </div>
      </div>

      <div className="flex-1 px-4 overflow-y-auto pb-8">
        <p className="text-[var(--text-muted)] text-xs uppercase tracking-wider mb-2 px-1">{t.audioSection}</p>
        <motion.div
          className="glass-card rounded-2xl px-5 py-2 mb-5"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <VolumeSlider
            value={settings.musicVolume}
            onChange={(v) => { settings.setMusicVolume(v); toggleMusic(v > 0) }}
            label={t.backgroundMusic}
            icon={<Music size={16} />}
          />
          <VolumeSlider
            value={settings.sfxVolume}
            onChange={settings.setSfxVolume}
            label={t.soundEffects}
            icon={<Volume2 size={16} />}
          />
          <Toggle value={settings.vibrationEnabled} onChange={settings.setVibrationEnabled} label={t.vibration} icon={<Smartphone size={16} />} />
        </motion.div>

        <p className="text-[var(--text-muted)] text-xs uppercase tracking-wider mb-2 px-1">{t.preferencesSection}</p>
        <motion.div
          className="glass-card rounded-2xl px-5 py-2 mb-5"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <Toggle value={settings.showHints} onChange={settings.setShowHints} label={t.showHints} icon={<Lightbulb size={16} />} />
          <OptionGroup<Theme>
            label={t.theme}
            value={settings.theme}
            options={[
              { id: 'midnight-gold', label: t.midnightGold, icon: <Moon size={14} /> },
              { id: 'neon-arcade',   label: t.neonArcade,   icon: <Zap size={14} /> },
              { id: 'soft-pastel',   label: t.softPastel,   icon: <Sparkles size={14} /> },
            ]}
            onChange={applyTheme}
          />
          <OptionGroup<Difficulty>
            label={t.difficulty}
            value={settings.difficulty}
            options={[
              { id: 'simple',  label: t.simple,  icon: <Smile size={14} /> },
              { id: 'classic', label: t.classic, icon: <Target size={14} /> },
              { id: 'expert',  label: t.expert,  icon: <Flame size={14} /> },
            ]}
            onChange={settings.setDifficulty}
          />
          <LanguagePicker value={settings.language} onChange={settings.setLanguage} />
        </motion.div>

        <p className="text-[var(--text-muted)] text-xs uppercase tracking-wider mb-2 px-1">{t.othersSection}</p>
        <motion.div
          className="glass-card rounded-2xl px-5 py-1 mb-5"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <ListRow icon={<Info size={16} />} label={t.credits} onClick={() => setShowCreditsModal(true)} />
          <ListRow icon={<Shield size={16} />} label={t.privacyPolicy} onClick={() => setInfoModal('privacy')} />
          <ListRow icon={<FileText size={16} />} label={t.termsConditions} onClick={() => setInfoModal('terms')} />
          <ListRow icon={<HelpCircle size={16} />} label={t.helpSupport} href="mailto:development@linkskool.com" />
          <ListRow icon={<Trash2 size={16} />} label={t.resetProgress} onClick={() => setShowResetModal(true)} danger />
        </motion.div>

        <div className="text-center text-[var(--text-muted)] text-xs">
          <p>{t.appTitle} {t.version}</p>
        </div>
      </div>

      {/* Privacy / Terms placeholder modal */}
      <Modal open={infoModal !== null} onClose={() => setInfoModal(null)} title={infoModal === 'privacy' ? t.privacyPolicy : t.termsConditions} panelStyle={{ background: 'linear-gradient(180deg, rgba(18,16,46,0.88), rgba(8,6,26,0.94))' }}>
        <div className="flex flex-col gap-4">
          <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
            {infoModal === 'privacy' ? t.privacyPolicyBody : t.termsConditionsBody}
          </p>
          <Button variant="outline" fullWidth onClick={() => setInfoModal(null)}>{t.close}</Button>
        </div>
      </Modal>

      {/* Reset progress modal */}
      <Modal open={showResetModal} onClose={() => setShowResetModal(false)} title={t.resetProgressQ} panelStyle={{ background: 'linear-gradient(180deg, rgba(18,16,46,0.88), rgba(8,6,26,0.94))' }}>
        <div className="flex flex-col gap-4">
          <p className="text-[var(--text-secondary)] text-sm">{t.resetWarning}</p>
          <div className="flex gap-3">
            <Button variant="outline" fullWidth onClick={() => setShowResetModal(false)}>{t.cancel}</Button>
            <Button variant="danger" fullWidth onClick={handleReset}>{t.reset}</Button>
          </div>
        </div>
      </Modal>

      {/* Credits modal */}
      <Modal open={showCreditsModal} onClose={() => setShowCreditsModal(false)} title={t.creditsTitle} panelStyle={{ background: 'linear-gradient(180deg, rgba(18,16,46,0.88), rgba(8,6,26,0.94))' }}>
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-black flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, var(--gold-start), var(--gold-end))' }}
            >
              <Coins size={28} strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-[var(--text-primary)] font-bold text-lg" style={{ fontFamily: 'Sora' }}>
                {t.appTitle}
              </p>
              <p className="text-[var(--text-muted)] text-xs">{t.version}</p>
            </div>
          </div>

          <div className="glass-card rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-[var(--highlight)]" />
              <p className="text-[var(--text-muted)] text-xs uppercase tracking-wider">{t.developmentTeam}</p>
            </div>
            <p className="text-[var(--text-primary)] font-semibold">Linkskool {t.developmentTeam}</p>
            <div className="flex items-center gap-2 text-[var(--text-secondary)] text-sm">
              <Mail size={14} className="text-[var(--highlight)] flex-shrink-0" />
              <span>development@linkskool.com</span>
            </div>
          </div>

          <p className="text-[var(--text-muted)] text-xs text-center flex items-center justify-center gap-1">
            {t.builtWith} <Heart size={11} className="text-red-400 fill-red-400" /> {t.forLearners}
          </p>

          <Button variant="outline" fullWidth onClick={() => setShowCreditsModal(false)}>
            {t.close}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
