import { useState, useEffect } from 'react'
import './App.css'
import BookCard from './bookCard.jsx'
import SearchCounter, { searchFor } from './searchFor.jsx'

// Helper: wraps Open Library fetch so HTTP details stay out of App().
// Trims blank queries, encodes special characters, and separates 3 outcomes:
// 1) network failure (catch), 2) bad HTTP status (!res.ok), 3) 200 OK with 0 docs.
async function searchOpenLibrary(query) {
  const trimmed = query.trim()
  if (!trimmed) {
    return { results: [], statusMessage: null, isError: false }
  }

  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(trimmed)}&limit=10`

  try {
    const res = await fetch(url)

    if (!res.ok) {
      throw new Error(`Open Library returned status ${res.status}.`)
    }

    const data = await res.json()
    const docs = Array.isArray(data.docs) ? data.docs : []

    if (docs.length === 0) {
      return {
        results: [],
        statusMessage: `No books found for "${trimmed}".`,
        isError: false,
      }
    }

    return { results: docs, statusMessage: null, isError: false }
  } catch (err) {
    return {
      results: [],
      statusMessage:
        err instanceof Error ? err.message : 'Could not reach Open Library.',
      isError: true,
    }
  }
}

// Adapter: translates Open Library keys (author_name, first_publish_year, cover_i)
// into the shape BookCard already expects, with defaults for personal fields.
function mapOpenLibraryDoc(doc, index) {
  return {
    id: doc.key || `${doc.title || 'book'}-${index}`,
    title: doc.title || 'Untitled',
    author: Array.isArray(doc.author_name) ? doc.author_name.join(', ') : 'Unknown',
    genre: Array.isArray(doc.subject) && doc.subject.length > 0 ? doc.subject[0] : 'General',
    year: doc.first_publish_year ?? '--',
    pages: doc.number_of_pages_median ?? '--',
    currentPage: 0,
    rating: null,
    read: null,
    lastReadDate: null,
    finishedReadDate: null,
    tags: [],
    coverUrl: doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
      : '',
  }
}

function App() {
  // View toggle state ('library' vs 'search') so we can switch without a router.
  const [mode, setMode] = useState('library')

  // Personal library state (http://localhost:8000/api)
  const [books, setBooks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dotCount, setDotCount] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')

  // Separate Open Library search bucket so searching never overwrites `books`.
  const [apiQuery, setApiQuery] = useState('')
  const [apiResults, setApiResults] = useState([])
  const [apiLoading, setApiLoading] = useState(false)
  const [apiMessage, setApiMessage] = useState(null)
  const [apiError, setApiError] = useState(false)

  useEffect(() => {
    if (!isLoading) return

    const id = setInterval(() => {
      setDotCount((d) => (d + 1) % 4)
    }, 400)

    return () => clearInterval(id)
  }, [isLoading])

  useEffect(() => {
    fetch('http://localhost:8000/api')
      .then((res) =>
        new Promise((resolve) => setTimeout(() => resolve(res), 3000))
      )
      .then((res) => {
        if (!res.ok) {
          throw new Error('Could not load books.')
        }
        return res.json()
      })
      .then((data) => {
        setTimeout(() => {
          setBooks(data)
          setIsLoading(false)
        }, 0)
      })
      .catch((err) => {
        setError(err.message)
        setIsLoading(false)
      })
  }, [])

  // Handler: stops page reload, resets old messages, runs search, maps docs, saves state.
  const handleApiSearch = async (e) => {
    e.preventDefault()
    setApiLoading(true)
    setApiMessage(null)
    setApiError(false)

    const outcome = await searchOpenLibrary(apiQuery)
    const mapped = outcome.results.map(mapOpenLibraryDoc)

    setApiResults(mapped)
    setApiMessage(outcome.statusMessage)
    setApiError(outcome.isError)
    setApiLoading(false)
  }

  // Handler: sends the new book to Node (POST /api), surfaces save failures
  // instead of failing silently, and avoids duplicate entries in React state.
  const handleAddToLibrary = async (book) => {
    setApiError(false)
    setApiMessage(null)

    try {
      const res = await fetch('http://localhost:8000/api', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(book),
      })

      if (!res.ok) {
        throw new Error(`Could not save "${book.title}" (status ${res.status}).`)
      }

      const savedBook = await res.json()
      setBooks((prev) => {
        const exists = prev.some(
          (item) =>
            item.title === savedBook.title && item.author === savedBook.author
        )
        return exists ? prev : [savedBook, ...prev]
      })
      setApiMessage(`Saved "${savedBook.title}" to your library.`)
    } catch (err) {
      setApiError(true)
      setApiMessage(
        err instanceof Error
          ? err.message
          : 'Could not reach the server to save this book.'
      )
    }
  }

  //Delete books helper function
  const handleDeleteFromLibrary = async (bookId) => {
    const res = await fetch(`http://localhost:8000/api/${encodeURIComponent(bookId)}`, {
      method: 'DELETE',
  })

  if (!res.ok) {
    console.error('Could not delete book')
    return
  }

  setBooks((prevBooks) => prevBooks.filter((book) => book.id !== bookId))
}

  if (isLoading) return <p>Loading{'.'.repeat(dotCount)}</p>
  if (error) return <p>Error: {error}</p>

  // Spelling cleanup: standardized from `visableBooks` to `visibleBooks`.
  const visibleBooks = searchFor(books, searchQuery)

  return (
    <main>
      <h1>Book List</h1>

      {/* Disabling the active button gives a simple cue for which view is open. */}
      <nav aria-label="View switcher">
        <button
          type="button"
          onClick={() => setMode('library')}
          disabled={mode === 'library'}
        >
          My Library ({books.length})
        </button>
        <button
          type="button"
          onClick={() => setMode('search')}
          disabled={mode === 'search'}
        >
          Add Books (Open Library)
        </button>
      </nav>

      {/* Conditional branch: personal shelf vs. Open Library search + Add buttons. */}
      {mode === 'library' ? (
        <>
          <SearchCounter books={visibleBooks} total={books.length} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter your library..."
          />
          {visibleBooks.length === 0 ? (
            <p>No books match "{searchQuery}".</p>
          ) : (
            <BookCard library={visibleBooks} removeBook={handleDeleteFromLibrary} />
          )}
        </>
      ) : (
        <section>
          <form onSubmit={handleApiSearch}>
            <input
              value={apiQuery}
              onChange={(e) => setApiQuery(e.target.value)}
              placeholder="Search Open Library by title or author..."
            />
            <button type="submit" disabled={apiLoading}>
              {apiLoading ? 'Searching...' : 'Search'}
            </button>
          </form>

          {apiMessage && (
            <p role={apiError ? 'alert' : 'status'}>{apiMessage}</p>
          )}

          {apiResults.length > 0 && (
            <div>
              {apiResults.map((candidate) => {
                // Compare against the persisted `books` list so the button stays
                // locked even after switching tabs or reloading the page.
                const alreadyInLibrary = books.some(
                  (item) =>
                    item.title === candidate.title &&
                    item.author === candidate.author
                )

                return (
                  <div key={candidate.id}>
                    <button
                      type="button"
                      disabled={alreadyInLibrary}
                      onClick={() => handleAddToLibrary(candidate)}
                    >
                      {alreadyInLibrary ? 'In Library' : 'Add to Library'}
                    </button>
                    <BookCard library={[candidate]} />
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}
    </main>
  )
}

export default App