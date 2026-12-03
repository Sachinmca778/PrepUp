'use client'

import { useState } from 'react'
import {
  LayoutDashboard,
  FolderOpen,
  BookOpen,
  Zap,
  Layers,
  Gamepad2,
  BarChart3,
  StickyNote,
  Settings,
  MoreHorizontal,
  ListChecks,
  Database,
  CalendarDays,
  UserRound,
  Code2,
  Users,
} from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

export const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'planner', label: 'Planner', icon: CalendarDays },
  { key: 'topics', label: 'Topics', icon: FolderOpen },
  { key: 'questions', label: 'Questions', icon: BookOpen },
  { key: 'study', label: 'Smart Study', icon: Zap },
  { key: 'code', label: 'Code Lab', icon: Code2 },
  { key: 'mcq', label: 'MCQ Test', icon: ListChecks },
  { key: 'sql', label: 'SQL Lab', icon: Database },
  { key: 'friends', label: 'Friends', icon: Users },
  { key: 'cards', label: 'Cards', icon: Layers },
  { key: 'games', label: 'Games', icon: Gamepad2 },
  { key: 'insights', label: 'Insights', icon: BarChart3 },
  { key: 'notes', label: 'Notes', icon: StickyNote },
  { key: 'profile', label: 'Profile', icon: UserRound },
  { key: 'settings', label: 'Settings', icon: Settings },
] as const

const PRIMARY = ['dashboard', 'planner', 'code', 'friends'] as const

export default function BottomNav({
  active,
  onChange,
  allowedModules = null,
}: {
  active: string
  onChange: (tab: string) => void
  allowedModules?: string[] | null
}) {
  const [moreOpen, setMoreOpen] = useState(false)
  const visibleNav = allowedModules
    ? NAV_ITEMS.filter((n) => n.key === 'settings' || allowedModules.includes(n.key))
    : NAV_ITEMS
  const primaryItems = visibleNav.filter((n) => (PRIMARY as readonly string[]).includes(n.key))
  const moreItems = visibleNav.filter((n) => !(PRIMARY as readonly string[]).includes(n.key))
  const moreActive = moreItems.some((n) => n.key === active)

  const go = (key: string) => {
    setMoreOpen(false)
    onChange(key)
  }

  const colCount = primaryItems.length + (moreItems.length > 0 ? 1 : 0)

  return (
    <nav
      className="sm:hidden fixed bottom-0 inset-x-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85"
      aria-label="Main navigation"
    >
      <div className="grid" style={{ gridTemplateColumns: `repeat(${Math.max(1, colCount)}, minmax(0, 1fr))` }}>
        {primaryItems.map((n) => {
          const Icon = n.icon
          const isActive = active === n.key
          return (
            <button
              key={n.key}
              onClick={() => onChange(n.key)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 min-h-[3.25rem] transition-colors ${
                isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 2} />
              <span className="text-[10px] font-medium leading-none">{n.label}</span>
              <span
                className={`h-1 w-6 rounded-full transition-colors -mt-0.5 ${
                  isActive ? 'bg-emerald-500' : 'bg-transparent'
                }`}
              />
            </button>
          )
        })}

        <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
          <SheetTrigger asChild>
            <button
              className={`flex flex-col items-center justify-center gap-0.5 py-2 min-h-[3.25rem] transition-colors ${
                moreActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <MoreHorizontal className="h-5 w-5" strokeWidth={moreActive ? 2.4 : 2} />
              <span className="text-[10px] font-medium leading-none">More</span>
              <span
                className={`h-1 w-6 rounded-full transition-colors -mt-0.5 ${
                  moreActive ? 'bg-emerald-500' : 'bg-transparent'
                }`}
              />
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" className="rounded-t-2xl px-4 pb-8 pt-3">
            <SheetHeader className="px-0 pb-2">
              <SheetTitle className="text-left text-base">More</SheetTitle>
            </SheetHeader>
            <div className="grid grid-cols-2 gap-2">
              {moreItems.map((n) => {
                const Icon = n.icon
                const isActive = active === n.key
                return (
                  <button
                    key={n.key}
                    onClick={() => go(n.key)}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-emerald-500/60 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-border bg-card hover:bg-muted/60'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5 h-[18px] w-[18px]" />
                    {n.label}
                  </button>
                )
              })}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  )
}
