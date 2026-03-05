import { useState, type KeyboardEvent } from 'react';
import { Icon } from '@ui5/webcomponents-react';
import { useAppStore } from '@/store/appStore';
import './JouleHero.css';

const suggestionChips = [
  'Create a cart abandonment recovery flow',
  'Build a welcome series for new subscribers',
  'Set up a re-engagement campaign',
  'Design a post-purchase follow-up',
];

export default function JouleHero() {
  const [input, setInput] = useState('');
  const setJouleOpen = useAppStore((s) => s.setJouleOpen);
  const setJouleInitialPrompt = useAppStore((s) => s.setJouleInitialPrompt);

  const handleSubmit = (text?: string) => {
    const prompt = (text ?? input).trim();
    if (!prompt) return;
    setJouleInitialPrompt(prompt);
    setJouleOpen(true);
    setInput('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <section className="jouleHero">
      <div className="jouleHeroContent">
        {/* <Icon name="da" className="jouleHeroIcon" /> */}
        <h2 className="jouleHeroTitle">What would you like to create?</h2>
        <p className="jouleHeroSubtitle">
          Describe your engagement and Joule will build the flow for you
        </p>

        <div className="jouleHeroInputBar">
          <input
            className="jouleHeroInput"
            type="text"
            placeholder="e.g. Create a welcome email series for new customers..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button className="jouleHeroSendBtn" onClick={() => handleSubmit()}>
            Generate
          </button>
        </div>

        <div className="jouleHeroChips">
          {suggestionChips.map((chip) => (
            <button
              key={chip}
              className="jouleHeroChip"
              onClick={() => handleSubmit(chip)}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
