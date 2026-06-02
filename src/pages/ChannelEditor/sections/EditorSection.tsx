import type { ReactNode } from 'react';
import './EditorSection.css';

interface Props {
  title: string;
  headerRight?: ReactNode;
  /** Optional sub-row under the header (e.g. search field in catalog mode). */
  subHeader?: ReactNode;
  children: ReactNode;
  /** Drop default body padding (used when the body owns its own scrolling/layout). */
  noPadding?: boolean;
}

export default function EditorSection({ title, headerRight, subHeader, children, noPadding }: Props) {
  return (
    <section className="editorSection">
      <header className="editorSectionHeader">
        <h2 className="editorSectionTitle">{title}</h2>
        {headerRight && <div className="editorSectionHeaderRight">{headerRight}</div>}
      </header>
      {subHeader && <div className="editorSectionSubHeader">{subHeader}</div>}
      <div className={`editorSectionBody ${noPadding ? 'editorSectionBody--noPadding' : ''}`}>
        {children}
      </div>
    </section>
  );
}
