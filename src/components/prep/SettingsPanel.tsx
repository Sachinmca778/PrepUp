'use client'

import { useEffect, useState } from 'react'
import { Download, Upload, Trash2, Target, Loader2, Check, FileSpreadsheet, Volume2, CalendarClock, UserRound, LogOut, Filter, Sun, Moon, ShieldCheck, Users } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/hooks/use-toast'
import { NAV_ITEMS } from './BottomNav'

type AdminUserRow = {
  id: number
  name: string
  email: string
  isAdmin: boolean
  allowedModules: string[] | null
}

const ALL_MODULE_KEYS = NAV_ITEMS.map((n) => n.key)

export default function SettingsPanel({
  dailyGoal,
  onRefresh,
  user,
  onLogout,
  canManage = false,
  myTopicIds = null,
  visibleTopicsCount,
  totalTopicsCount,
  onOpenMyTopics,
}: {
  dailyGoal: number
  onRefresh: () => void
  user?: { name: string; email: string } | null
  onLogout?: () => void
  canManage?: boolean
  myTopicIds?: number[] | null
  visibleTopicsCount?: number
  totalTopicsCount?: number
  onOpenMyTopics?: () => void
}) {
  const [goal, setGoal] = useState(String(dailyGoal))
  const [savingGoal, setSavingGoal] = useState(false)
  const [examDate, setExamDate] = useState('')
  const [savingExam, setSavingExam] = useState(false)
  const [importing, setImporting] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [autoRead, setAutoRead] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark'
    }
    return 'light'
  })
  const [adminUsers, setAdminUsers] = useState<AdminUserRow[]>([])
  const [loadingAdminUsers, setLoadingAdminUsers] = useState(false)
  const [selectedAdminUserId, setSelectedAdminUserId] = useState<number | null>(null)
  const [draftModules, setDraftModules] = useState<string[] | null>(null)
  const [savingModules, setSavingModules] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    const syncTheme = () => {
      setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light')
    }
    window.addEventListener('preppup-theme-changed', syncTheme)
    return () => window.removeEventListener('preppup-theme-changed', syncTheme)
  }, [])

  const applyTheme = (next: 'light' | 'dark') => {
    setTheme(next)
    document.documentElement.classList.toggle('dark', next === 'dark')
    try {
      localStorage.setItem('prepup_theme', next)
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event('preppup-theme-changed'))
  }

  useEffect(() => {
    if (!canManage) return
    let active = true
    Promise.resolve().then(async () => {
      setLoadingAdminUsers(true)
      try {
        const res = await fetch('/api/admin/modules')
        if (!res.ok) return
        const data = (await res.json()) as { users?: AdminUserRow[] }
        if (!active || !data.users) return
        setAdminUsers(data.users)
        const firstNonAdmin = data.users.find((u) => !u.isAdmin) ?? data.users[0]
        if (firstNonAdmin) {
          setSelectedAdminUserId(firstNonAdmin.id)
          setDraftModules(firstNonAdmin.allowedModules)
        }
      } catch {
        /* ignore */
      } finally {
        if (active) setLoadingAdminUsers(false)
      }
    })
    return () => {
      active = false
    }
  }, [canManage])

  const selectAdminUser = (u: AdminUserRow) => {
    setSelectedAdminUserId(u.id)
    setDraftModules(u.allowedModules)
  }

  const toggleDraftModule = (key: string) => {
    if (key === 'settings') return
    const current = draftModules ?? [...ALL_MODULE_KEYS]
    const exists = current.includes(key)
    const next = exists ? current.filter((k) => k !== key) : [...current, key]
    if (!next.includes('settings')) next.push('settings')
    setDraftModules(next.length >= ALL_MODULE_KEYS.length ? null : next)
  }

  const saveUserModuleAccess = async () => {
    if (!selectedAdminUserId) return
    setSavingModules(true)
    try {
      const res = await fetch('/api/admin/modules', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId: selectedAdminUserId, allowedModules: draftModules }),
      })
      if (!res.ok) throw new Error()
      const data = (await res.json()) as { allowedModules: string[] | null }
      setAdminUsers((prev) =>
        prev.map((u) => (u.id === selectedAdminUserId ? { ...u, allowedModules: data.allowedModules } : u))
      )
      setDraftModules(data.allowedModules)
      toast({
        title: 'Module access updated',
        description: data.allowedModules === null ? 'User ko ab saare modules dikhenge.' : `${data.allowedModules.length} modules enabled.`,
      })
    } catch {
      toast({ title: 'Failed to update module access', variant: 'destructive' })
    } finally {
      setSavingModules(false)
    }
  }

  useEffect(() => {
    try {
      setAutoRead(localStorage.getItem('preppup-auto-read') === 'on')
    } catch {
      /* no storage */
    }
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => setExamDate(d.examDate ?? ''))
      .catch(() => {})
  }, [])

  const toggleAutoRead = (on: boolean) => {
    setAutoRead(on)
    try {
      localStorage.setItem('preppup-auto-read', on ? 'on' : 'off')
    } catch {
      /* no storage */
    }
    toast({ title: on ? 'Auto-read on — answers will be spoken on reveal' : 'Auto-read off' })
  }

  const saveGoal = async () => {
    const n = Number(goal)
    if (!n || n < 1) {
      toast({ title: 'Enter a valid number', variant: 'destructive' })
      return
    }
    setSavingGoal(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dailyGoal: n }),
      })
      if (!res.ok) throw new Error()
      toast({ title: 'Daily goal saved' })
      onRefresh()
    } catch {
      toast({ title: 'Failed to save', variant: 'destructive' })
    } finally {
      setSavingGoal(false)
    }
  }

  const exportData = async () => {
    try {
      const res = await fetch('/api/data')
      if (!res.ok) throw new Error()
      const data = await res.json()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `preppup-backup-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      toast({ title: 'Backup downloaded' })
    } catch {
      toast({ title: 'Export failed', variant: 'destructive' })
    }
  }

  const saveExamDate = async () => {
    setSavingExam(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examDate }),
      })
      if (!res.ok) throw new Error()
      toast({
        title: examDate ? 'Exam date saved — countdown is on your Dashboard' : 'Exam date cleared',
      })
      onRefresh()
    } catch {
      toast({ title: 'Failed to save', variant: 'destructive' })
    } finally {
      setSavingExam(false)
    }
  }

  const exportCsv = async () => {
    try {
      const res = await fetch('/api/export')
      if (!res.ok) throw new Error()
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `preppup-anki-${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      URL.revokeObjectURL(url)
      toast({ title: 'CSV downloaded — opens in Excel / Anki' })
    } catch {
      toast({ title: 'Export failed', variant: 'destructive' })
    }
  }

  const importData = async (file: File) => {
    setImporting(true)
    try {
      const text = await file.text()
      const json = JSON.parse(text)
      const res = await fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(json),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => null)
        throw new Error(d?.error || 'Invalid file')
      }
      const d = await res.json()
      toast({ title: `Imported ${d.topics} topics, ${d.questions} questions` })
      onRefresh()
    } catch (err) {
      toast({
        title: 'Import failed',
        description: (err as Error).message,
        variant: 'destructive',
      })
    } finally {
      setImporting(false)
    }
  }

  const resetAll = async () => {
    setResetting(true)
    try {
      const res = await fetch('/api/data', { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast({ title: 'All data cleared' })
      setConfirmReset(false)
      onRefresh()
    } catch {
      toast({ title: 'Reset failed', variant: 'destructive' })
    } finally {
      setResetting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Account */}
      {user && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <UserRound className="h-4 w-4 text-emerald-600" />
              Account
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 text-sm font-bold text-white">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{user.name}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
            </div>
            {onLogout && (
              <Button variant="outline" className="text-rose-600 border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950 shrink-0" onClick={onLogout}>
                <LogOut className="h-4 w-4 mr-2" /> Log out
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* My Study Track */}
      {onOpenMyTopics && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Filter className="h-4 w-4 text-emerald-600" />
              My Study Track &amp; Selected Topics
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-muted-foreground">
              {myTopicIds ? (
                <span>
                  Currently active:{' '}
                  <strong className="text-foreground">
                    {visibleTopicsCount ?? myTopicIds.length}
                    {totalTopicsCount ? ` / ${totalTopicsCount}` : ''} topics
                  </strong>
                  . Har login par sirf aapke selected topics hi dikhte hain.
                </span>
              ) : (
                <span>
                  Currently showing <strong>all topics</strong>. Apne role (Software / QA / DevOps) ke mutabik topics filter kar sakte hain.
                </span>
              )}
            </div>
            <Button onClick={onOpenMyTopics} size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-white shrink-0">
              <Filter className="h-3.5 w-3.5 mr-1.5" />
              {myTopicIds ? 'Add / Edit Topics' : 'Select My Topics'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Appearance (Dark / Light Mode) */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            {theme === 'dark' ? <Moon className="h-4 w-4 text-violet-400" /> : <Sun className="h-4 w-4 text-amber-500" />}
            Appearance (Theme)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Dark Mode</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Poori app ko dark ya light theme me switch karein.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={theme === 'light' ? 'default' : 'outline'}
                onClick={() => applyTheme('light')}
                className={theme === 'light' ? 'bg-amber-500 hover:bg-amber-600 text-white' : ''}
              >
                <Sun className="h-3.5 w-3.5 mr-1.5" /> Light
              </Button>
              <Button
                type="button"
                size="sm"
                variant={theme === 'dark' ? 'default' : 'outline'}
                onClick={() => applyTheme('dark')}
                className={theme === 'dark' ? 'bg-violet-600 hover:bg-violet-500 text-white' : ''}
              >
                <Moon className="h-3.5 w-3.5 mr-1.5" /> Dark
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Admin: User Module Visibility Control */}
      {canManage && (
        <Card className="border-violet-200 dark:border-violet-900/60">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              Admin: User Module Access
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Control karein ki kis user ko kaunse modules dikhne chahiye (e.g. kisi QA ya Backend user ke liye specific modules enable/disable karein).
            </p>
            {loadingAdminUsers ? (
              <p className="text-xs text-muted-foreground animate-pulse">Loading users…</p>
            ) : adminUsers.length === 0 ? (
              <p className="text-xs text-muted-foreground">No users found.</p>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {adminUsers.map((u) => {
                    const isSel = u.id === selectedAdminUserId
                    const countLabel = u.isAdmin
                      ? 'Admin (All)'
                      : u.allowedModules === null
                        ? 'All'
                        : `${u.allowedModules.length}/${ALL_MODULE_KEYS.length}`
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => selectAdminUser(u)}
                        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          isSel
                            ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300'
                            : 'bg-card hover:bg-muted text-foreground'
                        }`}
                      >
                        <Users className="h-3.5 w-3.5 opacity-70" />
                        <span>{u.name}</span>
                        <span className="text-[10px] rounded-full bg-muted px-1.5 py-0.5 text-muted-foreground">
                          {countLabel}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {selectedAdminUserId && (() => {
                  const selUser = adminUsers.find((u) => u.id === selectedAdminUserId)
                  if (!selUser) return null
                  if (selUser.isAdmin) {
                    return (
                      <p className="text-xs text-muted-foreground rounded-lg border bg-muted/30 p-3">
                        <strong>{selUser.name}</strong> ({selUser.email}) Admin hai — Admin ko hamesha saare modules visible rehte hain.
                      </p>
                    )
                  }
                  const activeSet = new Set(draftModules ?? ALL_MODULE_KEYS)
                  return (
                    <div className="rounded-xl border bg-muted/20 p-3.5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold">{selUser.name}</p>
                          <p className="text-[11px] text-muted-foreground">{selUser.email}</p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-7 text-[11px]"
                            onClick={() => setDraftModules(null)}
                          >
                            Allow All
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-7 text-[11px]"
                            onClick={() => setDraftModules(['dashboard', 'planner', 'topics', 'questions', 'study', 'cards', 'mcq', 'sql', 'notes', 'profile', 'settings'])}
                          >
                            QA / SQL Preset
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-7 text-[11px]"
                            onClick={() => setDraftModules(['dashboard', 'planner', 'topics', 'questions', 'study', 'code', 'sql', 'mcq', 'insights', 'notes', 'profile', 'settings'])}
                          >
                            Backend / DSA Preset
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                        {NAV_ITEMS.map((item) => {
                          const Icon = item.icon
                          const enabled = activeSet.has(item.key)
                          const locked = item.key === 'settings'
                          return (
                            <button
                              key={item.key}
                              type="button"
                              disabled={locked}
                              onClick={() => toggleDraftModule(item.key)}
                              className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors text-left ${
                                enabled
                                  ? 'border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                                  : 'border-border bg-background text-muted-foreground opacity-65 hover:opacity-100'
                              } ${locked ? 'cursor-not-allowed opacity-80' : ''}`}
                            >
                              <Icon className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate flex-1">{item.label}</span>
                              {enabled && <Check className="h-3 w-3 shrink-0" />}
                            </button>
                          )
                        })}
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <Button
                          type="button"
                          size="sm"
                          disabled={savingModules}
                          onClick={saveUserModuleAccess}
                          className="bg-violet-600 hover:bg-violet-500 text-white"
                        >
                          {savingModules ? (
                            <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                          ) : (
                            <Check className="h-3.5 w-3.5 mr-1.5" />
                          )}
                          Save Module Access
                        </Button>
                      </div>
                    </div>
                  )
                })()}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Study preferences */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Volume2 className="h-4 w-4 text-sky-600" />
            Study Preferences
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Auto-read answers</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                When you reveal a card in Smart Study, the answer is read aloud automatically.
              </p>
            </div>
            <Switch checked={autoRead} onCheckedChange={toggleAutoRead} aria-label="Toggle auto-read" />
          </div>
        </CardContent>
      </Card>

      {/* Daily goal */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Target className="h-4 w-4 text-emerald-600" />
            Daily Study Goal
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Label htmlFor="goal">Cards per day</Label>
              <Input
                id="goal"
                type="number"
                min={1}
                max={200}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
              />
            </div>
            <Button onClick={saveGoal} disabled={savingGoal}>
              {savingGoal ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Smart Study counts each rated card towards the goal.
          </p>
        </CardContent>
      </Card>

      {/* Exam countdown */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <CalendarClock className="h-4 w-4 text-rose-600" />
            Exam Date &amp; Pace Planner
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Label htmlFor="exam">Exam / interview date (optional)</Label>
              <Input
                id="exam"
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
              />
            </div>
            <Button onClick={saveExamDate} disabled={savingExam}>
              {savingExam ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Your Dashboard shows a countdown with the exact pace you need per day to cover every
            remaining card before the date.
          </p>
        </CardContent>
      </Card>

      {/* Backup */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Backup &amp; Restore</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="outline" onClick={exportData} className="flex-1">
              <Download className="h-4 w-4 mr-2" /> Export Backup (JSON)
            </Button>
            <Button variant="outline" onClick={exportCsv} className="flex-1">
              <FileSpreadsheet className="h-4 w-4 mr-2" /> Export Deck (CSV)
            </Button>
          </div>
          {canManage && (
          <label className="block">
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) importData(f)
                e.target.value = ''
              }}
            />
            <span className="flex w-full items-center justify-center rounded-md border border-input bg-background px-4 h-10 text-sm font-medium cursor-pointer hover:bg-muted transition-colors">
              {importing ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Upload className="h-4 w-4 mr-2" />
              )}
              Import Backup
            </span>
          </label>
          )}
          <p className="text-xs text-muted-foreground">
            JSON backup restores everything including progress. CSV opens in Excel or imports into
            Anki — great for printing a paper deck too.
          </p>
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card className="border-rose-200 dark:border-rose-900">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base text-rose-600">
            <Trash2 className="h-4 w-4" />
            Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent>
          {confirmReset ? (
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <p className="text-sm text-rose-600 flex-1">
                {canManage
                  ? 'Delete ALL topics, questions, notes and progress? This cannot be undone.'
                  : 'Clear YOUR progress, notes, highlights and scores on this account? This cannot be undone.'}
              </p>
              <div className="flex gap-2">
                <Button variant="destructive" onClick={resetAll} disabled={resetting}>
                  {resetting ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <Check className="h-4 w-4 mr-1.5" />}
                  Yes, delete everything
                </Button>
                <Button variant="outline" onClick={() => setConfirmReset(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="outline" className="text-rose-600 border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950" onClick={() => setConfirmReset(true)}>
              <Trash2 className="h-4 w-4 mr-2" /> Clear All Data
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
