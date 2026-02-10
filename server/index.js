import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { contentRegistry, contentTypes, findSelection, resolveChapterAlias } from './contentRegistry.js';
import { buildGeminiPrompt, buildDeterministicFallback } from './promptBuilder.js';

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
const PORT = process.env.PORT || 4000;

const privateUploads = [];

app.use(cors());
app.use(express.json());

app.get('/api/metadata', (_req, res) => {
  res.json(contentRegistry);
});

app.post('/api/admin/upload', upload.single('file'), (req, res) => {
  if (req.header('x-admin-code') !== 'Gentleman') {
    return res.status(204).send();
  }

  const { classId, subjectId, chapterId, contentType } = req.body;
  if (!req.file || !contentTypes.includes(contentType)) {
    return res.status(400).json({ error: 'Invalid upload request.' });
  }

  const selection = findSelection(classId, subjectId, chapterId);
  if (!selection) {
    return res.status(400).json({ error: 'Invalid chapter mapping.' });
  }

  privateUploads.push({
    classId,
    subjectId,
    chapterId,
    contentType,
    filename: req.file.originalname,
    preview: req.file.buffer.toString('utf8').slice(0, 260).replace(/\s+/g, ' ').trim() || `Binary file: ${req.file.originalname}`,
    createdAt: new Date().toISOString()
  });

  return res.status(201).json({ stored: true });
});

app.post('/api/generate', async (req, res) => {
  const { classId, subjectId, chapterId, alias, outputType, focusAreas } = req.body;
  let selection = findSelection(classId, subjectId, chapterId);

  if (!selection && alias) {
    const aliasChapter = resolveChapterAlias(alias, classId, subjectId);
    if (aliasChapter) {
      selection = findSelection(classId, subjectId, aliasChapter.id);
    }
  }

  if (!selection) {
    return res.status(400).json({ error: 'Selection must match valid class, subject, and chapter.' });
  }

  const { classData, subjectData, chapterData } = selection;
  const uploadedSnippets = privateUploads.filter(
    (item) => item.classId === classId && item.subjectId === subjectId && item.chapterId === chapterData.id
  );

  const compiledPrompt = buildGeminiPrompt({
    outputType,
    focusAreas,
    classData,
    subjectData,
    chapterData,
    uploadedSnippets
  });

  if (process.env.GEMINI_API_KEY) {
    try {
      const model = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: compiledPrompt }] }],
            generationConfig: { temperature: 0.2, topK: 20, topP: 0.8 }
          })
        }
      );
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        return res.json({ output: text, source: 'gemini', compiledPrompt });
      }
    } catch (_error) {
      // Silent fallback to deterministic output.
    }
  }

  return res.json({
    output: buildDeterministicFallback({ outputType, classData, subjectData, chapterData, focusAreas }),
    source: 'deterministic-fallback',
    compiledPrompt
  });
});

app.listen(PORT, () => {
  console.log(`CBSE AI Study Copilot API running on http://localhost:${PORT}`);
});
