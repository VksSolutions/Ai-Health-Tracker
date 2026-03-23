/* eslint-disable no-undef */
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';
import multer from 'multer';
import rateLimit from 'express-rate-limit';

dotenv.config({ path: '.env.local' });

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Set up rate limiter: maximum 15 analysis requests per 15 minutes per IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 15, 
  message: { error: "Too many analysis requests from this IP, please try again after 15 minutes." },
  standardHeaders: true, 
  legacyHeaders: false, 
});

// Minimal health check to verify server is alive
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Apply the rate limiting middleware to API calls
app.use('/api/', apiLimiter);

const upload = multer({ storage: multer.memoryStorage() });

const apiKey = process.env.VITE_GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

const SYSTEM_INSTRUCTION = `
You are NeuroDiagnostix AI, an advanced medical analysis engine. 
Analyze the provided symptoms or medical image and respond ONLY in the following valid JSON format without any additional conversational text or markdown around it:
{
  "findings": ["Finding 1", "Finding 2"],
  "confidence": "XX%",
  "medicines": [
    {
      "name": "Medicine Name",
      "purpose": "Why it is recommended",
      "imageUrl": "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&h=200&fit=crop",
      "url": "https://www.1mg.com/search/all?name=Medicine"
    }
  ],
  "recommendation": "Your medical disclaimer and recommendation here."
}
IMPORTANT: Ensure your findings list possible conditions or visual assessments. 
If no medicines are applicable, return an empty array for medicines. For the imageUrl, provide a relevant placeholder image URL or the provided Unsplash one if you don't have a specific image. Make sure the redirect URL is a valid search URL for 1mg or another pharmacy.
CRITICAL: You MUST respond in the EXACT SAME language that the user used to describe their symptoms. For example, if the input is in Hindi, your entire JSON response values (findings, recommendation, medicine purpose) must be in Hindi.
Always include a clear medical disclaimer that this tool is not for definitive diagnosis.
`;

// Helper to clean and parse JSON from AI response
const parseAIJSON = (text) => {
  try {
    const jsonStr = text.replace(/```json/gi, '').replace(/```/gi, '').trim();
    // Find the first { and last } to handle cases where AI adds text outside blocks
    const start = jsonStr.indexOf('{');
    const end = jsonStr.lastIndexOf('}');
    if (start !== -1 && end !== -1) {
      return JSON.parse(jsonStr.substring(start, end + 1));
    }
    return JSON.parse(jsonStr);
  } catch (err) {
    console.error("JSON Parse Error on text:", text);
    throw new Error("Invalid AI response format");
  }
};

app.post('/api/analyze/text', async (req, res) => {
  if (!genAI) return res.status(500).json({ error: "Server API Key missing." });
  
  try {
    const { symptoms } = req.body;
    if (!symptoms) return res.status(400).json({ error: "Symptoms text is required." });

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `${SYSTEM_INSTRUCTION}\n\nPatient Symptoms Details:\n${symptoms}`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const rawText = response.text();
    console.log("RAW AI RESPONSE:", rawText);
    return res.json(parseAIJSON(rawText));
  } catch (error) {
    console.error("Text Error:", error);
    return res.status(500).json({ error: "Failed to process text analysis." });
  }
});

app.post('/api/analyze/image', upload.single('image'), async (req, res) => {
  if (!genAI) return res.status(500).json({ error: "Server API Key missing." });
  
  try {
    let imageBase64, mimeType;

    if (req.file) {
      imageBase64 = req.file.buffer.toString('base64');
      mimeType = req.file.mimetype;
    } else if (req.body.image) {
      imageBase64 = req.body.image;
      mimeType = 'image/jpeg';
    } else {
      return res.status(400).json({ error: "Image file or base64 data is required." });
    }

    const imagePart = {
      inlineData: {
        data: imageBase64,
        mimeType: mimeType
      }
    };

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `${SYSTEM_INSTRUCTION}\n\nPlease analyze this medical image for potential anomalies, skin conditions, or general visible symptoms.`;
    
    const result = await model.generateContent([prompt, imagePart]);
    const response = await result.response;
    const rawText = response.text();
    console.log("RAW AI IMAGE RESPONSE:", rawText);
    return res.json(parseAIJSON(rawText));
  } catch (error) {
    console.error("Image Error:", error);
    return res.status(500).json({ error: "Failed to process image analysis." });
  }
});

app.post('/api/chat', async (req, res) => {
  if (!genAI) return res.status(500).json({ error: "Server API Key missing." });

  try {
    const { history, message, context } = req.body;
    if (!message) return res.status(400).json({ error: "Message is required." });

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const formattedHistory = [
      { role: 'user', parts: [{ text: `SYSTEM CONTEXT: ${context}. Respond concisely to follow-up questions.` }] },
      { role: 'model', parts: [{ text: `Understood. I will help with follow up questions.` }] }
    ];

    if (history && history.length > 0) {
      formattedHistory.push(...history.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      })));
    }

    const chatSession = model.startChat({ history: formattedHistory });
    const result = await chatSession.sendMessage(message);
    const response = await result.response;
    res.json({ reply: response.text() });
  } catch (error) {
    console.error("Chat Error:", error);
    res.status(500).json({ error: "Failed to process chat response." });
  }
});

