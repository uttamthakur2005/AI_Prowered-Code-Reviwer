const express = require('express')
const cors = require('cors')
const { rateLimit } = require('express-rate-limit')
const aiRoutes = require('./routes/ai.routes')

const app = express()

const allowedOrigins = (process.env.CORS_ORIGIN || '*')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean)

app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : false)

app.use(cors({
    origin: (origin, callback) => {
        callback(null, !origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin))
    },
}))

app.use('/ai', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many code reviews. Please try again in 15 minutes.' },
}))

app.use(express.json({ limit: '100kb' }))

app.use('/ai', aiRoutes)

app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    if (error.status === 413) {
        return res.status(413).json({ message: 'Request body must be 100kb or smaller.' })
    }
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'Request body must be valid JSON.' })
    }
    return next(error)
})


module.exports = app
