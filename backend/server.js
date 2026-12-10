import 'dotenv/config'
import cors from 'cors'
import express from 'express'

const app = express()
const port = Number(process.env.PORT ?? 3000)
const frontendOrigin = process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173'

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid TCP port between 1 and 65535.')
}

app.use(cors({ origin: frontendOrigin }))
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (_request, response) => {
  response.status(200).json({
    status: 'ok',
    message: 'JobScribe backend is running.',
  })
})

app.use((_request, response) => {
  response.status(404).json({ error: 'Not found.' })
})

app.use((error, _request, response, next) => {
  if (response.headersSent) return next(error)

  const status = error.status === 400 ? 400 : 500
  if (status === 500) console.error('Unhandled API error:', error.message)

  response.status(status).json({
    error: status === 400 ? 'Invalid JSON request body.' : 'Internal server error.',
  })
})

app.listen(port, () => {
  console.log(`JobScribe backend listening on port ${port}.`)
})
