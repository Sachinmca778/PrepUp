/**
 * All PrepUp users are in India (IST = UTC+5:30). Daily buckets (streaks,
 * "today", heatmaps, challenges) must line up with the user's calendar day,
 * not the server's UTC clock — otherwise activity done at 11 PM IST lands
 * on "tomorrow" and days look empty. Every server route that buckets by
 * date uses these helpers.
 */

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000

/** Current date in IST as YYYY-MM-DD */
export function istDateString(d: Date = new Date()): string {
  return new Date(d.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10)
}

/** IST date for (now + dayDelta days) as YYYY-MM-DD */
export function istDateStringOffset(dayDelta: number, d: Date = new Date()): string {
  const t = new Date(d.getTime() + dayDelta * 24 * 60 * 60 * 1000 + IST_OFFSET_MS)
  return t.toISOString().slice(0, 10)
}

/** IST YYYY-MM for a date (planner month keys) */
export function istMonthString(d: Date = new Date()): string {
  return new Date(d.getTime() + IST_OFFSET_MS).toISOString().slice(0, 7)
}
