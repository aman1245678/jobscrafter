'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

export default function EmployerMessagesPage() {
  const { candidates, messages, sendChatMessage, sendTypingIndicator, wsConnected, peerTyping } = useStore();
  const [selectedId, setSelectedId] = useState(candidates[0]?.id || 'c1');
  const [text, setText] = useState('');

  const activeCandidate = candidates.find((c) => c.id === selectedId) || candidates[0];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !activeCandidate) return;
    sendTypingIndicator(activeCandidate.id, false);
    sendChatMessage(activeCandidate.id, activeCandidate.name, activeCandidate.role, text.trim());
    setText('');
  };

  return (
    <DashboardShell portal="employer">
      <div className="bg-white rounded-2xl border border-[#eae6f4] overflow-hidden grid md:grid-cols-12 h-[72vh]">
        {/* Candidate Threads */}
        <div className="md:col-span-4 border-r border-[#eae6f4] overflow-y-auto">
          <div className="p-3.5 border-b border-[#eae6f4]">
            <h1 className="text-[14.5px] font-extrabold text-[#161326]">Candidate Messages</h1>
          </div>
          {candidates.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={`w-full text-left p-3.5 border-b border-[#f3eeff] flex items-center gap-2.5 cursor-pointer ${
                selectedId === c.id ? 'bg-[#f4f0ff]' : 'hover:bg-[#faf8ff]'
              }`}
            >
              <div className="w-9 h-9 rounded-full bg-[#f3eeff] text-[#6b21d6] font-bold text-xs flex items-center justify-center shrink-0">
                {c.initials}
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-[#161326] truncate">{c.name}</p>
                <p className="text-[11px] text-[#6e6b80] truncate">{c.role}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Chat Area */}
        <div className="md:col-span-8 flex flex-col">
          <div className="p-3.5 border-b border-[#eae6f4] flex items-center justify-between">
            <div>
              <p className="text-[14px] font-bold text-[#161326]">{activeCandidate?.name}</p>
              <p className="text-[11.5px] text-[#6e6b80]">
                {peerTyping
                  ? 'Candidate is typing...'
                  : `${activeCandidate?.role} • ${activeCandidate?.location}`}
              </p>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${
                wsConnected
                  ? 'bg-[#dcfce7] text-[#16a34a]'
                  : 'bg-[#f3eeff] text-[#6b21d6]'
              }`}
            >
              {wsConnected ? '● Live WS' : 'Chat Ready'}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#faf8ff]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'me' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-md px-3.5 py-2.5 rounded-2xl text-[13px] ${
                    m.sender === 'me'
                      ? 'bg-[#6b21d6] text-white rounded-br-sm'
                      : 'bg-white border border-[#eae6f4] text-[#161326] rounded-bl-sm'
                  }`}
                >
                  <p>{m.text}</p>
                  <p
                    className={`text-[10px] mt-1 ${
                      m.sender === 'me' ? 'text-white/75' : 'text-[#6e6b80]'
                    }`}
                  >
                    {m.time}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSend}
            className="p-3 border-t border-[#eae6f4] bg-white flex items-center gap-2"
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Message ${activeCandidate?.name || 'candidate'}...`}
              className="flex-1 px-3.5 py-2 rounded-xl border border-[#eae6f4] text-[13px] outline-none focus:border-[#6b21d6]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#6b21d6] hover:bg-[#4c1d95] text-white text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Send
            </button>
          </form>
        </div>
      </div>
    </DashboardShell>
  );
}
