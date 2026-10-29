const API_KEY = process.env.FELO_API_KEY;
const BASE_URL = 'https://openapi.felo.ai';

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { query, conversation_id } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    // Make request to Felo Chat API v2
    const response = await fetch(`${BASE_URL}/v2/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        query: query,
        conversation_id: conversation_id || null,
        search: true, // Enable web search
        response_mode: 'streaming'
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Felo API error:', errorData);
      return res.status(response.status).json({ 
        error: 'Failed to process chat request',
        details: errorData
      });
    }

    const data = await response.json();
    
    return res.status(200).json({
      success: true,
      answer: data.answer,
      conversation_id: data.conversation_id,
      citations: data.citations || [],
      query: data.query
    });

  } catch (error) {
    console.error('Chat API error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error.message
    });
  }
}
