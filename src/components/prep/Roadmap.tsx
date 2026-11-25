'use client'

import { motion } from 'framer-motion'
import {
  Sprout,
  Rocket,
  Globe,
  Database,
  ShieldAlert,
  Lock,
  Network,
  Gauge,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { Topic } from './types'

const iconMap: Record<string, React.ElementType> = {
  sprout: Sprout,
  rocket: Rocket,
  globe: Globe,
  database: Database,
  'shield-alert': ShieldAlert,
  lock: Lock,
  network: Network,
  gauge: Gauge,
}

const stepAdvice: Record<string, { time: string; advice: string }> = {
  'spring-core': {
    time: '2-3 din',
    advice: 'IoC, DI aur Beans ke concept clear karo. Ye foundation hai — bina iske Spring Boot samajh nahi aayega.',
  },
  'spring-boot-fundamentals': {
    time: '3-4 din',
    advice: 'Auto-configuration ka magic samjho, annotations ratta mat maaro — "kya hota hai" poochho. Starter dependencies khud explore karo.',
  },
  'rest-api': {
    time: '3-4 din',
    advice: 'Ek chhota CRUD project banao (jaise Book Library). POST/GET/PUT/DELETE sab practically try karo. Postman use karo.',
  },
  'spring-data-jpa': {
    time: '4-5 din',
    advice: 'Entity relationships aur @Transactional deep samjho. N+1 problem aur lazy loading trap — interview ka favourite hai!',
  },
  'exception-validation': {
    time: '1-2 din',
    advice: 'Global exception handler apne project mein khad laga ke dekho. Validation annotations practically use karo.',
  },
  'spring-security': {
    time: '4-5 din',
    advice: 'Pehle basic auth samjho, phir JWT implement karo. Password encoding (BCrypt) ka concept clear rakho.',
  },
  microservices: {
    time: '1-2 hafte',
    advice: '2 chhoti services banao aur Eureka + Gateway se connect karo. Saga pattern aur Circuit Breaker conceptually samjho.',
  },
  'testing-performance': {
    time: '2-3 din',
    advice: 'Service layer ke unit tests likho, Actuator ka health check chalao. Caching ka chhota demo banao.',
  },
}

export default function Roadmap({
  topics,
  onGoToQuestions,
}: {
  topics: Topic[]
  onGoToQuestions: (topicSlug: string) => void
}) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-emerald-50 dark:bg-emerald-950/30 p-4 sm:p-5 border-emerald-200 dark:border-emerald-900">
        <h2 className="font-bold text-emerald-800 dark:text-emerald-300 mb-1">
          📅 4-6 Hafte ka Spring Boot Interview Roadmap
        </h2>
        <p className="text-sm text-emerald-700 dark:text-emerald-400/90">
          Is order mein chalo. Har step complete karke questions solve karo — "Learned" mark karna
          mat bhoolna. Total ~5-6 hafte mein full ready!
        </p>
      </div>

      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-6 sm:left-8 top-0 bottom-0 w-px bg-border" aria-hidden />

        <div className="space-y-5">
          {topics.map((t, i) => {
            const Icon = iconMap[t.icon] ?? Sprout
            const complete = t.totalQuestions > 0 && t.learned === t.totalQuestions
            const advice = stepAdvice[t.slug]
            return (
              <motion.div
                key={t.slug}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="relative pl-14 sm:pl-20"
              >
                {/* Timeline node */}
                <div
                  className={`absolute left-0 sm:left-2 top-0 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 ${
                    complete
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-card border-emerald-300 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>

                <div
                  className={`rounded-xl border p-4 sm:p-5 transition-colors ${
                    complete ? 'border-emerald-500/60 bg-emerald-50/50 dark:bg-emerald-950/20' : 'bg-card'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <Badge variant="outline" className="font-mono">
                      Step {t.roadmapStep}
                    </Badge>
                    <h3 className="font-bold text-sm sm:text-base">{t.name}</h3>
                    {complete && (
                      <Badge className="bg-emerald-600 text-white gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Complete
                      </Badge>
                    )}
                  </div>

                  <p className="text-sm text-muted-foreground mb-3">{t.description}</p>

                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <Badge variant="secondary" className="text-xs">
                      ⏱ {advice?.time}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      📝 {t.totalQuestions} questions
                    </Badge>
                    <Badge
                      variant="secondary"
                      className={`text-xs ${
                        t.learned === t.totalQuestions && t.totalQuestions > 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : ''
                      }`}
                    >
                      ✓ {t.learned} learned
                    </Badge>
                  </div>

                  <p className="text-xs sm:text-sm text-foreground/80 bg-muted/60 rounded-lg p-3 mb-3 leading-relaxed">
                    💡 <span className="font-medium">Pro tip:</span> {advice?.advice}
                  </p>

                  <button
                    onClick={() => onGoToQuestions(t.slug)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:gap-2.5 transition-all"
                  >
                    Questions practice karo <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Final tip */}
      <div className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white p-5">
        <h3 className="font-bold mb-1">🎓 Interview se pehle (Last Week Plan)</h3>
        <p className="text-sm text-white/90 leading-relaxed">
          Last week mein naya kuch mat padho! Flashcards mode se sab revise karo, "Revise" mark kiye
          questions dobara padho, aur roz 1 mock interview do. Confidence + calm mind = selection
          pakka. All the best! 💪
        </p>
      </div>
    </div>
  )
}
