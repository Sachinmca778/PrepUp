'use client'

/**
 * Study-context helpers.
 *
 * The StudyTracker listens for `preppup-study-context` window events so it can
 * attribute active study time to a specific topic / part of the app. Any
 * component can announce a context change:
 *
 *   setStudyContext({ source: 'questions', topicId: 41 })
 *   setStudyContext({ topicId: 41 })   // keep current source
 *   setStudyContext({ topicId: null }) // topic cleared
 */
export type StudyContextDetail = {
  source?: string
  topicId?: number | null
}

const EVENT = 'preppup-study-context'

export function setStudyContext(detail: StudyContextDetail) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<StudyContextDetail>(EVENT, { detail }))
}
