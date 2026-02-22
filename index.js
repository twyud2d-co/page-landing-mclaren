import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const ai = new GoogleGenAI(process.env.GEMINI_API_KEY);
const GEMINI_MODEL = "gemini-2.5-flash-lite";

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'client')));

const PORT = 3000;

// Baca konten file index.html agar AI mengerti konteks halaman
const websiteContent = fs.readFileSync(path.join(__dirname, 'client', 'index.html'), 'utf-8');

app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post('/api/chat', async (req, res) => {
  const { conversation } = req.body;
  try {
    if (!Array.isArray(conversation)) throw new Error('Messages must be an array!');

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }]
    }));

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
      temperature: 1.2,
      systemInstruction: "Jawab hanya menggunakan bahasa Indonesia yang friendly.jawab seputar mobil sport, khususnya McLaren. kalau usernya typo tafsirkan. Jangan memberikan informasi di luar topik tersebut. Jika tidak tahu jawabannya, katakan 'Maaf, saya tidak tahu.'",
      systemInstruction: `Berikut adalah source code HTML dari halaman website yang sedang dilihat pengguna:\n\n${websiteContent}\n\nInstruksi: Kamu adalah asisten AI untuk website ini. Jawab menggunakan bahasa Indonesia yang friendly. Kalau usernya typo tafsirkan. Jangan memberikan informasi di luar topik McLaren.`,
      },
    });
    res.status(200).json({ result: response.text });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

