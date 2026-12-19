import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles, Terminal, ChevronDown, ChevronUp, Loader2, AlertCircle } from 'lucide-react';
import { VendorLensAIIcon } from '../components/VendorLensAIIcon';
import { apiClient, ChatMessage } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';

interface AgentViewProps {
  initialQuery?: string;
}

interface MessageWithTrace extends ChatMessage {
  toolCallsTrace?: any[];
}

export const AgentView: React.FC<AgentViewProps> = ({ initialQuery }) => {
  const { t } = useLanguage();
  const [messages, setMessages] = useState<MessageWithTrace[]>([
    {
      role: 'assistant',
      content: t('agentInitialGreeting'),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openTraceIndex, setOpenTraceIndex] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestedPrompts = [
    t('promptQ1'),
    t('promptQ2'),
    t('promptQ3'),
  ];

  useEffect(() => {
    if (initialQuery) {
      handleSendMessage(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (queryText?: string) => {
    const textToSend = queryText || input;
    if (!textToSend.trim() || loading) return;

    const userMessage: MessageWithTrace = { role: 'user', content: textToSend };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    if (!queryText) setInput('');
    setLoading(true);
    setError(null);

    try {
      // Map prior messages for context history
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const result = await apiClient.sendChatMessage(textToSend, history);

      const assistantMessage: MessageWithTrace = {
        role: 'assistant',
        content: result.response,
        toolCallsTrace: result.toolCallsTrace,
      };

      setMessages([...newMessages, assistantMessage]);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to communicate with VendorLens agent backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] bg-white rounded-xl border border-[#E8D8C5] shadow-xs overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#E8D8C5] bg-[#F7F1E9]/60 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#B65332] flex items-center justify-center text-white shadow-sm">
            <VendorLensAIIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-[#49372C] text-base">{t('aiAssistantTitle')}</h2>
            <p className="text-xs text-[#49372C]/70">{t('aiAssistantSubtitle')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            <Sparkles className="w-3.5 h-3.5" /> {t('agentActive')}
          </span>
        </div>
      </div>

      {/* Suggested Prompt Chips */}
      <div className="px-6 py-3 bg-[#F7F1E9]/40 border-b border-[#E8D8C5] flex items-center gap-2 overflow-x-auto">
        <span className="text-xs font-medium text-[#49372C]/70 shrink-0">{t('tryAsking')}</span>
        {suggestedPrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(prompt)}
            disabled={loading}
            className="text-xs px-3 py-1.5 bg-white border border-[#E8D8C5] hover:border-[#B65332] hover:text-[#B65332] rounded-full text-[#49372C] font-medium whitespace-nowrap shadow-xs transition-all disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex items-start gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              msg.role === 'user' ? 'bg-[#49372C] text-white' : 'bg-[#B65332] text-white shadow-sm'
            }`}>
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <VendorLensAIIcon className="w-4 h-4" />}
            </div>

            <div className={`max-w-2xl rounded-2xl px-5 py-4 text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-[#49372C] text-white rounded-tr-xs'
                : 'bg-[#F7F1E9]/70 border border-[#E8D8C5] text-[#49372C] rounded-tl-xs shadow-xs'
            }`}>
              <div className="whitespace-pre-wrap font-sans">{msg.content}</div>

              {/* Tool Execution Trace Accordion */}
              {msg.toolCallsTrace && msg.toolCallsTrace.length > 0 && (
                <div className="mt-4 pt-3 border-t border-[#E8D8C5]">
                  <button
                    onClick={() => setOpenTraceIndex(openTraceIndex === index ? null : index)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#B65332] hover:text-[#9E4528] transition-colors"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>{t('viewToolExecutionTrace')} ({msg.toolCallsTrace.length} calls)</span>
                    {openTraceIndex === index ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {openTraceIndex === index && (
                    <div className="mt-2 space-y-2 bg-[#49372C] text-[#E8D8C5] p-3 rounded-lg text-xs font-mono overflow-x-auto">
                      {msg.toolCallsTrace.map((trace, tIdx) => (
                        <div key={tIdx} className="border-b border-[#49372C]/80 pb-2 last:border-0 last:pb-0">
                          <div className="text-[#B65332] font-bold">⚡ tool: {trace.tool}</div>
                          <div className="text-[#E8D8C5]/80 mt-0.5">arguments: {JSON.stringify(trace.arguments)}</div>
                          {trace.result && (
                            <div className="text-white mt-1 bg-black/30 p-1.5 rounded max-h-32 overflow-y-auto">
                              result: {JSON.stringify(trace.result, null, 2)}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-[#B65332] text-white flex items-center justify-center shadow-sm">
              <VendorLensAIIcon className="w-4 h-4" />
            </div>
            <div className="bg-[#F7F1E9]/70 border border-[#E8D8C5] rounded-2xl px-5 py-4 text-sm text-[#49372C] flex items-center gap-3 shadow-xs">
              <Loader2 className="w-4 h-4 text-[#B65332] animate-spin" />
              <span>{t('loadingAgent')}</span>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div className="p-4 bg-white border-t border-[#E8D8C5]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('chatPlaceholder')}
            disabled={loading}
            className="flex-1 bg-[#F7F1E9]/50 border border-[#E8D8C5] rounded-xl px-4 py-3 text-sm text-[#49372C] placeholder-[#49372C]/40 focus:outline-none focus:ring-2 focus:ring-[#B65332]/20 focus:border-[#B65332] disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-5 py-3 bg-[#B65332] hover:bg-[#9E4528] disabled:opacity-50 text-white rounded-xl font-medium flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
          >
            <span>{t('send')}</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
