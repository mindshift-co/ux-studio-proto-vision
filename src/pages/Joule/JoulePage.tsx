import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Icon } from '@ui5/webcomponents-react';
import '@ui5/webcomponents-icons/dist/nav-back.js';
import { useAppStore } from '@/store/appStore';
import { buildFlowFromPrompt } from '@/utils/jouleFlowFromPrompt';
import type { EngagementFlow } from '@/types/flow';
import JouleFlowProposalCard from '@/components/JouleAssistant/JouleFlowProposalCard';
import './JoulePage.css';

type ChatMessage =
  | { kind: 'user'; text: string }
  | { kind: 'assistant'; text: string }
  | { kind: 'proposal'; flow: EngagementFlow; settled: boolean };

const THINKING_LINES = [
  'Looking at your customer base, channel mix, and brand voice…',
  'Drafting steps and choosing channels…',
  'Almost there — laying out the flow…',
];

const SUGGESTION_CHIPS = [
  'Create a cart abandonment recovery flow',
  'Build a welcome series for new subscribers',
  'Set up a re-engagement campaign',
  'Design a post-purchase follow-up',
];

export default function JoulePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const addFlow = useAppStore((s) => s.addFlow);
  const inputRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingText, setProcessingText] = useState('');
  const initialPromptSent = useRef(false);

  // Read initial prompt from query param (?prompt=...) or appStore.
  const jouleInitialPrompt = useAppStore((s) => s.jouleInitialPrompt);
  const setJouleInitialPrompt = useAppStore((s) => s.setJouleInitialPrompt);

  const sendMessage = (text: string) => {
    if (!text || isProcessing) return;

    setMessages((prev) => [
      ...prev.map((m) => (m.kind === 'proposal' ? { ...m, settled: true } : m)),
      { kind: 'user', text },
    ]);
    setInput('');
    setIsProcessing(true);
    setProcessingText(THINKING_LINES[0]);

    const cycle1 = setTimeout(() => setProcessingText(THINKING_LINES[1]), 1100);
    const cycle2 = setTimeout(() => setProcessingText(THINKING_LINES[2]), 2200);

    setTimeout(() => {
      clearTimeout(cycle1);
      clearTimeout(cycle2);
      const { flow } = buildFlowFromPrompt(text);
      setMessages((prev) => [
        ...prev,
        { kind: 'assistant', text: `Here's what I drafted. Accept it to start editing, or tell me what to change.` },
        { kind: 'proposal', flow, settled: false },
      ]);
      setIsProcessing(false);
      setProcessingText('');
    }, 3000);
  };

  const handleAccept = (flow: EngagementFlow) => {
    addFlow(flow);
    navigate(`/flows/${flow.id}/edit`);
  };

  const handleRefine = () => {
    setMessages((prev) => [
      ...prev.map((m) => (m.kind === 'proposal' ? { ...m, settled: true } : m)),
      { kind: 'assistant', text: 'What would you like to change?' },
    ]);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // Auto-send when arriving with a prompt (from Dashboard hero or chip).
  useEffect(() => {
    if (jouleInitialPrompt && !initialPromptSent.current) {
      initialPromptSent.current = true;
      sendMessage(jouleInitialPrompt);
      setJouleInitialPrompt('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jouleInitialPrompt]);

  // Also support ?prompt= query string for shareable links.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('prompt');
    if (q && !initialPromptSent.current) {
      initialPromptSent.current = true;
      sendMessage(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSend = () => sendMessage(input.trim());

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleStop = () => {
    setIsProcessing(false);
    setProcessingText('');
  };

  const conversationStarted = messages.length > 0 || isProcessing;
  const hasOpenProposal = messages.some((m) => m.kind === 'proposal' && !m.settled);
  const inputPlaceholder = isProcessing
    ? 'Joule is working…'
    : hasOpenProposal
      ? 'Tell Joule what to change…'
      : 'Describe your engagement…';

  return (
    <div className="joulePage">
      <button className="jouleBackBtn" onClick={() => navigate('/')}>
        <Icon name="nav-back" />
        <span>Back</span>
      </button>

      <div className="joulePageInner">
        {!conversationStarted && (
          <div className="jouleHeroBlock">
            <div className="jouleAvatar">
              <Icon name="da" />
            </div>
            <h1 className="jouleHeroTitle">What would you like to create?</h1>
            <p className="jouleHeroSubtitle">
              Describe your engagement and I'll draft the full flow — steps, channels, copy.
            </p>
          </div>
        )}

        {conversationStarted && (
          <div className="jouleConversation">
            {messages.map((msg, i) => {
              if (msg.kind === 'user') {
                return (
                  <div key={i} className="jouleUserRow">
                    <div className="jouleUserBubble">{msg.text}</div>
                  </div>
                );
              }
              if (msg.kind === 'assistant') {
                return (
                  <div key={i} className="jouleAiRow">
                    <div className="jouleAiAvatar">
                      <Icon name="da" />
                    </div>
                    <div className="jouleAiText">{msg.text}</div>
                  </div>
                );
              }
              return (
                <div key={i} className="jouleAiRow jouleAiRowProposal">
                  <div className="jouleAiAvatar">
                    <Icon name="da" />
                  </div>
                  <div className="jouleProposalSlot">
                    <JouleFlowProposalCard
                      flow={msg.flow}
                      onAccept={() => handleAccept(msg.flow)}
                      onRefine={handleRefine}
                    />
                  </div>
                </div>
              );
            })}
            {isProcessing && (
              <div className="jouleAiRow">
                <div className="jouleAiAvatar">
                  <Icon name="da" />
                </div>
                <div className="jouleThinkingBubble">
                  <div className="jouleSpinner">
                    <span /><span /><span />
                  </div>
                  <span>{processingText}</span>
                  <button className="jouleStopBtn" onClick={handleStop}>Stop</button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="jouleInputBar">
          <button className="jouleIconBtn" title="Add attachment" disabled={isProcessing}>
            <Icon name="add" />
          </button>
          <input
            ref={inputRef}
            type="text"
            className="jouleInput"
            placeholder={inputPlaceholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isProcessing}
            autoFocus
          />
          <button className="jouleSendBtn" onClick={handleSend} disabled={isProcessing || !input.trim()}>
            <Icon name="paper-plane" />
          </button>
        </div>

        {!conversationStarted && (
          <div className="jouleSuggestionChips">
            {SUGGESTION_CHIPS.map((chip) => (
              <button
                key={chip}
                className="jouleSuggestionChip"
                onClick={() => sendMessage(chip)}
              >
                {chip}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
