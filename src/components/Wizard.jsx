import { useState, useMemo } from 'react'
import { format, addDays } from 'date-fns'

function parseDateAndTime(str, fallbackDate, fallbackTime = null) {
  if (typeof str === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(str.trim())) {
    const [d, t] = str.trim().split('T')
    return { date: d, time: t }
  }
  if (str) {
    const parsed = new Date(str)
    if (!isNaN(parsed.getTime())) {
      return {
        date: format(parsed, 'yyyy-MM-dd'),
        time: format(parsed, 'HH:mm'),
      }
    }
  }
  return {
    date: format(fallbackDate, 'yyyy-MM-dd'),
    time: fallbackTime ?? format(fallbackDate, 'HH:mm'),
  }
}

export default function Wizard({ onStart, initialValues = null }) {
  const [title, setTitle] = useState(() => initialValues?.title || '')

  const [targetMode, setTargetMode] = useState(() =>
    initialValues?.targetType === 'days' ? 'days' : 'date',
  )

  const [showOptions, setShowOptions] = useState(() => Boolean(initialValues))
  const [hasCustomStart, setHasCustomStart] = useState(() => Boolean(initialValues))

  const [startD, setStartD] = useState(() => {
    const now = new Date()
    return parseDateAndTime(initialValues?.start, now).date
  })

  const [startT, setStartT] = useState(() => {
    const now = new Date()
    return parseDateAndTime(initialValues?.start, now).time
  })

  const [targetDaysStr, setTargetDaysStr] = useState(() => {
    if (initialValues?.targetType === 'days') {
      const parsed = parseInt(initialValues.targetValue, 10)
      return String(Math.max(1, isNaN(parsed) ? 21 : parsed))
    }
    return '21'
  })

  const [targetD, setTargetD] = useState(() => {
    const fallback = addDays(new Date(), 30)
    if (initialValues?.targetType === 'date') {
      return parseDateAndTime(initialValues.targetValue, fallback, '00:00').date
    }
    return format(fallback, 'yyyy-MM-dd')
  })

  const [targetT, setTargetT] = useState(() => {
    const fallback = addDays(new Date(), 30)
    if (initialValues?.targetType === 'date') {
      return parseDateAndTime(initialValues.targetValue, fallback, '00:00').time
    }
    return '00:00'
  })

  const parsedTargetDays = Math.max(1, parseInt(targetDaysStr, 10) || 1)

  const handleSetNow = () => {
    const now = new Date()
    setStartD(format(now, 'yyyy-MM-dd'))
    setStartT(format(now, 'HH:mm'))
    setHasCustomStart(false)
  }

  const openPicker = (e) => {
    try {
      if (typeof e.currentTarget.showPicker === 'function') {
        e.currentTarget.showPicker()
      }
    } catch {
      // Fallback for browsers where showPicker is restricted
    }
  }

  const calculatedEndFromDays = useMemo(() => {
    if (targetMode !== 'days') return null
    try {
      const origin = new Date(`${startD}T${startT}`)
      if (isNaN(origin.getTime())) return null
      return addDays(origin, parsedTargetDays)
    } catch {
      return null
    }
  }, [targetMode, startD, startT, parsedTargetDays])

  const handleSubmit = (e) => {
    e.preventDefault()
    const liveNow = new Date()
    const startDate = hasCustomStart
      ? `${startD}T${startT}`
      : format(liveNow, "yyyy-MM-dd'T'HH:mm")
    const targetDate = `${targetD}T${targetT}`
    onStart(
      title.trim() || 'Countdown',
      startDate,
      targetMode,
      targetMode === 'days' ? parsedTargetDays : targetDate,
    )
  }

  const formattedTargetDate = useMemo(() => {
    const parsed = new Date(`${targetD}T00:00`)
    if (isNaN(parsed.getTime())) return 'a date'
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(parsed)
  }, [targetD])

  const daysEndPreview = calculatedEndFromDays
    ? new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(calculatedEndFromDays)
    : 'Invalid date'

  const inlineInputClass =
    'inline-block align-baseline leading-[1.2] bg-transparent border-b border-black/30 dark:border-white/30 focus:border-black dark:focus:border-white outline-none pb-0.5 text-black dark:text-white'

  const optionInputClass =
    'bg-transparent border-b border-black/25 dark:border-white/25 focus:border-black dark:focus:border-white outline-none pb-0.5 text-sm text-black dark:text-white tabular-nums cursor-pointer'

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl">
      <div className="text-2xl sm:text-4xl font-normal leading-[1.55] tracking-[-0.02em] text-black dark:text-white">
        <div>
          Count down to{' '}
          <span className="inline-grid items-baseline max-w-full align-baseline border-b border-black/30 dark:border-white/30 focus-within:border-black dark:focus-within:border-white pb-0.5">
            <span
              aria-hidden="true"
              className="col-start-1 row-start-1 invisible whitespace-pre leading-[1.2] pr-0.5"
            >
              {title || 'something'}
            </span>
            <input
              id="goal-title"
              type="text"
              required
              autoFocus
              size={1}
              aria-label="Countdown title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="something"
              className="col-start-1 row-start-1 w-full min-w-0 leading-[1.2] bg-transparent outline-none text-black dark:text-white placeholder:text-black/30 dark:placeholder:text-white/30"
            />
          </span>
        </div>

        <div className="mt-1.5">
          {targetMode === 'date' ? (
            <>
              until{' '}
              <span className="relative inline-block align-baseline leading-[1.2] border-b border-black/30 dark:border-white/30 focus-within:border-black dark:focus-within:border-white pb-0.5 cursor-pointer">
                <span className="tabular-nums text-black dark:text-white">
                  {formattedTargetDate}
                </span>
                <input
                  id="target-date"
                  type="date"
                  required
                  aria-label="Target date"
                  value={targetD}
                  onChange={(e) => setTargetD(e.target.value)}
                  onClick={openPicker}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </span>
              .
            </>
          ) : (
            <>
              for{' '}
              <input
                type="number"
                required
                min="1"
                aria-label="Duration in days"
                value={targetDaysStr}
                onChange={(e) => setTargetDaysStr(e.target.value)}
                onBlur={() => setTargetDaysStr(String(parsedTargetDays))}
                style={{ width: `${Math.min(Math.max(targetDaysStr.length + 1, 3), 6)}ch` }}
                className={`${inlineInputClass} text-center tabular-nums`}
              />{' '}
              {parsedTargetDays === 1 ? 'day.' : 'days.'}
            </>
          )}
        </div>
      </div>

      {targetMode === 'days' && (
        <p className="mt-3 text-sm text-[#666666] dark:text-[#888888] tabular-nums">
          Ends {daysEndPreview}
        </p>
      )}

      {/* Action row */}
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <button
          type="submit"
          className="px-5 py-2 bg-black text-white dark:bg-white dark:text-black font-medium hover:opacity-80 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-offset-2 focus-visible:ring-black dark:focus-visible:ring-white"
        >
          Start
        </button>

        <button
          type="button"
          onClick={() => setTargetMode((m) => (m === 'date' ? 'days' : 'date'))}
          className="text-[#666666] dark:text-[#888888] hover:text-black dark:hover:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/25 cursor-pointer"
        >
          {targetMode === 'date' ? 'use days instead' : 'pick a date instead'}
        </button>

        <button
          type="button"
          onClick={() => setShowOptions((v) => !v)}
          className="text-[#666666] dark:text-[#888888] hover:text-black dark:hover:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/25 cursor-pointer"
        >
          {showOptions ? 'hide options' : 'custom start & time'}
        </button>
      </div>

      {/* Progressive disclosure options */}
      {showOptions && (
        <div className="mt-6 pt-5 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#666666] dark:text-[#888888]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
            <span>Start</span>
            <input
              id="start-date"
              type="date"
              required
              aria-label="Start date"
              value={startD}
              onChange={(e) => {
                setStartD(e.target.value)
                setHasCustomStart(true)
              }}
              onClick={openPicker}
              className={optionInputClass}
            />
            <input
              id="start-time"
              type="time"
              required
              aria-label="Start time"
              value={startT}
              onChange={(e) => {
                setStartT(e.target.value)
                setHasCustomStart(true)
              }}
              onClick={openPicker}
              className={optionInputClass}
            />
            <button
              type="button"
              onClick={handleSetNow}
              className="text-[#666666] dark:text-[#888888] hover:text-black dark:hover:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/25 cursor-pointer"
            >
              now
            </button>
          </div>

          {targetMode === 'date' && (
            <div className="flex items-center gap-x-2.5">
              <span>Target time</span>
              <input
                id="target-time"
                type="time"
                required
                aria-label="Target time"
                value={targetT}
                onChange={(e) => setTargetT(e.target.value)}
                onClick={openPicker}
                className={optionInputClass}
              />
            </div>
          )}
        </div>
      )}
    </form>
  )
}
