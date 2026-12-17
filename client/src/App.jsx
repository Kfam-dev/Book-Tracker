import { useState , useEffect} from 'react'
import './App.css'
import BookCard from './bookcard.jsx'

function App() {
  const [books, setBooks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dotCount, setDotCount] = useState(0);

  useEffect(() => {
    if (!isLoading) return;

    const id = setInterval(() => {
      setDotCount((d) => (d + 1) % 4);
    }, 400);

    return () => clearInterval(id);
  }, [isLoading]) //experimental loading screen

  useEffect(() => {
    fetch('http://localhost:8000/api')
    .then( (res) => { 
      if (!res.ok) {
        throw new Error("Could not load books.")
      } return res.json() 
    })
    .then((data) => {
      setTimeout(() => {
      setBooks(data)
      setIsLoading(false)
      }, 4000)
    })
    .catch((err) => {
      setError(err.message)
      setIsLoading(false)
    })
  }, [])

  if(isLoading) return <p>Loading{'.'.repeat(dotCount)}</p>
  if(error) return <p>Error: {error}</p>


  return (
    <main>
      <h1>Book List</h1>
      <BookCard library={books} />
    </main>
    )
}

export default App