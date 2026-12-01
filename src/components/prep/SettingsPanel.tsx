'use client'

import { useEffect, useState } from 'react'
import { Download, Upload, Trash2, Target, Loader2, Check, FileSpreadsheet, Volume2, CalendarClock, UserRound, LogOut, Filter } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/hooks/use-toast'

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
  const { toast } = useToast()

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
