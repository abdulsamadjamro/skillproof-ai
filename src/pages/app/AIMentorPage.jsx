import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Plus,
  MessageSquare,
  Sparkles,
  User,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { PageTransition } from '../../components/ui/PageTransition';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { MENTOR_PERSONAS, INITIAL_MENTOR_CONVERSATIONS } from '../../data/mockData';
import { useAppState } from '../../context/AppStateContext';
import { api, getStoredToken } from '../../lib/api';

const QUICK_PROMPTS = [
  'Audit my readiness for Applied AI Fellowships',
  'Give me a 7-day plan to improve System Design',
  'Critique how I explain my RAG capstone project',
];

export function AIMentorPage() {
  const { addToast } = useAppState();
  const [conversations, setConversations] = useState(INITIAL_MENTOR_CONVERSATIONS);
  const [activeConvId, setActiveConvId] = useState(INITIAL_MENTOR_CONVERSATIONS[0].id);
  const [selectedPersonaId, setSelectedPersonaId] = useState(MENTOR_PERSONAS[0].id);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const [micState, setMicState] = useState('idle');
  const [voiceMuted, setVoiceMuted] = useState(false);

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const activeConv = conversations.find((c) => c.id === activeConvId) || conversations[0];
  const activePersona = MENTOR_PERSONAS.find((p) => p.id === selectedPersonaId) || MENTOR_PERSONAS[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, isTyping]);

  const speakText = (text) => {
    if (voiceMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text.replace(/\*\*/g, '').slice(0, 450));
      utterance.rate = 1.02;
      utterance.onend = () => setMicState('idle');
      setMicState('speaking');
      window.speechSynthesis.speak(utterance);
    } catch {
      setMicState('idle');
    }
  };

  const sendMessage = async (textToSend, { speakReply = false } = {}) => {
    const clean = textToSend.trim();
    if (!clean || isTyping) return;

    const userMsg = {
      id: `m_${Date.now()}`,
      sender: 'user',
      time: 'Just now',
      text: clean,
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? { ...c, updatedAt: 'Just now', messages: [...c.messages, userMsg] }
          : c
      )
    );
    setInput('');
    setIsTyping(true);

    if (getStoredToken()) {
      try {
        const res = await api.ai.mentorChat({
          personaId: selectedPersonaId,
          message: clean,
        });
        const modeTag = res.data.aiMode === 'live' ? 'Live Gemini AI' : 'Demo Fallback';
        const reply = {
          id: `m_${Date.now() + 1}`,
          sender: 'assistant',
          time: `Just now · ${modeTag}`,
          text: res.data.reply,
        };
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConv.id ? { ...c, messages: [...c.messages, reply] } : c
          )
        );
        setIsTyping(false);
        if (speakReply) speakText(res.data.reply);
        return;
      } catch (err) {
        setIsTyping(false);
        addToast(err.message || 'AI Mentor request failed. Please retry.', 'warning');
        return;
      }
    }

    setTimeout(() => {
      const replyText = `[${activePersona.name} · Demo Fallback Mode]\n\nFor "${clean}", focus on measurable engineering evidence:\n• Anchor your explanation around latency, error budgets, and testability.\n• Link your SkillProof System Design & RAG artifacts directly inside your pitch.\n• Run a 15-minute mock rubric check in AI Interview Prep to validate clarity.`;
      const reply = {
        id: `m_${Date.now() + 1}`,
        sender: 'assistant',
        time: 'Just now · Demo Fallback',
        text: replyText,
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConv.id
            ? { ...c, messages: [...c.messages, reply] }
            : c
        )
      );
      setIsTyping(false);
      if (speakReply) speakText(replyText);
    }, 650);
  };

  const handleNewConversation = () => {
    const newId = `conv_${Date.now()}`;
    const newConv = {
      id: newId,
      personaId: selectedPersonaId,
      title: `New session with ${activePersona.name.split(' ')[0]}`,
      updatedAt: 'Just now',
      messages: [
        {
          id: `m_init_${Date.now()}`,
          sender: 'assistant',
          time: 'Just now',
          text: `Session initialized with ${activePersona.name}. Ask about your skill gaps, portfolio proof strategy, or launch Voice Mode below.`,
        },
      ],
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConvId(newId);
    addToast('Started new mentor conversation', 'info');
  };

  const toggleVoiceMode = () => {
    if (micState !== 'idle') {
      try {
        recognitionRef.current?.stop();
        window.speechSynthesis?.cancel();
      } catch {
        // ignore
      }
      setMicState('idle');
      addToast('Voice interaction stopped', 'info');
      return;
    }

    const SpeechRec =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (SpeechRec) {
      const recognition = new SpeechRec();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        setMicState('listening');
        addToast('Listening via Browser Web Speech API...', 'info');
      };
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        setMicState('processing');
        if (transcript.trim()) {
          sendMessage(transcript, { speakReply: true });
        } else {
          setMicState('idle');
        }
      };
      recognition.onerror = () => {
        setMicState('idle');
        addToast('Microphone permission denied or speech unavailable; you can type your prompt.', 'warning');
      };
      recognition.onend = () => {
        setMicState((cur) => (cur === 'listening' ? 'idle' : cur));
      };
      recognition.start();
      return;
    }

    setMicState('listening');
    addToast('Web Speech API unavailable in this browser — using simulated voice prompt.', 'info');
    setTimeout(() => {
      setMicState('processing');
      sendMessage('How should I prioritize my System Design proof before the sprint deadline?', {
        speakReply: true,
      });
    }, 1200);
  };

  return (
    <PageTransition className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-wider text-[#8B5CF6]">
            Module 04 · AI Mentors & Voice Assistant
          </span>
          <h1 className="font-display text-2xl font-bold text-[#F8FAFC] mt-1">
            AI Coaching & Voice Workbench
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Persistent career mentorship with browser Web Speech API support.
          </p>
        </div>

        <Button variant="primary" size="sm" icon={Plus} onClick={handleNewConversation}>
          New Thread
        </Button>
      </div>

      {/* Unified Split Workbench */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
        {/* Left Sidebar: Personas + History */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#0D1220] p-4 space-y-5">
          <div className="space-y-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              Mentor Personas
            </p>
            {MENTOR_PERSONAS.map((p) => {
              const active = p.id === selectedPersonaId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPersonaId(p.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#182235] border-[#8B5CF6]/50 text-[#F8FAFC]'
                      : 'bg-[#111827] border-slate-800 text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  <p className="text-xs font-semibold">{p.name}</p>
                  <p className="text-[11px] text-[#64748B] mt-0.5">{p.specialty}</p>
                </button>
              );
            })}
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-800">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              Thread History
            </p>
            <div className="space-y-1 max-h-60 overflow-y-auto">
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setActiveConvId(conv.id)}
                  className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                    conv.id === activeConv.id
                      ? 'bg-[#182235] border-slate-700 text-[#F8FAFC]'
                      : 'border-transparent text-[#94A3B8] hover:bg-[#111827] hover:text-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                    <span className="text-xs font-medium truncate">{conv.title}</span>
                  </div>
                  <p className="text-[10px] text-[#64748B] mt-1 pl-5">{conv.updatedAt}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Chat Workspace */}
        <div className="lg:col-span-8 flex flex-col max-h-[680px]">
          <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-[#0D1220]/60">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#182235] border border-slate-700 flex items-center justify-center">
                <Bot className="w-4 h-4 text-[#8B5CF6]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#F8FAFC]">{activePersona.name}</p>
                <p className="text-[11px] text-emerald-400">{activePersona.status}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge
                tone={
                  micState === 'listening'
                    ? 'rose'
                    : micState === 'processing'
                    ? 'amber'
                    : micState === 'speaking'
                    ? 'emerald'
                    : 'neutral'
                }
                dot
              >
                Voice: {micState.toUpperCase()}
              </Badge>
              <button
                type="button"
                onClick={() => setVoiceMuted((v) => !v)}
                aria-label={voiceMuted ? 'Unmute mentor voice' : 'Mute mentor voice'}
                className="p-2 rounded-lg bg-[#0D1220] border border-slate-800 text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
              >
                {voiceMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {activeConv.messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isUser
                        ? 'bg-[#182235] text-[#F8FAFC]'
                        : 'bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 text-[#C4B5FD]'
                    }`}
                  >
                    {isUser ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                  </div>
                  <div
                    className={`max-w-[82%] rounded-xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-[#8B5CF6] text-white'
                        : 'bg-[#0D1220] border border-slate-800 text-[#F8FAFC]'
                    }`}
                  >
                    {msg.text}
                    <p
                      className={`text-[10px] mt-1.5 ${
                        isUser ? 'text-violet-200' : 'text-[#64748B]'
                      }`}
                    >
                      {msg.time}
                    </p>
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-[#C4B5FD]" />
                </div>
                <div className="rounded-xl bg-[#0D1220] border border-slate-800 px-4 py-3 flex items-center gap-1.5">
                  {[0, 1, 2].map((dot) => (
                    <motion.span
                      key={dot}
                      animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
                      transition={{ duration: 0.85, repeat: Infinity, delay: dot * 0.15 }}
                      className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]"
                    />
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-slate-800 bg-[#0D1220] space-y-3">
            {micState !== 'idle' && (
              <div className="rounded-lg bg-[#182235] border border-[#8B5CF6]/40 px-4 py-2 flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-[#F8FAFC]">
                  {micState === 'listening'
                    ? 'Listening via Web Speech API...'
                    : micState === 'processing'
                    ? 'Processing prompt...'
                    : 'Speaking response...'}
                </span>
                <div className="flex items-center gap-1 h-4">
                  {[1, 2, 3, 4, 5].map((bar) => (
                    <motion.span
                      key={bar}
                      animate={{ height: ['25%', '95%', '35%'] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: bar * 0.08 }}
                      className="w-1 rounded-full bg-[#38BDF8]"
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => sendMessage(qp)}
                  className="text-[11px] px-2.5 py-1 rounded-md bg-[#111827] border border-slate-800 hover:border-slate-700 text-[#94A3B8] hover:text-[#F8FAFC] transition-colors cursor-pointer"
                >
                  {qp}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <button
                type="button"
                onClick={toggleVoiceMode}
                aria-label="Toggle voice assistant microphone"
                className={`p-2.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                  micState !== 'idle'
                    ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                    : 'bg-[#111827] border-slate-800 text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {micState !== 'idle' ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask your AI Career Mentor or click the mic..."
                className="flex-1 px-3.5 py-2 rounded-lg bg-[#111827] border border-slate-800 text-xs sm:text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#8B5CF6]"
              />

              <Button type="submit" variant="primary" size="md" icon={Send} disabled={!input.trim() || isTyping}>
                Send
              </Button>
            </form>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
