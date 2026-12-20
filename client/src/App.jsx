import { useState , useEffect} from 'react'
import './App.css'
import BookCard from './bookcard.jsx'
import searchFor from './searchFor.jsx'

function App() {
  const [books, setBooks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dotCount, setDotCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('')
  
  useEffect(() => {
    if (!isLoading) return;

    const id = setInterval(() => {
      setDotCount((d) => (d + 1) % 4);
    }, 400);

    return () => clearInterval(id);
  }, [isLoading]) //experimental loading screen

  useEffect(() => {
    fetch('https://openlibrary.org/search.json?q=harry+potter&limit=10')
    .then( (res) => 
      new Promise ((resolve) => setTimeout(() => resolve(res), 3000))
    )
    .then((res) => {
      if (!res.ok) {
        throw new Error("Could not load books.")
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

  if(isLoading) return <p>Loading{'.'.repeat(dotCount)}</p>
  if(error) return <p>Error: {error}</p>


  const visableBooks = searchFor(books, searchQuery)
  return (
    <main>
      <h1>Book List</h1>
      {visableBooks.length === 0 ? (
        <p>No matches</p>
      ) : (
        <BookCard library={visableBooks} />
      )}
      <input
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      
      
      />
    </main>
    )
}

export default App

//[https://openlibrary.org/search.json](https://openlibrary.org/search.json)