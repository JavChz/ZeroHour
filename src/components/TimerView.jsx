import { useState, useEffect, useRef } from 'react'
import { addDays } from 'date-fns'

const calculateTimeDiff = (targetDate, currentDate) => {
  let seconds = Math.floor((targetDate - currentDate) / 1000)
  const isPast = seconds < 0
  seconds = Math.abs(seconds)

  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  return {
    days,
    hours: hours % 24,
    minutes: minutes % 60,
    seconds: seconds % 60,
    isPast,
  }
}

const formatDisplayDate = (date) => {
  const isMidnight = date.getHours() === 0 && date.getMinutes() === 0
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...(isMidnight ? {} : { hour: '2-digit', minute: '2-digit' }),
  }).format(date)
}

export default function TimerView({ params, onEdit }) {
  const title = (params.get('title') || '').trim() || 'Countdown'
  const startStr = params.get('start') || ''
  const targetType = params.get('targetType') || 'days'
  const targetValue = params.get('targetValue') || '21'

  const [now, setNow] = useState(() => new Date())
  const [copied, setCopied] = useState(false)
  const [notice, setNotice] = useState('')

  const noticeTimerRef = useRef(null)
  const copiedTimerRef = useRef(null)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current)
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current)
    }
  }, [])

  const dateStart = new Date(startStr)
  const parsedDays = Number(targetValue)
  const dateFuture =
    targetType === 'days'
      ? Number.isFinite(parsedDays)
        ? addDays(dateStart, parsedDays)
        : new Date(NaN)
      : new Date(targetValue)

  const hasValidDates = !isNaN(dateStart.getTime()) && !isNaN(dateFuture.getTime())

  const showNotice = (msg) => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current)
    setNotice(msg)
    noticeTimerRef.current = setTimeout(() => {
      setNotice('')
      noticeTimerRef.current = null
    }, 3500)
  }

  const copyToClipboard = () => {
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
      showNotice('Copy the URL from your address bar')
      return
    }
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => {
        if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current)
        setCopied(true)
        showNotice('Link copied')
        copiedTimerRef.current = setTimeout(() => {
          setCopied(false)
          copiedTimerRef.current = null
        }, 2500)
      })
      .catch(() => {
        showNotice('Could not copy link')
      })
  }

  const handleBookmark = () => {
    const isMac =
      typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().includes('mac')
    showNotice(`Press ${isMac ? '⌘+D' : 'Ctrl+D'} to bookmark "${title}"`)
  }

  if (!hasValidDates) {
    return (
      <div className="w-full space-y-4">
        <h1 className="text-lg sm:text-2xl font-normal tracking-[-0.01em] text-[#555555] dark:text-[#999999]">
          {title} — invalid date
        </h1>
        <p className="text-sm text-[#666666] dark:text-[#888888]">
          The start or target date in this URL could not be parsed.
        </p>
        <button
          type="button"
          onClick={onEdit}
          className="text-sm text-black dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/25 hover:decoration-black dark:hover:decoration-white cursor-pointer"
        >
          Edit
        </button>
      </div>
    )
  }

  const isBeforeStart = now < dateStart
  const timeUntilGoal = calculateTimeDiff(dateFuture, now)
  const isCompleted = timeUntilGoal.isPast
  const elapsedOrStartsIn = isBeforeStart
    ? calculateTimeDiff(dateStart, now)
    : calculateTimeDiff(now, dateStart)

  const totalSecondsSpan = Math.floor((dateFuture - dateStart) / 1000)
  const totalSecondsElapsed = Math.floor((now - dateStart) / 1000)

  let percentage = 0
  if (totalSecondsSpan > 0) {
    percentage = (totalSecondsElapsed / totalSecondsSpan) * 100
  } else if (isCompleted) {
    percentage = 100
  }

  const clampedPercentageNum = isNaN(percentage) ? 0 : Math.min(Math.max(percentage, 0), 100)
  const clampedPercentageFormatted = clampedPercentageNum.toFixed(2)

  const originFormatted = formatDisplayDate(dateStart)
  const targetFormatted = formatDisplayDate(dateFuture)

  const units = [
    { label: 'days', value: String(timeUntilGoal.days).padStart(2, '0') },
    { label: 'hrs', value: String(timeUntilGoal.hours).padStart(2, '0') },
    { label: 'min', value: String(timeUntilGoal.minutes).padStart(2, '0') },
    { label: 'sec', value: String(timeUntilGoal.seconds).padStart(2, '0') },
  ]

  const titleSuffix = isCompleted ? ' — reached' : isBeforeStart ? ' — scheduled' : ''

  return (
    <div className="w-full">
      {/* Quiet title line */}
      <h1 className="text-lg sm:text-2xl font-normal tracking-[-0.01em] text-[#555555] dark:text-[#999999] mb-4 sm:mb-6 break-words">
        {title}
        {titleSuffix}
      </h1>

      {/* Giant time.is-style clock readout */}
      <div
        className="flex items-start font-bold tracking-[-0.04em] leading-none tabular-nums text-black dark:text-white text-[clamp(2.25rem,11vw,8.25rem)]"
        aria-live="off"
      >
        {units.map((unit, idx) => (
          <div key={unit.label} className="contents">
            {idx > 0 && (
              <span aria-hidden="true" className="opacity-25 px-[0.06em] select-none">
                :
              </span>
            )}
            <div className="inline-flex flex-col items-center">
              <span>{unit.value}</span>
              <span className="mt-2 sm:mt-3 text-xs sm:text-sm font-normal tracking-normal text-[#666666] dark:text-[#888888]">
                {unit.label}
              </span>
            </div>
          </div>
        ))}
      </div>

      {isCompleted && (
        <p className="mt-4 text-xs sm:text-sm text-[#666666] dark:text-[#888888]">
          elapsed since target
        </p>
      )}

      {/* Minimal 1px monochrome progress hairline */}
      <div className="mt-8 sm:mt-10 w-full h-px bg-[#E5E5E5] dark:bg-[#262626] overflow-hidden">
        <div
          className="h-full bg-black dark:bg-white transition-all duration-1000 ease-linear"
          style={{ width: `${clampedPercentageNum}%` }}
        />
      </div>

      {/* Single quiet metadata line */}
      <p className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#666666] dark:text-[#888888] tabular-nums">
        <span>{clampedPercentageFormatted}%</span>
        <span aria-hidden="true">·</span>
        <span>
          {originFormatted} → {targetFormatted}
        </span>
        <span aria-hidden="true">·</span>
        <span>
          {isBeforeStart ? 'starts in' : 'elapsed'} {elapsedOrStartsIn.days}d{' '}
          {elapsedOrStartsIn.hours}h {elapsedOrStartsIn.minutes}m
        </span>
      </p>

      {/* Plain text utility actions */}
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <button
          type="button"
          onClick={copyToClipboard}
          className="text-black dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/25 hover:decoration-black dark:hover:decoration-white cursor-pointer"
        >
          {copied ? 'Copied' : 'Copy link'}
        </button>

        <button
          type="button"
          onClick={handleBookmark}
          className="text-black dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/25 hover:decoration-black dark:hover:decoration-white cursor-pointer"
        >
          Bookmark
        </button>

        <button
          type="button"
          onClick={onEdit}
          className="text-black dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/25 hover:decoration-black dark:hover:decoration-white cursor-pointer"
        >
          Edit
        </button>

        {notice && (
          <span role="status" aria-live="polite" className="text-[#666666] dark:text-[#888888]">
            {notice}
          </span>
        )}
      </div>
    </div>
  )
}
