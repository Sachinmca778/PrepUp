'use client'

import { useMemo, useState } from 'react'
import { Loader2, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { useToast } from '@/hooks/use-toast'
import { parseImportText, IMPORT_EXAMPLE } from './helpers'
import type { Topic } from './types'

export default function ImportDialog({
  topics,
  onImported,
  onClose,
}: {
  topics: Topic[]
  onImported: () => void
  onClose: () => void
}) {
  const [text, setText] = useState('')
  const [mode, setMode] = useState<string>(topics.length > 0 ? 'existing' : 'new')
  const [topicId, setTopicId] = useState('')
  const [newTopicName, setNewTopicName] = useState('')
  const [importing, setImporting] = useState(false)
  const { toast } = useToast()

  const preview = useMemo(() => parseImportText(text), [text])

  const doImport = async () => {
    if (preview.length === 0) {
      toast({ title: 'Nothing to import', description: 'Paste questions in the given format', variant: 'destructive' })
      return
    }
    if (mode === 'existing' && !topicId) {
      toast({ title: 'Select a topic', variant: 'destructive' })
      return
    }
    if (mode === 'new' && !newTopicName.trim()) {
      toast({ title: 'Enter a topic name', variant: 'destructive' })
      return
    }
    setImporting(true)
    try {
      const res = await fetch('/api/questions/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          topicId: mode === 'existing' ? topicId : null,
          newTopicName: mode === 'new' ? newTopicName : null,
        }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => null)
        throw new Error(d?.error || 'Import failed')
      }
      const d = await res.json()
      onImported()
      toast({ title: `Imported ${d.added} questions 🎉` })
    } catch (err) {
      toast({ title: 'Import failed', description: String((err as Error).message), variant: 'destructive' })
    } finally {
      setImporting(false)
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bulk Import Questions</DialogTitle>
          <DialogDescription>
            Paste multiple questions at once. Separate each question with a blank line.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Import into</Label>
            <div className="flex gap-2 mb-2">
              <Button
                type="button"
                size="sm"
                variant={mode === 'existing' ? 'default' : 'outline'}
                onClick={() => setMode('existing')}
                disabled={topics.length === 0}
              >
                Existing topic
              </Button>
              <Button
                type="button"
                size="sm"
                variant={mode === 'new' ? 'default' : 'outline'}
                onClick={() => setMode('new')}
              >
                New topic
              </Button>
            </div>
            {mode === 'existing' ? (
              <Select value={topicId} onValueChange={setTopicId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select topic" />
                </SelectTrigger>
                <SelectContent>
                  {topics.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                value={newTopicName}
                onChange={(e) => setNewTopicName(e.target.value)}
                placeholder="New topic name (e.g. React Interview)"
              />
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <Label htmlFor="import-text">Questions text</Label>
              <button
                onClick={() => setText(IMPORT_EXAMPLE)}
                className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                <FileText className="h-3 w-3" /> Load example
              </button>
            </div>
            <Textarea
              id="import-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={10}
              className="font-mono text-xs"
              placeholder={`Q: your question\nA: your answer\nE: simple explanation (optional)\nM: memory hook (optional)\nC: code (optional)\nD: EASY or MEDIUM or HARD (optional)\n\n(blank line = next question)`}
            />
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="secondary">Q: question</Badge>
              <Badge variant="secondary">A: answer</Badge>
              <Badge variant="secondary">E: explanation</Badge>
              <Badge variant="secondary">M: memory hook</Badge>
              <Badge variant="secondary">C: code</Badge>
              <Badge variant="secondary">D: difficulty</Badge>
            </div>
            {text.trim() && (
              <p className="mt-2 text-sm">
                <span
                  className={`font-bold ${preview.length > 0 ? 'text-emerald-600' : 'text-rose-600'}`}
                >
                  {preview.length}
                </span>{' '}
                question{preview.length === 1 ? '' : 's'} detected
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={doImport} disabled={importing || preview.length === 0}>
            {importing && <Loader2 className="h-4 w-4 animate-spin mr-1.5" />}
            Import {preview.length > 0 ? `${preview.length} Questions` : ''}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
