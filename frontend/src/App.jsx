import { lazy, Suspense, useState } from 'react'

const ReviewOutput = lazy(() => import('./ReviewOutput.jsx'))

const MAX_CODE_LENGTH = 30000
const STARTER_CODE = `function calculateTotal(items) {
  let total = 0;

  for (let i = 0; i <= items.length; i++) {
    total += items[i].price;
  }

  return total;
}`
const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
function App() {
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('JavaScript')
  const [review, setReview] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const resetReview = () => {
    setReview('')
    setError('')
    setCopied(false)
  }

  const handleReview = async (event) => {
    event.preventDefault()
    if (!code.trim()) {
      setError('Paste some code first.')
      return
    }
    if (code.length > MAX_CODE_LENGTH) {
      setError(`Code must be ${MAX_CODE_LENGTH.toLocaleString()} characters or fewer.`)
      return
    }

    setIsLoading(true)
    resetReview()

    try {
      const response = await fetch(`${API_BASE_URL}/ai/get-review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: `Language: ${language}\n\n${code}` }),
      })
      const responseText = await response.text()
      let payload = responseText

      try {
        payload = JSON.parse(responseText)
      } catch {
        // Successful reviews are returned as plain text.
      }

      if (!response.ok) {
        throw new Error(
          typeof payload === 'object' && payload?.message
            ? payload.message
            : `Review failed (${response.status}). Please try again.`,
        )
      }

      const reviewText = typeof payload === 'string' ? payload : payload?.review
      if (!reviewText) {
        throw new Error('The review was empty. Please try again.')
      }
      setReview(reviewText)
    } catch (requestError) {
      setError(
        requestError instanceof TypeError
          ? 'Could not reach the review server. Check your connection and try again.'
          : requestError.message || 'Something went wrong. Please try again.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  const copyReview = async () => {
    try {
      await navigator.clipboard.writeText(review)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setError('Could not copy the review. Please select and copy it manually.')
    }
  }

  const handleCodeChange = (event) => {
    setCode(event.target.value)
    resetReview()
  }

  const handleLanguageChange = (event) => {
    setLanguage(event.target.value)
    resetReview()
  }

  const clearEditor = () => {
    setCode('')
    resetReview()
  }

  const loadExample = () => {
    setCode(STARTER_CODE)
    resetReview()
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <a className="flex items-center gap-3 text-xl font-extrabold tracking-tight text-slate-900" href="/">
            <span className="grid size-10 place-items-center rounded-xl bg-emerald-700 text-lg font-black text-white">
              R
            </span>
            Reviewly
          </a>
          <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-800">
            AI code review
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-7">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
            Review your code
          </h1>
          <p className="mt-3 text-lg font-medium text-slate-600">
            Paste a snippet to find bugs and get practical improvements.
          </p>
        </div>

        {error && (
          <div
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-base font-semibold text-red-800"
            role="alert"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <form
            className="flex min-w-0 min-h-[620px] flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            onSubmit={handleReview}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <label className="text-xl font-extrabold text-slate-900" htmlFor="language">
                Your code
              </label>
              <div className="flex items-center gap-2">
                <select
                  id="language"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                  value={language}
                  onChange={handleLanguageChange}
                >
                  <option>JavaScript</option>
                  <option>TypeScript</option>
                  <option>Python</option>
                  <option>Java</option>
                  <option>Go</option>
                  <option>Rust</option>
                  <option>Other</option>
                </select>
                <button
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                  type="button"
                  onClick={loadExample}
                  disabled={isLoading}
                >
                  Example
                </button>
              </div>
            </div>

            <label className="sr-only" htmlFor="code-input">Code to review</label>
            <textarea
              id="code-input"
              className="min-h-[420px] w-full flex-1 resize-y rounded-xl border border-slate-700 bg-[#0d1117] p-5 font-mono text-sm leading-7 text-slate-100 caret-emerald-300 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 sm:text-base"
              value={code}
              onChange={handleCodeChange}
              placeholder={'// Paste your code here\n\nfunction greet(name) {\n  return `Hello, ${name}!`;\n}'}
              spellCheck="false"
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              maxLength={MAX_CODE_LENGTH + 1}
              disabled={isLoading}
            />

            <div className="mt-3 flex items-center justify-between text-sm font-semibold text-slate-500">
              <span>{code ? `${code.split('\n').length} lines` : 'Not stored by Reviewly'}</span>
              <span className={code.length > MAX_CODE_LENGTH ? 'text-red-700' : ''}>
                {code.length.toLocaleString()} / {MAX_CODE_LENGTH.toLocaleString()}
              </span>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <button
                className="rounded-lg px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                type="button"
                onClick={clearEditor}
                disabled={!code && !review}
              >
                Clear
              </button>
              <button
                className="inline-flex min-w-44 items-center justify-center gap-2 rounded-lg bg-emerald-800 px-5 py-3 text-base font-extrabold text-white transition hover:bg-emerald-900 focus:outline-none focus:ring-4 focus:ring-emerald-700/25 disabled:cursor-not-allowed disabled:opacity-50"
                type="submit"
                disabled={isLoading || !code.trim() || code.length > MAX_CODE_LENGTH}
              >
                {isLoading && (
                  <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                )}
                {isLoading ? 'Reviewing…' : 'Review code'}
              </button>
            </div>
          </form>

          <section
            className="flex min-w-0 min-h-[620px] flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            aria-live="polite"
          >
            <div className="mb-4 flex min-h-11 items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold text-slate-900">Review results</h2>
              {review && (
                <button
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
                  type="button"
                  onClick={copyReview}
                >
                  {copied ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>

            {isLoading ? (
              <div className="flex flex-1 items-center justify-center rounded-xl bg-slate-50 text-lg font-bold text-slate-600">
                <span className="mr-3 size-5 animate-spin rounded-full border-2 border-slate-300 border-t-emerald-700" />
                Reviewing your code…
              </div>
            ) : review ? (
              <Suspense
                fallback={
                  <div className="flex flex-1 items-center justify-center rounded-xl bg-slate-50 text-base font-bold text-slate-600">
                    Formatting review…
                  </div>
                }
              >
                <ReviewOutput review={review} />
              </Suspense>
            ) : (
              <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <div>
                  <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-emerald-100 text-2xl font-black text-emerald-800">
                    {'</>'}
                  </div>
                  <p className="text-lg font-extrabold text-slate-800">Your review will appear here</p>
                  <p className="mt-2 text-base font-medium text-slate-600">
                    Add code and select <span className="font-extrabold">Review code</span> to get started.
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>

        <p className="mt-5 text-sm font-medium text-slate-500">
          Code is sent to Google Gemini for analysis. Don’t include passwords, API keys, or other secrets.
        </p>
      </main>
    </div>
  )
}

export default App
