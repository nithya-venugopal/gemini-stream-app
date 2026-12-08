'use client';

import { useChat } from '@ai-sdk/react';
import { useState } from 'react';

// TypeScript interface matching our Zod schema on the backend
interface JobAnalysis {
  roleTitle: string;
  isRemote: boolean;
  requiredSkills: string[];
  matchScore: number;
  oneTipToStandOut: string;
}

export default function ChatPage() {
  // --- Existing Streaming Chat State ---
  const { messages, sendMessage, status } = useChat();
  const [input, setInput] = useState('');
  const isLoading = status === 'submitted' || status === 'streaming';

  // --- New Structured Output State ---
  const [jdText, setJdText] = useState('');
  const [analysis, setAnalysis] = useState<JobAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage({ text: input });
    setInput('');
  };

  // Calls our new /api/analyze backend endpoint
  const handleAnalyzeJD = async () => {
    if (!jdText.trim() || analyzing) return;
    setAnalyzing(true);
    setAnalysis(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobDescription: jdText }),
      });
      const data: JobAnalysis = await response.json();
      setAnalysis(data);
    } catch (error) {
      console.error('Failed to analyze JD:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <main className="max-w-2xl mx-auto p-6 space-y-8">
      {/* SECTION 1: Streaming Chat */}
      <section className="flex flex-col h-[420px] border rounded-xl p-4 bg-white shadow-sm">
        <h1 className="text-xl font-bold text-gray-900 mb-3">
          1. Gemini Streaming Chat
        </h1>

        <div className="flex-1 overflow-y-auto space-y-3 border rounded-lg p-3 bg-gray-50">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`p-3 rounded-lg whitespace-pre-wrap text-sm ${
                m.role === 'user'
                  ? 'bg-blue-600 text-white ml-auto max-w-[80%]'
                  : 'bg-white text-gray-900 border mr-auto max-w-[85%]'
              }`}
            >
              <div className="text-xs font-semibold opacity-70 mb-1">
                {m.role === 'user' ? 'You' : 'Gemini'}
              </div>
              {m.parts.map((part, idx) =>
                part.type === 'text' ? <span key={idx}>{part.text}</span> : null
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2 mt-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Gemini anything..."
            className="flex-1 border rounded-lg px-3 py-2 bg-white text-gray-900 text-sm"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
          >
            {isLoading ? 'Thinking...' : 'Send'}
          </button>
        </form>
      </section>

      {/* SECTION 2: Structured Output Job Analyzer */}
      <section className="border rounded-xl p-4 bg-white shadow-sm space-y-3">
        <h2 className="text-xl font-bold text-gray-900">
          2. Job Description Analyzer (Structured Output)
        </h2>
        <p className="text-xs text-gray-600">
          Paste any job description below. Gemini will return strict JSON rendered as a UI card.
        </p>

        <textarea
          rows={4}
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          placeholder="Paste a job description here (e.g., Looking for a Remote Full-Stack AI Engineer with TypeScript, Next.js, and Docker experience...)"
          className="w-full border rounded-lg p-3 bg-white text-gray-900 text-sm"
        />

        <button
          onClick={handleAnalyzeJD}
          disabled={analyzing}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
        >
          {analyzing ? 'Extracting JSON...' : 'Analyze Job Match'}
        </button>

        {/* Render the Typed JSON Card */}
        {analysis && (
          <div className="mt-4 p-4 border rounded-lg bg-emerald-50/50 text-gray-900 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">{analysis.roleTitle}</h3>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-600 text-white">
                Match: {analysis.matchScore}/10
              </span>
            </div>

            <div className="text-xs font-medium">
              Work Mode: {analysis.isRemote ? '✅ 100% Remote' : '🏢 Hybrid / Onsite'}
            </div>

            <div>
              <div className="text-xs font-semibold text-gray-700 mb-1">Required Skills:</div>
              <div className="flex flex-wrap gap-1.5">
                {analysis.requiredSkills.map((skill, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 bg-white border rounded text-xs font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="text-xs bg-white p-2.5 rounded border">
              <strong>Tip to Stand Out:</strong> {analysis.oneTipToStandOut}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}