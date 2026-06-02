import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '@ui5/webcomponents-react';
import { useAppStore } from '@/store/appStore';
import { buildFlowFromPrompt } from '@/utils/jouleFlowFromPrompt';
import type { EngagementFlow } from '@/types/flow';
import JouleFlowProposalCard from './JouleFlowProposalCard';
import './JouleAssistant.css';

type ChatMessage =
  | { kind: 'user'; text: string }
  | { kind: 'assistant'; text: string }
  | { kind: 'proposal'; flow: EngagementFlow; settled: boolean };

const THINKING_LINES = [
  'Looking at your customer base, channel mix, and brand voice…',
  'Drafting steps and choosing channels…',
  'Almost there — laying out the flow…',
];

export default function JouleAssistant() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingText, setProcessingText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const initialPromptSent = useRef(false);
  const lastPromptRef = useRef('');
  const jouleInitialPrompt = useAppStore((s) => s.jouleInitialPrompt);
  const setJouleInitialPrompt = useAppStore((s) => s.setJouleInitialPrompt);
  const addFlow = useAppStore((s) => s.addFlow);
  const setJouleOpen = useAppStore((s) => s.setJouleOpen);
  const navigate = useNavigate();

  const sheetOpen = messages.length > 0 || isProcessing;

  const sendMessage = (text: string) => {
    if (!text || isProcessing) return;
    lastPromptRef.current = text;

    // Append user message and mark any prior proposal as settled (no longer interactive).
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
    // Reset session — next prompt starts fresh.
    setJouleOpen(false);
    setMessages([]);
    initialPromptSent.current = false;
    lastPromptRef.current = '';
  };

  const handleRefine = () => {
    setMessages((prev) => [
      ...prev.map((m) => (m.kind === 'proposal' ? { ...m, settled: true } : m)),
      { kind: 'assistant', text: 'What would you like to change?' },
    ]);
    // Re-focus input on next tick.
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // Auto-send when initial prompt is set from dashboard hero
  useEffect(() => {
    if (jouleInitialPrompt && !initialPromptSent.current) {
      initialPromptSent.current = true;
      sendMessage(jouleInitialPrompt);
      setJouleInitialPrompt('');
    }
  }, [jouleInitialPrompt]);

  const handleSend = () => {
    sendMessage(input.trim());
  };

  const handleStop = () => {
    setIsProcessing(false);
    setProcessingText('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="jouleFooter">
      {sheetOpen && (
        <div className="jouleSheet">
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
                  <div className="jouleSpinnerSlot" />
                  <span className="jouleAiText">{msg.text}</span>
                </div>
              );
            }
            // proposal
            return (
              <div key={i} className="jouleAiRow jouleAiRowProposal">
                <div className="jouleSpinnerSlot" />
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
              <div className="jouleSpinnerSlot">
                <div className="jouleSpinner">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
              <span className="jouleAiText">{processingText}</span>
              <button className="jouleStopBtn" onClick={handleStop}>
                Stop
              </button>
            </div>
          )}
        </div>
      )}

      <div className="jouleInputBar">
        <button className="jouleIconBtn" title="Add attachment" disabled={isProcessing}>
          <Icon name="add" style={{ fontSize: '1rem' }} />
        </button>

        <input
          ref={inputRef}
          className="jouleTextInput"
          type="text"
          placeholder={isProcessing ? 'Joule is working…' : 'Message...'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isProcessing}
        />

        <button className="jouleIconBtn" title="Voice input" disabled={isProcessing}>
          <Icon name="microphone" style={{ fontSize: '1rem' }} />
        </button>
      </div>
    </div>
  );
}
