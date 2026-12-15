import { useState , useEffect} from 'react'
import './App.css'

function App() {
  const [books, setBooks] = useState([])
  useEffect(() => {
    fetch('http://localhost:8000/api')
    .then(res => res.json())
    .then(data => setBooks(data))
  }, [])

  //Need another var to store our tags per book below here. Not sure if that makes...
  //things more organised? Not to mention we will...
  //be moving this and our <main> into another file to...
  // compartmentalize.
  const getReadStatus = (status) => {
    if (status === true) return "Finished Reading"
    if (status === false) return "Not Finished Reading"
    return "Not Read Yet"
  }

  return (
    <main>
      <h1>Book List</h1>

      {books.map(book => (//<==implicit return
        //insert page layout here?
        //For our 'Read' conditon we want to add a "Currently reading condition."
        <article key={book.id}>
          <h2>{book.title}</h2>
          <p>Author: {book.author}</p>
          <p>Genre: {book.genre}</p>
          <p>Year: {book.year}</p>
          <p>Pages: {book.pages}</p>
          <p>Current Page: {book.currentPage}</p>
          <p>Rating: {book.rating ?? "--"}</p>
          <p>Read: {getReadStatus(book.read)}</p> 
          <p>Last Read: {book.lastReadDate ?? "--"}</p>
          <p>Finished Date: {book.finishedReadDate ?? "--"}</p>

          {book.tags.length > 0 && (
            <div className= 'Tags'>
              {book.tags.map(tag => (
                <span key={tag} className="tag">
                  #{tag.toLowerCase()} {" "}
                </span>
              ))}
            </div>
          )}

          <img src={book.coverUrl} alt={`Cover image for ${book.title}`}/>
        </article>
      ))}

    </main>
    )
}

export default App