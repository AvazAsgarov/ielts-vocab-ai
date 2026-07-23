/**
 * Gemini AI Integration Layer
 * Robust Vision OCR, Sentence Evaluation, and Contextual Example Generation for IELTS Vocabulary.
 */

import { getApiKey, getSelectedModel } from '../config/apiConfig';

/**
 * Extracts vocabulary words, definitions, correct ground-truth pairs, and enrichment details
 * from a scanned matching worksheet screenshot.
 *
 * @param {string} imageBase64 - Base64 encoded image string
 * @returns {Promise<Object>} Structured worksheet data
 */
export async function extractWorksheetFromImage(imageBase64) {
  const apiKey = getApiKey();
  const model = getSelectedModel();

  if (!apiKey) {
    throw new Error('Gemini API key is missing. Please set your API key in Settings.');
  }

  const cleanBase64 = imageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

  const systemPrompt = `
You are a Cambridge Senior IELTS Examiner and OCR Specialist.
Analyze the scanned "Matching Game" worksheet screenshot.

Self-Correction & Refinement Guidelines:
- After extracting words and definitions, double check if the word count matches the definition count.
- Correct any letter/number misalignments or OCR typos before outputting final JSON.

Extract the following data into a strict JSON object:
1. "title": The header title of the worksheet (e.g., "Matching Game # 1").
2. "words": Array of numbered words on the left [{ "id": 1, "text": "Word" }].
3. "definitions": Array of lettered definitions on the right [{ "letter": "A", "text": "Definition" }].
4. "correctPairs": Object mapping word IDs to definition letters according to semantic ground truth { "1": "G", "2": "O" }.
5. "enrichments": Object keyed by word text containing synonyms (array of 2-3 words), collocations (array of 2 phrases), and a clear, natural, accessible IELTS Band 7.0-7.5 example sentence ("aiExample").

JSON Schema:
{
  "title": "Matching Game # 1",
  "words": [{ "id": 1, "text": "Congregate" }],
  "definitions": [{ "letter": "A", "text": "Easy to reach" }],
  "correctPairs": { "1": "G" },
  "enrichments": {
    "Congregate": {
      "synonyms": ["Assemble", "Gather"],
      "collocations": ["congregate near", "congregate in groups"],
      "aiExample": "Many students like to congregate outside the campus library after class."
    }
  }
}
Return raw JSON strictly. DO NOT include markdown formatting or commentary.
`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        parts: [
          { text: systemPrompt },
          { inline_data: { mime_type: 'image/png', data: cleanBase64 } },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      response_mime_type: 'application/json',
    },
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errText = await response.text();
      if (response.status === 429) {
        throw new Error('Gemini API quota limit exceeded. Please wait a moment before trying again.');
      } else if (response.status === 400 || response.status === 403) {
        throw new Error(`Invalid Gemini API Key or permissions (${response.status}). Please check your Settings.`);
      }
      throw new Error(`Gemini API Request Failed (${response.status}): ${errText}`);
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      throw new Error('Gemini API returned an empty output. Please ensure your screenshot is clear.');
    }

    const parsed = JSON.parse(rawText.trim());
    return sanitizeWorksheetData(parsed);
  } catch (e) {
    console.error('[Gemini OCR Error]:', e);
    throw e;
  }
}

/**
 * Ensures parsed worksheet data adheres strictly to expected types and fallback defaults.
 */
function sanitizeWorksheetData(data) {
  return {
    title: data.title || 'Matching Game',
    words: (data.words || []).map((w, idx) => ({
      id: Number(w.id || idx + 1),
      text: (w.text || '').trim(),
    })),
    definitions: (data.definitions || []).map((d, idx) => ({
      letter: (d.letter || String.fromCharCode(65 + idx)).toUpperCase().trim(),
      text: (d.text || '').trim(),
    })),
    correctPairs: data.correctPairs || {},
    enrichments: data.enrichments || {},
  };
}

/**
 * Automatically generates a single, clear, accessible, natural IELTS Band 7.0-7.5 example sentence for a specific word.
 *
 * @param {string} word - Target vocabulary word
 * @param {string} definition - Definition of the word
 * @returns {Promise<string|null>} Generated example sentence or null on error
 */
