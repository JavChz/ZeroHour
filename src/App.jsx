import { useState, useEffect } from 'react'
import Wizard from './components/Wizard'
import TimerView from './components/TimerView'
import ThemeToggle from './components/ThemeToggle'

function formatDocumentTitle(hasTimer, titleParam) {
  if (!hasTimer) return 'ZeroHour'
  const trimmed = (titleParam || '').trim()
  return trimmed ? `Countdown to ${trimmed}` : 'ZeroHour'
}

function App() {
  const [params, setParams] = useState(() => new URLSearchParams(window.location.search))
  const [draft, setDraft] = useState(null)

  const [storedTheme, setStoredTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme')
      return saved === 'dark' || saved === 'light' ? saved : null
    }
    return null
  })

  const [systemTheme, setSystemTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    return 'light'
  })

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (e) => {
      setSystemTheme(e.matches ? 'dark' : 'light')
    }
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  const theme = storedTheme ?? systemTheme

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [theme])

  const handleSelectTheme = (nextTheme) => {
    setStoredTheme(nextTheme)
    localStorage.setItem('theme', nextTheme)
  }

  useEffect(() => {
    const handlePopState = () => {
      setDraft(null)
      setParams(new URLSearchParams(window.location.search))
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const hasTimerParams =
    params.has('title') &&
    params.has('start') &&
    params.has('targetType') &&
    params.has('targetValue')

  useEffect(() => {
    document.title = formatDocumentTitle(hasTimerParams, params.get('title'))
  }, [hasTimerParams, params])

  const startTimer = (title, startDate, targetGoalType, targetGoalValue) => {
    const newParams = new URLSearchParams()
    newParams.set('title', title)
    newParams.set('start', startDate)
    newParams.set('targetType', targetGoalType)
    newParams.set('targetValue', String(targetGoalValue))

    const newUrl = `${window.location.pathname}?${newParams.toString()}`
    window.history.pushState({}, '', newUrl)
    setDraft(null)
    setParams(newParams)
    document.title = formatDocumentTitle(true, title)
  }

  const resetToNew = () => {
    setDraft(null)
    window.history.pushState({}, '', window.location.pathname)
    setParams(new URLSearchParams())
    document.title = 'ZeroHour'
  }

  const editTimer = () => {
    setDraft({
      title: params.get('title') || '',
      start: params.get('start') || '',
      targetType: params.get('targetType') || 'days',
      targetValue: params.get('targetValue') || '21',
    })
    window.history.pushState({}, '', window.location.pathname)
    setParams(new URLSearchParams())
    document.title = 'ZeroHour'
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-6 sm:px-10 min-h-screen flex flex-col font-sans">
      <header className="py-6 flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={resetToNew}
          className="font-medium text-black dark:text-white hover:underline underline-offset-4 cursor-pointer focus:outline-none focus-visible:underline"
        >
          ZeroHour
        </button>

        <div className="flex items-center gap-5">
          {hasTimerParams && (
            <button
              type="button"
              onClick={resetToNew}
              className="text-[#666666] dark:text-[#888888] hover:text-black dark:hover:text-white hover:underline underline-offset-4 cursor-pointer focus:outline-none focus-visible:underline"
            >
              new
            </button>
          )}
          <ThemeToggle theme={theme} setTheme={handleSelectTheme} />
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-center py-8 sm:py-12">
        {hasTimerParams ? (
          <TimerView params={params} onEdit={editTimer} />
        ) : (
          <Wizard
            key={draft ? `edit-${draft.start}-${draft.targetValue}` : 'new'}
            onStart={startTimer}
            initialValues={draft}
          />
        )}
      </main>
    </div>
  )
}

export default App
