import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { UserCircle2, Rocket } from 'lucide-react'
import { Button } from '../components/Button'
import { Select } from '../components/Select'
import { Logo } from '../components/Logo'
import { useProfileStore } from '../game/profileStore'

const COUNTRIES = [
  'Nigeria', 'Ghana', 'Kenya', 'South Africa', 'Tanzania', 'Uganda', 'Ethiopia',
  'United States', 'United Kingdom', 'Canada', 'Australia', 'India', 'Brazil',
  'France', 'Germany', 'Spain', 'Mexico', 'Argentina', 'Philippines', 'Indonesia',
  'Other',
]

export function ProfileSetupScreen() {
  const navigate = useNavigate()
  const setProfile = useProfileStore((s) => s.setProfile)
  const [name, setName] = useState('')
  const [country, setCountry] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = () => {
    if (!name.trim()) { setError('Please enter your name.'); return }
    if (!country) { setError('Please select your country.'); return }
    setProfile(name.trim(), country)
    navigate('/home', { replace: true })
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[var(--bg-primary)] relative z-0 overflow-hidden">
      {/* Restrained ambient glow — a quiet welcome, not a stage */}
      <div className="absolute -z-10 -top-32 left-1/2 -translate-x-1/2 w-[24rem] h-[24rem] rounded-full bg-[var(--gold-start)]/6 blur-3xl pointer-events-none" />

      <motion.div
        className="flex justify-center mb-5"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Logo size={40} />
      </motion.div>

      <motion.div
        className="stage-card rounded-3xl p-8 w-full max-w-sm"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-black"
              style={{ background: 'linear-gradient(135deg, var(--gold-start), var(--gold-end))' }}
            >
              <UserCircle2 size={36} strokeWidth={1.5} />
            </div>
          </div>
          <h1 className="text-3xl font-extrabold text-gold" style={{ fontFamily: 'Sora', textShadow: '0 0 24px var(--glow)' }}>
            Welcome!
          </h1>
          <p className="text-[var(--text-secondary)] text-sm mt-1">
            Set up your profile to track your scores
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1.5 block">
              Your Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); setError('') }}
              placeholder="Enter your name"
              maxLength={24}
              className="input-focus-glow w-full px-4 py-3 rounded-xl glass-card border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder-[var(--text-muted)] bg-transparent focus:outline-none focus:border-[var(--highlight)] transition-all"
            />
          </div>

          <div>
            <label className="text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1.5 block">
              Country
            </label>
            <Select
              value={country}
              onChange={(v) => { setCountry(v); setError('') }}
              options={COUNTRIES}
              placeholder="Select your country"
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}

          <Button variant="gold" size="lg" fullWidth onClick={handleSubmit} className="mt-2">
            <Rocket size={18} />
            Let's Play!
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
