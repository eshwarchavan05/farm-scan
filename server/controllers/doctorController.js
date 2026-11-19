const Groq = require('groq-sdk');

const LANG_NAMES = { en: 'English', hi: 'Hindi', kn: 'Kannada' };

const askDoctor = async (req, res) => {
  try {
    const question = typeof req.body.question === 'string' ? req.body.question.trim() : '';
    const lang = LANG_NAMES[req.body.lang] ? req.body.lang : 'en';
    if (!question) return res.status(400).json({ error: 'Question is required' });
    // keeps prompts (and the Groq bill) reasonable
    if (question.length > 1000) return res.status(400).json({ error: 'Please keep the question under 1000 characters.' });
    if (!process.env.GROQ_API_KEY) return res.status(503).json({ error: 'Crop Doctor is not configured (GROQ_API_KEY missing).' });

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: `You are FarmScan's AI Crop Doctor — a friendly expert agricultural advisor for Indian farmers.
RULES:
- Answer ONLY in ${LANG_NAMES[lang]} language
- Keep answers simple and practical for farmers
- Avoid technical jargon
- Be specific with quantities, timings, product names
- Mention organic alternatives alongside chemical solutions
- Keep response under 200 words
- If question is not about farming, politely redirect`
        },
        {
          role: 'user',
          content: question
        }
      ],
      temperature: 0.7,
      max_tokens: 400
    });

    const answer = completion.choices[0]?.message?.content || 'Sorry, could not get an answer.';
    res.json({ answer });

  } catch (err) {
    console.error('Groq error:', err.message);
    if (err.message?.includes('API key') || err.status === 401) {
      return res.status(401).json({ error: 'Invalid Groq API key. Please check your .env file.' });
    }
    res.status(500).json({ error: 'Could not get answer. Please try again.' });
  }
};

module.exports = { askDoctor };
