'use client'

import { useState } from 'react'
import { Download, Upload, Trash2, Target, Loader2, Check } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'

export default function SettingsPanel({
  dailyGoal,
  onRefresh,
}: {
  dailyGoal: number
  onRefresh: () => void
}) {
  const [goal, setGoal] = useState(String(dailyGoal))
  const [savingGoal, setSavingGoal] = useState(false)
  const [importing, setImporting] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetting, setResetting] = useState(false)
  const { toast } = useToast()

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
            <label className="flex-1">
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
          </div>
          <p className="text-xs text-muted-foreground">
            Export saves all topics, questions, notes and progress. Import replaces current data — perfect for moving devices or sharing with friends.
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
                Delete ALL topics, questions, notes and progress? This cannot be undone.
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
