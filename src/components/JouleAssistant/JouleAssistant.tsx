import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import { Icon } from '@ui5/webcomponents-react';
import { useAppStore } from '@/store/appStore';
import './JouleAssistant.css';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export default function JouleAssistant() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingText, setProcessingText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const initialPromptSent = useRef(false);
  const jouleInitialPrompt = useAppStore((s) => s.jouleInitialPrompt);
  const setJouleInitialPrompt = useAppStore((s) => s.setJouleInitialPrompt);

  const sheetOpen = messages.length > 0 || isProcessing;

  const sendMessage = (text: string) => {
    if (!text || isProcessing) return;
    setMessages((prev) => {
      if (prev.length > 0 && prev[prev.length - 1].role === 'user' && prev[prev.length - 1].text === text) {
        return prev;
      }
      return [...prev, { role: 'user', text }];
    });
    setInput('');
    setIsProcessing(true);
    setProcessingText('Thinking and preparing a response');

    setTimeout(() => {
      setMessages((prev) => {
        if (prev.length > 0 && prev[prev.length - 1].role === 'assistant') {
          return prev;
        }
        return [
          ...prev,
          { role: 'assistant', text: 'Here is what I found for you.' },
        ];
      });
      setIsProcessing(false);
      setProcessingText('');
    }, 3000);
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
          {messages.map((msg, i) =>
            msg.role === 'user' ? (
              <div key={i} className="jouleUserRow">
                <div className="jouleUserBubble">{msg.text}</div>
              </div>
            ) : (
              <div key={i} className="jouleAiRow">
                <div className="jouleSpinnerSlot" />
                <span className="jouleAiText">{msg.text}</span>
              </div>
            ),
          )}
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
        <button className="jouleIconBtn" title="Add attachment">
          <Icon name="add" style={{ fontSize: '1rem' }} />
        </button>

        <input
          ref={inputRef}
          className="jouleTextInput"
          type="text"
          placeholder="Message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <button className="jouleIconBtn" title="Voice input">
          <Icon name="microphone" style={{ fontSize: '1rem' }} />
        </button>
      </div>
    </div>
  );
}
