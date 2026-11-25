'use client'

import { PenTool } from 'lucide-react'

export default function DiagramBlock({ diagram }: { diagram: string }) {
  return (
    <div className="rounded-xl border border-teal-200 dark:border-teal-900 bg-gradient-to-br from-teal-50/70 to-cyan-50/50 dark:from-teal-950/30 dark:to-cyan-950/20 p-3 sm:p-4">
      <h4 className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-2.5 flex items-center gap-1.5">
        <PenTool className="h-3.5 w-3.5" />
        Visual Diagram
      </h4>
      <pre className="text-[11px] sm:text-xs leading-[1.35] font-mono text-teal-950 dark:text-teal-100 whitespace-pre overflow-x-auto">
        {diagram}
      </pre>
    </div>
  )
}
