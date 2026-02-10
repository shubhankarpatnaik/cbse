export function buildGeminiPrompt({ outputType, focusAreas, classData, subjectData, chapterData, uploadedSnippets }) {
  const focus = focusAreas?.trim() || 'No additional focus areas provided.';
  const chapterIdentity = `Class ${classData.id} | ${subjectData.label} | Chapter ${chapterData.number}: ${chapterData.name}`;

  const uploadedContext = uploadedSnippets.length
    ? `\nOwner-added materials tagged to this chapter:\n${uploadedSnippets.map((item, idx) => `${idx + 1}. (${item.contentType}) ${item.preview}`).join('\n')}`
    : '\nNo owner-added materials are tagged to this chapter yet.';

  return `You are CBSE AI Study Copilot. Follow strict NCERT alignment.

Hard constraints:
1. Never use content outside ${chapterIdentity}.
2. No off-syllabus examples.
3. Use concise exam-oriented language.
4. If data is uncertain, say "Not in selected chapter scope".

Input selection:
- ${chapterIdentity}
- Chapter key terms: ${chapterData.keyTerms.join(', ')}
- Student focus areas: ${focus}
- Output type requested: ${outputType}
${uploadedContext}

Generate response in strict CBSE format with headings and bullet points where useful.`;
}

export function buildDeterministicFallback({ outputType, classData, subjectData, chapterData, focusAreas }) {
  const focusLine = focusAreas?.trim() ? `Focus integration: ${focusAreas.trim()}` : 'Focus integration: Use core NCERT points only.';
  const intro = `${classData.label} ${subjectData.label} - Chapter ${chapterData.number}: ${chapterData.name}`;

  const templates = {
    summary: `# ${intro} - Revision Summary\n\n## Core Concepts\n- ${chapterData.keyTerms[0]}: define using NCERT wording and one board-relevant point.\n- ${chapterData.keyTerms[1]}: connect with chapter flow and common exam phrasing.\n- ${chapterData.keyTerms[2]}: include formula/process only if in chapter.\n\n## Must-Revise Points\n- Learn definitions and differences from NCERT in sequence.\n- Practice one previous-board style short answer per key term.\n\n## 3 Exam Triggers\n1. Definition + example from textbook.\n2. Diagram/flow if applicable to chapter.\n3. Common misconception correction.\n\n${focusLine}`,
    'mind-map': `# Mind Map - ${intro}\n- ${chapterData.name}\n  - Foundation Concepts\n    - ${chapterData.keyTerms[0]}\n    - ${chapterData.keyTerms[1]}\n  - Mechanisms / Logic\n    - ${chapterData.keyTerms[2]}\n    - ${chapterData.keyTerms[3] || chapterData.keyTerms[0]}\n  - Exam Targets\n    - Definitions\n    - Diagrams / derivations in scope\n    - One-line reasoning questions\n\n${focusLine}`,
    'revision-plan': `# 7-Day Revision Plan - ${intro}\nDay 1: NCERT reading + highlight ${chapterData.keyTerms[0]}, ${chapterData.keyTerms[1]}\nDay 2: Concept recall drill + 10 short questions\nDay 3: Solve NCERT in-text + exemplar in chapter scope\nDay 4: Revision of weak points + flashcards\nDay 5: Timed writing (2M/3M answers)\nDay 6: Mixed practice + self-check rubric\nDay 7: Final recap + error log review\n\nSpaced repetition: Days 1-2-4-7 concept revisit.\n${focusLine}`,
    'mock-questions': `# Mock Questions - ${intro}\n\n## MCQs (1 Mark each)\n1. Question on ${chapterData.keyTerms[0]}.\n   - Answer: (B)\n   - Marking point: Correct concept identification.\n\n## 2 Marks\n1. Define ${chapterData.keyTerms[1]} and write one chapter-based use.\n   - Answer points: Definition (1), chapter use (1).\n\n## 3 Marks\n1. Explain ${chapterData.keyTerms[2]} with a neat stepwise description.\n   - Marking: core idea (1), process (1), chapter example (1).\n\n## 5 Marks / Case-Based\n1. Case: Chapter-context scenario on ${chapterData.keyTerms[0]} and ${chapterData.keyTerms[2]}.\n   - Answer points: interpretation, reasoning, conclusion, terminology, accuracy.\n\n${focusLine}`
  };

  return templates[outputType] || templates.summary;
}
