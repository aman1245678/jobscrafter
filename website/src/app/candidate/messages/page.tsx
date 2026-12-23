'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

export default function CandidateMessagesPage() {
  const { messages, sendChatMessage, sendTypingIndicator, wsConnected, peerTyping } = useStore();
  const [text, setText] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendTypingIndicator('c1', false);
    sendChatMessage('c1', 'Dleaftech Pvt. Ltd. (HR)', 'Recruiter', text.trim());
    setText('');
  };

  return (
    <DashboardShell portal="candidate">
      <div className="bg-white rounded-2xl border border-[#eae6f4] overflow-hidden flex flex-col h-[72vh]">
        <div className="p-4 border-b border-[#eae6f4] flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#dbeafe] text-[#2563eb] font-extrabold text-xs flex items-center justify-center">
            DJ
          </div>
          <div className="flex-1">
            <p className="text-[14px] font-bold text-[#161326]">Dleaftech Pvt. Ltd. (HR)</p>
            <p className="text-[11.5px] text-[#16a34a] font-semibold">
              {peerTyping ? 'Typing...' : wsConnected ? '● Live WebSocket Connected' : 'Hiring Manager'}
            </p>
          </div>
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
            onChange={(e) => {
              setText(e.target.value);
              sendTypingIndicator('c1', e.target.value.trim().length > 0);
            }}
            placeholder="Type a message to the recruiter..."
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
    </DashboardShell>
  );
}
