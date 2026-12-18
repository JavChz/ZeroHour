export default function ThemeToggle({ theme, setTheme }) {
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="text-sm text-[#666666] dark:text-[#888888] hover:text-black dark:hover:text-white hover:underline underline-offset-4 cursor-pointer focus:outline-none focus-visible:underline"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? 'light' : 'dark'}
    </button>
  )
}
