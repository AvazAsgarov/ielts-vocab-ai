// Homework Export Formatter for Teacher Submission

/**
 * Formats matching game results & student sentences into clean plain text for teacher review.
 * Removes score, submission timestamp, and definition letter tags for maximum teacher convenience.
 */
export function generatePlainTextHomework(gameTitle, matchedPairs, sentences) {
  let output = `${gameTitle} - IELTS Homework\n`;
  output += `=====================================\n\n`;

  output += `MATCHING RESULTS:\n`;
  output += `-------------------------------------\n`;
  matchedPairs.forEach((pair, idx) => {
    // Strip definition letter if present (e.g. "G) To come together" -> "To come together")
    const cleanDef = pair.definition.replace(/^[A-Z]\)\s*/, '');
    output += `${idx + 1}. ${pair.word} -> ${cleanDef}\n`;
  });

  output += `\nSENTENCES:\n`;
  output += `-------------------------------------\n`;
  sentences.forEach((s, idx) => {
    output += `${idx + 1}. [${s.word}]: ${s.sentence || '(No sentence provided)'}\n`;
  });

  return output;
}
