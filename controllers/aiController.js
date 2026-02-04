// backend/controllers/aiController.js
const Groq = require("groq-sdk");
const { buildSystemPrompt } = require('../utils/prompts');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const handleChatMessage = async (req, res) => {
  try {
    const { message, conversationHistory = [], userContext = {} } = req.body;
    
    console.log("📩 Received message:", message);
    
    // Build conversation messages for Groq
    const messages = [
      {
        role: "system",
        content: buildSystemPrompt(userContext)
      }
    ];
    
    // Add conversation history
    conversationHistory.forEach(msg => {
      messages.push({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text
      });
    });
    
    // Add current message
    messages.push({
      role: "user",
      content: message
    });
    
    // Get AI response
    const chatCompletion = await groq.chat.completions.create({
      messages: messages,
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      max_tokens: 500
    });
    
    const aiResponse = chatCompletion.choices[0].message.content;
    
    console.log("🤖 AI Response:", aiResponse);
    
    // Parse message and quick replies
    let responseMessage = aiResponse;
    let quickReplies = null;
    
    // Check if response contains quick replies (format: message|||[{...}])
    if (aiResponse.includes('|||')) {
      const parts = aiResponse.split('|||');
      responseMessage = parts[0].trim();
      
      try {
        quickReplies = JSON.parse(parts[1].trim());
      } catch (e) {
        console.log("Could not parse quick replies, using default");
        quickReplies = null;
      }
    }
    
    // Send response
    res.json({
      success: true,
      message: responseMessage,
      quickReplies: quickReplies,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error("❌ Error in chat:", error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = { handleChatMessage };