'use client';

import { useChat } from '@ai-sdk/react';
import { useState } from 'react';

export default function ChatPage() {
  const { messages, sendMessage, status } = useChat();
  const [input, setInput] = useState('');
  const isLoading = status === 'submitted' || status === 'streaming';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage({ text: input });
    setInput('');
  };

  return (
    <main className="flex flex-col max-w-2xl mx-auto h-screen p-6">
      <h1 className="text-2xl font-bold mb-4">Gemini Streaming AI Assistant</h1>

      <div className="flex-1 overflow-y-auto space-y-4 border rounded-lg p-4 bg-gray-50">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`p-3 rounded-lg whitespace-pre-wrap ${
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

      <form onSubmit={handleSubmit} className="flex gap-2 mt-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Gemini anything..."
          className="flex-1 border rounded-lg px-4 py-2 bg-white text-gray-900"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium disabled:opacity-50"
        >
          {isLoading ? 'Thinking...' : 'Send'}
        </button>
      </form>
    </main>
  );
}
