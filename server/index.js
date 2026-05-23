import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth.js'
import mpesaRoutes from './routes/mpesa.js'
import gavaRoutes from './routes/gava.js'
import campaignRoutes from './routes/campaigns.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use('/api/auth', authRoutes)
app.use('/api/mpesa', mpesaRoutes)
app.use('/api/gava', gavaRoutes)
app.use('/api/campaigns', campaignRoutes)

app.get('/health', (req, res) => {
  res.json({
    status: 'AmassFund backend is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  })
})

app.listen(PORT, () => {
  console.log(`AmassFund server running on port ${PORT}`)
})