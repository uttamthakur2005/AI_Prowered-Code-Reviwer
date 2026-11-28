const aiService = require('../services/ai.service')

module.exports.getReview = async (req, res) => {
    const code = req.body?.code

    if (typeof code !== 'string' || !code.trim()) {
        return res.status(400).json({
            message: 'A non-empty code string is required.'
        })
    }

    if (code.length > 30000) {
        return res.status(413).json({
            message: 'Code must be 30,000 characters or fewer.'
        })
    }

    try {
        const response = await aiService(code)
        return res.status(200).send(response)
    } catch (error) {
        console.error('AI review request failed:', error.status || error.message)

        const isUnavailable = [429, 500, 502, 503, 504].includes(error.status)
        return res.status(isUnavailable ? 503 : 502).json({
            message: 'AI review is temporarily unavailable. Please try again shortly.'
        })
    }
}