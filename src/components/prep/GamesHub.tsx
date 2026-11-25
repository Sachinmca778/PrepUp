'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Gamepad2, Timer, Puzzle, Link2, Zap, Trophy, ArrowLeft } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import MockTest from './MockTest'
import ClozeGame from './ClozeGame'
import MatchGame from './MatchGame'
import SpeedGame from './SpeedGame'
import type { Topic } from './types'

type GameKey = 'mock' | 'cloze' | 'match' | 'speed'

const GAMES: {
  key: GameKey
  icon: typeof Timer
  name: string
  desc: string
  tag: string
  cls: string
}[] = [
  {
    key: 'mock',
    icon: Timer,
    name: 'Mock Test',
    desc: 'Timed exam — reveal answers, grade yourself honestly, track scores.',
    tag: 'Exam sim',
    cls: 'from-emerald-500 to-teal-600',
  },
  {
    key: 'cloze',
    icon: Puzzle,
    name: 'Fill the Blanks',
    desc: 'Key words are hidden from answers — recall and type the missing terms.',
    tag: 'Active recall',
    cls: 'from-violet-500 to-fuchsia-600',
  },
  {
    key: 'match',
    icon: Link2,
    name: 'Match Pairs',
    desc: 'Connect questions to their answers — first-try matches earn full XP.',
    tag: 'Speed + memory',
    cls: 'from-cyan-500 to-teal-600',
  },
  {
    key: 'speed',
    icon: Zap,
    name: 'Speed Round',
    desc: '60-second rapid fire — how many cards can you recall under pressure?',
    tag: 'Fast pace',
    cls: 'from-amber-500 to-rose-600',
  },
]

export default function GamesHub({
  topics,
  onRefresh,
}: {
  topics: Topic[]
  onRefresh: () => void
}) {
  const [selected, setSelected] = useState<GameKey | null>(null)

  const back = () => setSelected(null)

  return (
    <div className="space-y-5">
      {selected === null ? (
        <>
          <div className="flex items-center gap-3">
            <div className="inline-flex p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white">
              <Gamepad2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg">Practice Games</h2>
              <p className="text-sm text-muted-foreground">
                Four ways to test yourself — every game feeds XP, streaks and weak-spot tracking.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {GAMES.map((g, i) => (
              <motion.button
                key={g.key}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                onClick={() => setSelected(g.key)}
                className="text-left group"
              >
                <Card className="h-full border-border/80 group-hover:border-emerald-400 dark:group-hover:border-emerald-700 group-hover:shadow-md transition-all">
                  <CardContent className="p-5 flex gap-4">
                    <div
                      className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${g.cls} text-white shrink-0 h-fit`}
                    >
                      <g.icon className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold">{g.name}</h3>
                        <span className="rounded-full bg-muted text-[10px] font-semibold px-2 py-0.5 text-muted-foreground uppercase tracking-wide">
                          {g.tag}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{g.desc}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.button>
            ))}
          </div>

          <p className="text-xs text-center text-muted-foreground flex items-center justify-center gap-1.5">
            <Trophy className="h-3.5 w-3.5 text-amber-500" />
            Games you play also update your weak areas and daily goal
          </p>
        </>
      ) : (
        <>
          <button
            onClick={back}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> All games
          </button>
          {selected === 'mock' && <MockTest topics={topics} onAttemptSaved={onRefresh} />}
          {selected === 'cloze' && (
            <ClozeGame topics={topics} onGameSaved={onRefresh} onExit={back} />
          )}
          {selected === 'match' && (
            <MatchGame topics={topics} onGameSaved={onRefresh} onExit={back} />
          )}
          {selected === 'speed' && (
            <SpeedGame topics={topics} onGameSaved={onRefresh} onExit={back} />
          )}
        </>
      )}
    </div>
  )
}