export async function generateAiExampleSentence(word, definition) {
  const apiKey = getApiKey();
  const model = getSelectedModel();

  if (!apiKey || !word) return null;

  const cleanDef = definition ? definition.replace(/^[A-Z]\)\s*/, '') : '';

  const prompt = `
You are an experienced IELTS Tutor.
Write EXACTLY ONE clear, natural, and accessible sentence using the word "${word}" (Meaning: "${cleanDef}").

Requirements:
- Target Level: IELTS Band 7.0 - 7.5 (clear, natural, easy to understand).
- Avoid overly complex, convoluted academic jargon.
- Keep the sentence structure clean, practical, and easy for students to learn.

Return raw JSON strictly:
{
  "exampleSentence": "A clear, natural IELTS sentence using '${word}'."
}
`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, response_mime_type: 'application/json' },
      }),
    });

    if (!response.ok) return null;

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;

    const parsed = JSON.parse(rawText.trim());
    return parsed.exampleSentence || null;
  } catch (e) {
    console.warn('[AI Example Sentence Generation Error]:', e);
    return null;
  }
}

/**
 * Evaluates a single student sentence against IELTS Task 2 / General standards.
 */
export async function evaluateSentenceWithAI(word, definition, userSentence) {
  const apiKey = getApiKey();
  const model = getSelectedModel();

  if (!apiKey || !userSentence || !userSentence.trim()) {
    return null;
  }

  const cleanDef = definition ? definition.replace(/^[A-Z]\)\s*/, '') : '';

  const prompt = `
You are a Cambridge Senior IELTS Examiner.
Evaluate this student sentence for vocabulary usage and grammar:
- Target Word: "${word}"
- Meaning: "${cleanDef}"
- Student's Sentence: "${userSentence.trim()}"

Criteria:
1. Lexical Accuracy & Context
2. Grammatical Range, Prepositions, and Typos
3. Estimated Band Score (e.g. Band 6.5, Band 7.5, Band 8.5)
4. Polished, clear Band 8.0 Sentence Suggestion

Return raw JSON strictly:
{
  "isValid": true/false,
  "bandScore": "Band 7.5",
  "feedback": "Concise 1-sentence examiner feedback",
  "improvedSentence": "Polished, clear version of the sentence"
}
`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.15, response_mime_type: 'application/json' },
      }),
    });

    if (!response.ok) return null;

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return rawText ? JSON.parse(rawText.trim()) : null;
  } catch (e) {
    console.warn('[Single Sentence AI Evaluation Error]:', e);
    return null;
  }
}

/**
 * Batch evaluates multiple student sentences in a single request.
 */
export async function evaluateAllSentencesBatchWithAI(itemsList) {
  const apiKey = getApiKey();
  const model = getSelectedModel();

  const validItems = itemsList.filter((item) => item.sentence && item.sentence.trim());
  if (!apiKey || validItems.length === 0) return {};

  const batchPayload = validItems.map((item) => ({
    wordId: item.wordId,
    word: item.word,
    definition: (item.definition || '').replace(/^[A-Z]\)\s*/, ''),
    sentence: item.sentence.trim(),
  }));

  const prompt = `
You are a Cambridge Senior IELTS Examiner.
Evaluate all of the following student practice sentences for IELTS vocabulary accuracy and grammar:

${JSON.stringify(batchPayload, null, 2)}

Return raw JSON strictly matching this structure:
{
  "evaluations": {
    "1": {
      "isValid": true,
      "bandScore": "Band 7.5",
      "feedback": "Correct usage. Clear sentence structure.",
      "improvedSentence": "Polished clear sentence..."
    }
  }
}
Key names inside "evaluations" MUST be the exact numeric string "wordId" for each item.
`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.15, response_mime_type: 'application/json' },
      }),
    });

    if (!response.ok) return {};

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return {};

    const parsed = JSON.parse(rawText.trim());
    return parsed.evaluations || {};
  } catch (e) {
    console.warn('[Batch Sentence AI Evaluation Error]:', e);
    return {};
  }
}
