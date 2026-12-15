import http from 'node:http'
import { booksData } from '../client/booksData.js'
import { sendJSONResponse } from '../utils/sendJSONResponse.js'

const PORT = process.env.PORT || 8000

const server = http.createServer(async (req, res) => {
  const books = await booksData
  const urlObj = new URL(req.url, `https://${req.headers.host}`)

  if (urlObj.pathname === '/api' && req.method === 'GET') {  
    sendJSONResponse(res, 200, books)
  } else {
      sendJSONResponse(res, 404, ({
        error: "not fount",
        message: "The requested route does not exist"
    }))
  }

})

server.listen(PORT, () => console.log(`Connected on port: ${PORT}`))