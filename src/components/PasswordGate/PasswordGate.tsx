import { useState, useCallback, useEffect, useRef } from 'react';
import './PasswordGate.css';

// Hash of `<user>:<password>` so neither can be lifted from the bundle individually.
const HASH = '68d81addea9c10b9096b9cb1df16bd233b17d9dceabaaa2428086965881a246a';

async function sha256(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default function PasswordGate({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('pw_ok') === '1');
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const userRef = useRef<HTMLInputElement>(null);
  const passRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    userRef.current?.focus();
  }, []);

  const submit = useCallback(async () => {
    const digest = await sha256(`${user.trim()}:${password}`);
    if (digest === HASH) {
      sessionStorage.setItem('pw_ok', '1');
      setAuthed(true);
    } else {
      setError(true);
      setPassword('');
      passRef.current?.focus();
    }
  }, [user, password]);

  if (authed) return <>{children}</>;

  return (
    <div className="pwGate">
      <div className="pwCard">
        <div className="pwLogo">
          <svg width="48" height="24" viewBox="0 0 146 72" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" clipRule="evenodd" d="M0 72H73.5565L145.546 0H0V72Z" fill="url(#g1)" />
            <path fillRule="evenodd" clipRule="evenodd" d="M86.3753 13.5383H72.0459V47.6042L59.5306 13.5278H47.1212L36.4377 42.0172C35.2941 34.8348 27.8824 32.3536 22.0235 30.4936C18.1624 29.2548 14.0647 27.4301 14.1177 25.4113C14.1494 23.7595 16.3165 22.2348 20.6047 22.4536C23.4882 22.6054 26.0294 22.8383 31.0906 25.2772L36.0671 16.6125C31.433 14.2654 25.0588 12.7795 19.8247 12.7725H19.793C13.6941 12.7725 8.61178 14.7489 5.46354 18.0066C3.28349 20.2445 2.0552 23.24 2.03649 26.3642C1.95531 30.7583 3.56825 33.8819 6.95648 36.3525C9.81531 38.4489 13.4718 39.8078 16.6977 40.8066C20.6753 42.0383 23.9224 43.1113 23.8835 45.3948C23.8611 46.2366 23.525 47.0397 22.9412 47.6466C21.9494 48.6701 20.4247 49.0583 18.3212 49.0936C14.2659 49.1783 11.2624 48.543 6.45884 45.7089L2.03649 54.5007C6.98725 57.3107 12.5791 58.7962 18.2718 58.8136H19.0165C24.0424 58.7254 28.1012 57.2925 31.3412 54.6807C31.5283 54.536 31.6941 54.3842 31.8671 54.2289L30.413 58.0583H43.4118L45.5965 51.416C48.0639 52.2345 50.6487 52.6435 53.2482 52.6266C55.7825 52.639 58.3028 52.2519 60.7165 51.4795L62.8341 58.0583H84.06V44.2936H88.6871C99.8788 44.2936 106.496 38.5936 106.496 29.0466C106.496 18.4195 100.066 13.5383 86.3753 13.5383ZM53.2624 42.7054C51.697 42.7149 50.1428 42.4423 48.6741 41.9007L53.2165 27.5748H53.2941L57.7588 41.943C56.3137 42.4487 54.7934 42.7064 53.2624 42.7054ZM87.2153 34.4713H84.06V22.9089H87.2153C91.4259 22.9089 94.7824 24.3207 94.7824 28.6054C94.7824 33.0525 91.4259 34.4536 87.2153 34.4536" fill="white" />
            <defs><linearGradient id="g1" x1="72.7729" y1="0" x2="72.7729" y2="72" gradientUnits="userSpaceOnUse"><stop stopColor="#00B8F1" /><stop offset="1" stopColor="#1E5FBB" /></linearGradient></defs>
          </svg>
        </div>
        <h2 className="pwTitle">Orchestration Studio</h2>
        <p className="pwSubtitle">Sign in to continue</p>
        <form
          className="pwForm"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <input
            ref={userRef}
            className={`pwInput${error ? ' pwError' : ''}`}
            type="text"
            placeholder="User"
            value={user}
            onChange={(e) => {
              setUser(e.target.value);
              setError(false);
            }}
            autoComplete="username"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
          />
          <input
            ref={passRef}
            className={`pwInput${error ? ' pwError' : ''}`}
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(false);
            }}
            autoComplete="current-password"
          />
          {error && <span className="pwErrorText">Incorrect user or password</span>}
          <button className="pwButton" type="submit" disabled={!user.trim() || !password}>
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
