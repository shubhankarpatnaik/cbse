import { useEffect, useMemo, useState } from 'react';

const outputOptions = [
  { id: 'summary', label: 'Summary' },
  { id: 'mind-map', label: 'Mind map' },
  { id: 'revision-plan', label: 'Daily revision plan' },
  { id: 'mock-questions', label: 'Mock questions' }
];

const contentTypes = [
  { id: 'question-bank', label: 'Q bank' },
  { id: 'notes', label: 'Notes' },
  { id: 'mcq', label: 'MCQs' },
  { id: 'mind-map', label: 'Mind map' },
  { id: 'revision-notes', label: 'Revision notes' }
];

export default function App() {
  const [metadata, setMetadata] = useState({ classes: [] });
  const [classId, setClassId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [chapterId, setChapterId] = useState('');
  const [focusAreas, setFocusAreas] = useState('');
  const [outputType, setOutputType] = useState('summary');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState('');
  const [unlocked, setUnlocked] = useState(false);

  const [uploadFile, setUploadFile] = useState(null);
  const [uploadType, setUploadType] = useState('question-bank');

  useEffect(() => {
    fetch('/api/metadata')
      .then((res) => res.json())
      .then((data) => setMetadata(data));
  }, []);

  const classData = useMemo(() => metadata.classes.find((c) => c.id === classId), [metadata, classId]);
  const subjects = classData?.subjects || [];
  const subjectData = subjects.find((s) => s.id === subjectId);
  const chapters = subjectData?.chapters || [];

  useEffect(() => {
    setSubjectId('');
    setChapterId('');
  }, [classId]);

  useEffect(() => {
    setChapterId('');
  }, [subjectId]);

  async function generate() {
    if (!classId || !subjectId || !chapterId) return;
    setLoading(true);
    setResult('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classId, subjectId, chapterId, outputType, focusAreas })
      });
      const data = await res.json();
      setResult(data.output || 'No output generated.');
    } finally {
      setLoading(false);
    }
  }

  async function submitUpload() {
    if (!uploadFile || !classId || !subjectId || !chapterId) return;
    const form = new FormData();
    form.append('file', uploadFile);
    form.append('classId', classId);
    form.append('subjectId', subjectId);
    form.append('chapterId', chapterId);
    form.append('contentType', uploadType);

    await fetch('/api/admin/upload', {
      method: 'POST',
      headers: { 'x-admin-code': 'Gentleman' },
      body: form
    });

    setUploadFile(null);
  }

  const canGenerate = classId && subjectId && chapterId;

  return (
    <div className="page">
      <header>
        <h1>CBSE AI Study Copilot</h1>
        <p>Board-aligned study generation for Class 9-12.</p>
        <input
          className="code-input"
          value={code}
          placeholder="Code"
          onChange={(e) => {
            const value = e.target.value;
            setCode(value);
            if (value === 'Gentleman') setUnlocked(true);
          }}
        />
      </header>

      <main className="layout">
        <section className="panel">
          <h2>Study Setup</h2>
          <label>Class</label>
          <select value={classId} onChange={(e) => setClassId(e.target.value)}>
            <option value="">Select class</option>
            {metadata.classes.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>

          <label>Subject</label>
          <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} disabled={!classId}>
            <option value="">Select subject</option>
            {subjects.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>

          <label>Chapter</label>
          <select value={chapterId} onChange={(e) => setChapterId(e.target.value)} disabled={!subjectId}>
            <option value="">Select chapter</option>
            {chapters.map((chapter) => (
              <option key={chapter.id} value={chapter.id}>
                Chapter {chapter.number}: {chapter.name}
              </option>
            ))}
          </select>

          <label>Focus areas (optional)</label>
          <textarea value={focusAreas} onChange={(e) => setFocusAreas(e.target.value)} rows="3" />

          <label>Output type</label>
          <select value={outputType} onChange={(e) => setOutputType(e.target.value)}>
            {outputOptions.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>

          <button onClick={generate} disabled={!canGenerate || loading}>{loading ? 'Generating...' : 'Generate'}</button>
        </section>

        <section className="panel output">
          <h2>Generated Output</h2>
          <pre>{result || 'Your generated output will appear here.'}</pre>
        </section>
      </main>

      {unlocked && (
        <section className="panel admin">
          <h2>Upload</h2>
          <p>Attach internal material with chapter-level metadata.</p>
          <label>Content type</label>
          <select value={uploadType} onChange={(e) => setUploadType(e.target.value)}>
            {contentTypes.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
          <label>File (PDF, DOCX, TXT)</label>
          <input type="file" accept=".pdf,.docx,.txt" onChange={(e) => setUploadFile(e.target.files?.[0] || null)} />
          <button onClick={submitUpload} disabled={!uploadFile || !canGenerate}>Upload</button>
        </section>
      )}
    </div>
  );
}
