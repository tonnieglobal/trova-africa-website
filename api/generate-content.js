const API_KEY = process.env.FELO_API_KEY;
const BASE_URL = 'https://openapi.felo.ai/api/v1';

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { prompt, model = 'gpt-4o-mini', maxTokens = 500 } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // Make request to Felo LLM API (OpenAI-compatible)
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: 'system',
            content: 'You are a helpful marketing assistant for Trova Africa, an advertising and marketing agency. Generate professional, engaging content for marketing materials.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: maxTokens,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Felo API error:', errorData);
      return res.status(response.status).json({ 
        error: 'Failed to generate content',
        details: errorData
      });
    }

    const data = await response.json();
    
    // Extract the generated content
    const generatedContent = data.choices?.[0]?.message?.content || '';

    return res.status(200).json({
      success: true,
      content: generatedContent,
      model: data.model,
      usage: data.usage
    });

  } catch (error) {
    console.error('Content generation error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error.message
    });
  }
}
