const express = require('express');

const router = express.Router();

router.post('/', async (req, res) => {
    const contents = req.body.contents;
    if (!Array.isArray(contents) || contents.length === 0) {
        return res.status(400).json({ error: 'Message is required' });
    }

    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': process.env.GEMINI_API_KEY,
                },
                body: JSON.stringify({ contents }),
            }
        );
        const data = await response.json();

        if (!response.ok) {
            console.error('Gemini error:', data.error && data.error.message);
            return res.status(502).json({ error: 'The chatbot is not available right now' });
        }

        const parts = data.candidates?.[0]?.content?.parts || [];
        const reply = parts.filter((part) => part.text && !part.thought).map((part) => part.text).join('');
        if (!reply) {
            return res.status(502).json({ error: 'The chatbot could not answer this message' });
        }

        res.json({ reply });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