app.post('/api/nutrition', async (req, res) => {
  if (!genAI) return res.status(500).json({ error: "Server API Key missing." });

  try {
    const { goal, language } = req.body;
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const prompt = `
      You are a local nutrition expert specializing in affordable, crop-based diets for remote areas.
      Generate a specific diet plan for the goal: "${goal}".
      The user's language/region context is: "${language}".
      Focus on locally grown vegetables, grains, and fruits (e.g., Moringa, Millets, locally available greens). 
      Avoid recommending expensive supplements or imported foods.
      
      Respond ONLY in valid JSON format:
      {
        "title": "Clear Title in ${language}",
        "highlights": ["3-4 key nutritional benefits in ${language}"],
        "plan": [
          {"meal": "Breakfast in ${language}", "suggestion": "Specific local food in ${language}"},
          {"meal": "Lunch in ${language}", "suggestion": "Specific local food in ${language}"},
          {"meal": "Evening Snack in ${language}", "suggestion": "Specific local food in ${language}"},
          {"meal": "Dinner in ${language}", "suggestion": "Specific local food in ${language}"}
        ],
        "localCrops": ["List 5-6 local nutrient-rich crops in ${language}"]
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const rawText = response.text();
    console.log("RAW AI NUTRITION RESPONSE:", rawText);
    res.json(parseAIJSON(rawText));
  } catch (error) {
    console.error("Nutrition Error:", error);
    res.status(500).json({ error: "Failed to generate nutrition plan." });
  }
});

app.post('/api/analyze/report', upload.single('image'), async (req, res) => {
  if (!genAI) return res.status(500).json({ error: "Server API Key missing." });
  
  try {
    let imageBase64, mimeType;

    if (req.file) {
      imageBase64 = req.file.buffer.toString('base64');
      mimeType = req.file.mimetype;
    } else if (req.body.image) {
      imageBase64 = req.body.image;
      mimeType = 'image/jpeg';
    } else {
      return res.status(400).json({ error: "Report image is required." });
    }

    const imagePart = {
      inlineData: {
        data: imageBase64,
        mimeType: mimeType
      }
    };

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `
      You are a medical lab report interpreter. Analyze the provided report image.
      Explain the findings in very simple, layman's terms for someone in a rural area.
      
      Respond ONLY in valid JSON format:
      {
        "reportType": "e.g., Blood Test, X-Ray",
        "summary": "Overall summary in simple language",
        "metrics": [
          { "name": "Metric Name", "value": "Value", "status": "Normal/High/Low", "explanation": "What this means simply" }
        ],
        "recommendation": "Next steps or advice",
        "disclaimer": "Medical disclaimer"
      }
      
      CRITICAL: Use the user's language/region context if possible. Explain jargon like 'Creatinine' as 'Kidney function' etc.
    `;
    
    const result = await model.generateContent([prompt, imagePart]);
    const response = await result.response;
    const rawText = response.text();
    console.log("RAW AI REPORT RESPONSE:", rawText);
    return res.json(parseAIJSON(rawText));
  } catch (error) {
    console.error("Report OCR Error:", error);
    return res.status(500).json({ error: "Failed to interpret report." });
  }
});

app.post('/api/medicine/generic', async (req, res) => {
  if (!genAI) return res.status(500).json({ error: "Server API Key missing." });

  try {
    const { name, language } = req.body;
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const prompt = `
      You are a medical assistant. Find generic alternatives for the branded medicine: "${name}".
      Provide information relevant to a user in a rural area, focusing on affordability and availability.
      Context language: "${language}".
      
      Respond ONLY in valid JSON format:
      {
        "brandedName": "${name}",
        "genericSalt": "The chemical name of the active ingredient",
        "alternatives": [
          { "name": "Generic Brand Name 1", "manufacturer": "Manufacturer 1", "estPrice": "Approx Price in Local Currency (e.g., ₹50)" },
          { "name": "Generic Brand Name 2", "manufacturer": "Manufacturer 2", "estPrice": "Approx Price in Local Currency (e.g., ₹45)" }
        ],
        "savingsNote": "Explanation of potential cost savings by choosing generic alternatives, in ${language}",
        "usage": "Brief, simple usage instructions for the medicine, in ${language}"
      }
      If no alternatives are found, return an empty array for "alternatives" and a note in "savingsNote".
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const rawText = response.text();
    console.log("RAW AI MEDICINE RESPONSE:", rawText);
    res.json(parseAIJSON(rawText));
  } catch (error) {
    console.error("Generic Finder Error:", error);
    res.status(500).json({ error: "Failed to find generic alternatives. Ensure the medicine name is correct." });
  }
});

// Logging middleware to see what's hitting the server
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Catch-all 404 handler that returns JSON instead of HTML
app.use((req, res) => {
  console.warn(`[404] Not Found: ${req.method} ${req.url}`);
  res.status(404).json({ 
    error: "Route not found", 
    method: req.method, 
    path: req.url,
    hint: "Check if the mobile app is calling the correct URL"
  });
});

const PORT = 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend proxy server running on http://0.0.0.0:${PORT}`);
});
