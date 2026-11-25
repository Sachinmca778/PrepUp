'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

export type Lang = 'en' | 'hi'

type LangContextValue = {
  lang: Lang
  setLang: (l: Lang) => void
  /** Pick Hinglish text when the Hinglish mode is ON and a translation exists */
  pick: (en: string | null, hi: string | null) => string | null
}

const LangContext = createContext<LangContextValue>({
  lang: 'en',
  setLang: () => {},
  pick: (en) => en,
})

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en')

  useEffect(() => {
    // localStorage must be read AFTER mount to avoid hydration mismatch —
    // synchronous setState here is intentional and safe (runs once).
    try {
      const saved = localStorage.getItem('prepup-lang')
      if (saved === 'hi' || saved === 'en')
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLangState(saved)
    } catch {
      /* ignore */
    }
  }, [])

  const setLang = (l: Lang) => {
    setLangState(l)
    try {
      localStorage.setItem('prepup-lang', l)
    } catch {
      /* ignore */
    }
  }

  const pick = (en: string | null, hi: string | null) => (lang === 'hi' && hi ? hi : en)

  return <LangContext.Provider value={{ lang, setLang, pick }}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)
