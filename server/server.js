import http from 'node:http'
import fs from 'node:fs/promises' // Built-in Node module to read/write files on disk
import path from 'node:path' // Builds safe file paths across Windows/Mac/Linux
import { fileURLToPath } from 'node:url'
import { booksData } from '../client/booksData.js'
import { sendJSONResponse } from '../utils/sendJSONResponse.js'

const PORT = process.env.PORT || 8000

// Resolve where this server file lives so we can store a persistent JSON file next to it.
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const BOOKS_FILE = path.join(__dirname, 'books.json')

// Helper: loads books from books.json if it exists; otherwise seeds it from your existing booksData.
async function loadBooks() {
  try {
    const raw = await fs.readFile(BOOKS_FILE, 'utf8')
    return JSON.parse(raw)
  } catch (err) {
    if (err.code !== 'ENOENT') throw err // ENOENT just means "file doesn't exist yet"
    const initial = await booksData
    await fs.writeFile(BOOKS_FILE, JSON.stringify(initial, null, 2), 'utf8')
    return initial
  }
}

// Helper: saves the full books array back to disk so browser reloads keep new books.
async function saveBooks(books) {
  await fs.writeFile(BOOKS_FILE, JSON.stringify(books, null, 2), 'utf8')
}

// Helper: reads a POST request body in chunks because Node streams incoming data.
function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = ''
    req.on('data', (chunk) => {
      body += chunk.toString()
    })
    req.on('end', () => resolve(body))
    req.on('error', reject)
  })
}

// Helper: lets Vite (different port) talk to this Node server in the browser.
function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

const server = http.createServer(async (req, res) => {
  setCorsHeaders(res)

  // Browsers send a quick OPTIONS "preflight" check before cross-origin POST requests.
  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  // Note: localhost uses http:// (your earlier snippet had https://, which can trip up URL parsing).
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost:8000'}`)

  // GET /api -> return the saved library list
  if (urlObj.pathname === '/api' && req.method === 'GET') {
    try {
      const books = await loadBooks()
      sendJSONResponse(res, 200, books)
    } catch {
      sendJSONResponse(res, 500, { error: 'Failed to load books' })
    }
    return
  }

  // POST /api -> read JSON body from React, append the book, save to books.json, return 201 Created
  if (urlObj.pathname === '/api' && req.method === 'POST') {
    try {
      const rawBody = await readRequestBody(req) //store JSON data (unfiltered or touched) 
      const newBook = JSON.parse(rawBody) //break down our JSON data ('rawBody') and store into newBook

      if (!newBook || !newBook.title) {
        sendJSONResponse(res, 400, { error: 'Book title is required' })
        return
      }

      const books = await loadBooks()
      const bookWithId = {
        ...newBook,
        id: newBook.id ?? Date.now(),
      }

      const updatedBooks = [bookWithId, ...books]
      await saveBooks(updatedBooks)

      sendJSONResponse(res, 201, bookWithId)
    } catch {
      sendJSONResponse(res, 400, { error: 'Invalid JSON body' })
    }
    return
  }

// DELETE /api/:id -> remove one book from books.json
  if (req.method === 'DELETE' && urlObj.pathname.startsWith('/api/')) {
    try {
      const id = decodeURIComponent(urlObj.pathname.slice('/api/'.length))
      const books = await loadBooks()
      const nextBooks = books.filter((book) => String(book.id) !== id)

      if (nextBooks.length === books.length) {
        sendJSONResponse(res, 404, { error: 'Book not found' })
        return
      }

      await saveBooks(nextBooks)
      sendJSONResponse(res, 200, { deletedId: id })
    } catch {
      sendJSONResponse(res, 500, { error: 'Failed to delete book' })
    }
    return
  }

  sendJSONResponse(res, 404, {
    error: 'not found',
    message: 'The requested route does not exist',
  })
})

server.listen(PORT, () => console.log(`Connected on port: ${PORT}`))