// src/pages/SystemMap/SystemMap.tsx
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import './SystemMap.css';

type ProductId = 'ec' | 'ssc' | 'commerce' | 'successfactors' | 'ariba' | null;
type PersonaId = 'ryan' | 'sarah' | 'richard' | 'agnes' | null;

const PERSONA_PRODUCT: Record<NonNullable<PersonaId>, NonNullable<ProductId>> = {
  ryan: 'ssc',
  sarah: 'ssc',
  richard: 'ec',
  agnes: 'ec',
};

interface DetailProduct {
  id: NonNullable<ProductId>;
  name: string;
  sub: string;
  color: string;
  dotColor: string;
  personas: {
    initial: string;
    name: string;
    role: string;
    avatarColor: string;
    items: { label: string; desc: string }[];
  }[];
  triggers?: { text: string; arrow: 'blue' | 'purple' }[];
  channels?: string[];
  agents?: string[];
}

const PRODUCTS: DetailProduct[] = [
  {
    id: 'ec',
    name: 'SAP Engagement Cloud',
    sub: 'formerly Emarsys · Builds & enables flows',
    color: '#c084e8',
    dotColor: '#a855f7',
    personas: [
      {
        initial: 'R', name: 'Richard', role: 'Marketing Manager', avatarColor: '#7800a3',
        items: [
          { label: 'Flows', desc: 'Design multi-step customer journeys' },
          { label: 'Flow builder', desc: 'Configure nodes, timing & branching logic' },
          { label: 'Automation', desc: 'Set event-based triggers for campaigns' },
          { label: 'Approvals', desc: 'Review & sign off before flows go live' },
        ],
      },
      {
        initial: 'A', name: 'Agnes', role: 'Content Editor', avatarColor: '#5b0080',
        items: [
          { label: 'Templates', desc: 'Create & maintain per-channel templates' },
          { label: 'Copy & tone', desc: 'Write brand-aligned messaging' },
          { label: 'Translations', desc: 'Manage multi-language content variants' },
          { label: 'Brand check', desc: 'Ensure consistency across all assets' },
        ],
      },
    ],
    channels: ['Email', 'SMS', 'Push', 'WhatsApp', 'RCS', 'MS Teams'],
    agents: ['Copywriting', 'Personalisation', 'Image Gen (3rd party)', 'Product Placement', 'Translation & L10n', 'Content Composer', 'Brand Consistency', 'Campaign Execution'],
  },
  {
    id: 'ssc',
    name: 'Sales & Service Cloud',
    sub: 'Sales & Service LOB',
    color: '#6eb3f7',
    dotColor: '#0057a3',
    personas: [
      {
        initial: 'R', name: 'Ryan', role: 'Field Sales Representative', avatarColor: '#0057a3',
        items: [
          { label: 'Accounts', desc: 'Manage daily pipeline and account activities' },
          { label: 'Opportunities', desc: 'Track deals, stages and forecasts' },
          { label: 'Joule', desc: 'Trigger engagement flows from account context' },
          { label: 'Activate', desc: 'Push approved flows live for contacts' },
        ],
      },
      {
        initial: 'S', name: 'Sarah', role: 'Sales Manager', avatarColor: '#1a4f8c',
        items: [
          { label: 'Pipeline', desc: 'Oversee team performance & forecast' },
          { label: 'Approvals', desc: 'Review & approve briefs and flows' },
          { label: 'Governance', desc: 'Final activation gate for campaigns' },
          { label: 'Performance', desc: 'Track campaign results & attribution' },
        ],
      },
    ],
    triggers: [
      { text: 'Lead goes cold → Re-engagement flow sent via EC', arrow: 'blue' },
      { text: 'Support ticket resolved → CSAT survey + upsell offer', arrow: 'blue' },
      { text: 'Renewal date approaching → Personalised nurture sequence', arrow: 'blue' },
    ],
  },
  {
    id: 'commerce',
    name: 'SAP Commerce Cloud',
    sub: 'B2B / B2C Commerce LOB',
    color: '#4eca9a',
    dotColor: '#007850',
    personas: [
      {
        initial: 'M', name: 'Merchandiser', role: 'Commerce Manager', avatarColor: '#007850',
        items: [
          { label: 'Catalogue', desc: 'Manage product listings and promotions' },
          { label: 'Storefront', desc: 'Configure B2B/B2C shop experiences' },
          { label: 'Segments', desc: 'Set up customer segments for targeting' },
          { label: 'Campaigns', desc: 'Trigger EC flows from commerce events' },
        ],
      },
      {
        initial: 'B', name: 'B2B Buyer', role: 'Procurement Contact', avatarColor: '#005a3c',
        items: [
          { label: 'Orders', desc: 'Place and track bulk orders' },
          { label: 'Catalogues', desc: 'Browse contracted product sets' },
          { label: 'Re-order', desc: 'Repeat and scheduled purchasing' },
          { label: 'Onboarding', desc: 'Guided supplier & buyer setup' },
        ],
      },
    ],
    triggers: [
      { text: 'Cart abandoned → Recovery flow with personalised incentive', arrow: 'blue' },
      { text: 'Order placed → Confirmation email + cross-sell recommendation', arrow: 'blue' },
      { text: 'New account registration → Welcome series with onboarding steps', arrow: 'blue' },
    ],
  },
  {
    id: 'successfactors',
    name: 'SAP SuccessFactors',
    sub: 'HR & Employee Experience',
    color: '#7dd3a8',
    dotColor: '#256f3a',
    personas: [
      {
        initial: 'H', name: 'HR Manager', role: 'People Operations', avatarColor: '#256f3a',
        items: [
          { label: 'Onboarding', desc: 'Create and manage new hire journeys' },
          { label: 'Learning', desc: 'Assign training and track completion' },
          { label: 'Performance', desc: 'Run review cycles and feedback loops' },
          { label: 'Engagement', desc: 'Trigger employee engagement flows' },
        ],
      },
      {
        initial: 'E', name: 'Employee', role: 'Staff Member', avatarColor: '#1a5230',
        items: [
          { label: 'My learning', desc: 'View and complete assigned training' },
          { label: 'Benefits', desc: 'Access and manage HR benefits' },
          { label: 'Feedback', desc: 'Participate in reviews and surveys' },
          { label: 'Updates', desc: 'Receive personalised EC communications' },
        ],
      },
    ],
    triggers: [
      { text: 'New hire joins → Personalised onboarding journey', arrow: 'purple' },
      { text: 'Training course overdue → Reminder sequence with deadline', arrow: 'purple' },
      { text: 'Role or team change → Transition communication series', arrow: 'purple' },
    ],
  },
  {
    id: 'ariba',
    name: 'SAP Ariba',
    sub: 'Procurement & Supply Chain',
    color: '#f5a623',
    dotColor: '#a45e00',
    personas: [
      {
        initial: 'P', name: 'Procurement Mgr', role: 'Sourcing & Contracts', avatarColor: '#a45e00',
        items: [
          { label: 'Sourcing', desc: 'Run RFQ/RFP and vendor selection' },
          { label: 'Contracts', desc: 'Manage contract lifecycle and renewals' },
          { label: 'Compliance', desc: 'Enforce procurement policy and audit' },
          { label: 'Suppliers', desc: 'Onboard and evaluate supplier performance' },
        ],
      },
      {
        initial: 'S', name: 'Supplier', role: 'Vendor / Partner', avatarColor: '#7a4600',
        items: [
          { label: 'Onboarding', desc: 'Complete guided supplier setup steps' },
          { label: 'Catalogues', desc: 'Maintain product and pricing data' },
          { label: 'Invoicing', desc: 'Submit and track invoice status' },
          { label: 'Compliance', desc: 'Respond to audit and certification requests' },
        ],
      },
    ],
    triggers: [
      { text: 'Supplier onboards → Guided multi-step setup flow', arrow: 'purple' },
      { text: 'Contract expiring in 30 days → Renewal engagement sequence', arrow: 'purple' },
      { text: 'Invoice overdue → Escalating payment reminder series', arrow: 'purple' },
    ],
  },
];

export default function SystemMap() {
  const { pathname } = useLocation();
  const isFocus = pathname === '/system-map/focus';
  const [activeProduct, setActiveProduct] = useState<ProductId>(null);
  const [detailPanel, setDetailPanel] = useState<ProductId | 'joule'>(null);

  const detail = PRODUCTS.find(p => p.id === detailPanel) ?? null;
  const showJouleDetail = detailPanel === 'joule';

  function handleProductClick(id: NonNullable<ProductId>) {
    setActiveProduct(prev => (prev === id ? null : id));
    setDetailPanel(id);
  }

  function handlePersonaClick(persona: NonNullable<PersonaId>) {
    const product = PERSONA_PRODUCT[persona];
    setActiveProduct(prev => (prev === product ? null : product));
    setDetailPanel(product);
  }

  function handleJouleClick(e: React.MouseEvent) {
    e.stopPropagation();
    setDetailPanel(prev => (prev === 'joule' ? null : 'joule'));
  }

  function handleWrapperClick(e: React.MouseEvent) {
    if (e.target === e.currentTarget) {
      setActiveProduct(null);
      setDetailPanel(null);
    }
  }

  function closeDetail() {
    setActiveProduct(null);
    setDetailPanel(null);
  }

  function cxCardClass(id: NonNullable<ProductId>) {
    if (!activeProduct) return 'smCxCard';
    if (activeProduct === id) return 'smCxCard smCxCard--active';
    return 'smCxCard smCxCard--dimmed';
  }

  function personaClass(persona: NonNullable<PersonaId>) {
    const product = PERSONA_PRODUCT[persona];
    if (!activeProduct) return 'smUserSpace';
    if (activeProduct === product) return 'smUserSpace smUserSpace--active';
    return 'smUserSpace smUserSpace--dimmed';
  }

  function ecPanelClass(ap: ProductId): string {
    if (ap === 'ec') return ' smEcPanel--active';
    if (ap !== null) return ' smEcPanel--dimmed';
    return '';
  }

  return (
    <div className="smPage" onClick={handleWrapperClick}>
      <div className="smHeader">
        <div>
          <h1 className="smTitle">AI-First Orchestration — System Architecture</h1>
          <p className="smSubtitle">
            SAP Engagement Cloud (formerly Emarsys) connected to SAP products via Joule AI as the engagement layer
            <span className="smHint"> · Click any product to explore details</span>
          </p>
        </div>
        {!isFocus && (
          <button className="smFocusBtn" onClick={() => window.open('/system-map/focus', '_blank')}>
            ⤢ Open full screen
          </button>
        )}
      </div>

      {/* ── JOULE WRAPPER ── */}
      <div className="smJouleWrapper" onClick={handleWrapperClick}>
        <div className="smJouleLabel">✦ Joule AI — Engagement Layer</div>

        <div className="smDiagram">

          {/* ── EC PANEL ── */}
          <div
            className={`smEcPanel${ecPanelClass(activeProduct)}`}
            onClick={e => { e.stopPropagation(); handleProductClick('ec'); }}
            style={{ cursor: 'pointer' }}
          >
            <div className="smOurBadge">Our product</div>
            <div className="smPanelHeader">
              <div className="smPanelDot" style={{ background: '#a855f7' }} />
              <div>
                <div className="smPanelName" style={{ color: '#c084e8' }}>SAP Engagement Cloud</div>
                <div className="smPanelSub">formerly Emarsys · Builds &amp; enables flows</div>
              </div>
            </div>

            <div className="smSubGrid">
              <div className="smSubsec">
                <div className="smSubsecHeader">
                  <div className="smSubsecAv" style={{ background: '#7800a3' }}>R</div>
                  <div>
                    <div className="smSubsecName">Richard</div>
                    <div className="smSubsecRole">Marketing Mgr</div>
                  </div>
                </div>
                <div className="smSubsecItems">
                  <div className="smSubsecItem"><strong>Flows</strong>&nbsp;multi-step journeys</div>
                  <div className="smSubsecItem"><strong>Flow builder</strong>&nbsp;nodes &amp; timing</div>
                  <div className="smSubsecItem"><strong>Automation</strong>&nbsp;event triggers</div>
                  <div className="smSubsecItem"><strong>Approvals</strong>&nbsp;review &amp; sign-off</div>
                </div>
              </div>
              <div className="smSubsec">
                <div className="smSubsecHeader">
                  <div className="smSubsecAv" style={{ background: '#5b0080' }}>A</div>
                  <div>
                    <div className="smSubsecName">Agnes</div>
                    <div className="smSubsecRole">Content Editor</div>
                  </div>
                </div>
                <div className="smSubsecItems">
                  <div className="smSubsecItem"><strong>Templates</strong>&nbsp;per channel</div>
                  <div className="smSubsecItem"><strong>Copy &amp; tone</strong>&nbsp;brand-aligned</div>
                  <div className="smSubsecItem"><strong>Translations</strong>&nbsp;multi-language</div>
                  <div className="smSubsecItem"><strong>Brand check</strong>&nbsp;consistency</div>
                </div>
              </div>
            </div>

            <div className="smChannels">
              {['Email','SMS','Push','WhatsApp','RCS','MS Teams'].map(ch => (
                <span key={ch} className="smChannelTag">{ch}</span>
              ))}
            </div>

            <div className="smSectionLabel">AI Agents</div>
            <div className="smAgentsGrid">
              {[
                'Copywriting','Personalisation','Image Gen (3rd party)','Product Placement',
                'Translation & L10n','Content Composer','Brand Consistency','Campaign Execution'
              ].map(a => <div key={a} className="smAgentChip">{a}</div>)}
            </div>
            <div className="smCardHint">Click to explore ↗</div>
          </div>

          {/* ── JOULE CENTER ── */}
          <div
            className={`smJouleCol smJouleCol--clickable${detailPanel === 'joule' ? ' smJouleCol--active' : ''}`}
            onClick={handleJouleClick}
          >
            <div className="smJouleCore">
              <div className="smJouleIcon">✦</div>
              <div className="smJouleName">Joule AI</div>
              <div className="smJouleRole">Engagement Layer</div>
              {[
                'Search existing flows','Draft engagement brief',
                'Route across products','Personalise per user','Surface user widgets'
              ].map(cap => <div key={cap} className="smJouleCap">{cap}</div>)}
            </div>

            <div className="smCtrl">
              <div className="smCtrlTitle">🏛 Control Center</div>
              <div className="smCtrlStep">
                <span style={{ color: '#fbbf24', fontWeight: 700 }}>EC →</span>&nbsp;Enables flow
              </div>
              <div className="smCtrlStep">
                <span style={{ color: '#fbbf24', fontWeight: 700 }}>CX →</span>&nbsp;Activates for users
              </div>
              <div className="smCtrlNote">Both gates required before go-live</div>
            </div>
            <div className="smCardHint" style={{ textAlign: 'center' }}>Click to explore ↗</div>
          </div>

          {/* ── CX PANEL ── */}
          <div className="smCxPanel">
            <div className="smPanelHeader">
              <div className="smPanelDot" style={{ background: '#6eb3f7' }} />
              <div>
                <div className="smPanelName" style={{ color: '#6eb3f7' }}>SAP CX &amp; Connected Products</div>
                <div className="smPanelSub">Initiate &amp; activate engagement flows</div>
              </div>
            </div>

            <div className="smCxProducts">

              <div
                className={cxCardClass('ssc')}
                style={{ borderColor: 'rgba(0,87,163,0.45)', background: 'rgba(0,87,163,0.1)' }}
                onClick={e => { e.stopPropagation(); handleProductClick('ssc'); }}
              >
                <div className="smCxHeader">
                  <div className="smCxDot" style={{ background: '#0057a3' }} />
                  <div>
                    <div className="smCxName" style={{ color: '#6eb3f7' }}>Sales &amp; Service Cloud</div>
                    <div className="smCxSub">Sales &amp; Service LOB</div>
                  </div>
                </div>
                <div className="smSubGrid">
                  <div className="smSubsec">
                    <div className="smSubsecHeader">
                      <div className="smSubsecAv" style={{ background: '#0057a3' }}>T</div>
                      <div>
                        <div className="smSubsecName">Ryan</div>
                        <div className="smSubsecRole">Field Sales Rep</div>
                      </div>
                    </div>
                    <div className="smSubsecItems">
                      <div className="smSubsecItem"><strong>Accounts</strong>&nbsp;daily pipeline</div>
                      <div className="smSubsecItem"><strong>Opportunities</strong>&nbsp;deals &amp; stages</div>
                      <div className="smSubsecItem"><strong>Joule</strong>&nbsp;trigger flows</div>
                      <div className="smSubsecItem"><strong>Activate</strong>&nbsp;push live</div>
                    </div>
                  </div>
                  <div className="smSubsec">
                    <div className="smSubsecHeader">
                      <div className="smSubsecAv" style={{ background: '#1a4f8c' }}>L</div>
                      <div>
                        <div className="smSubsecName">Sarah</div>
                        <div className="smSubsecRole">Sales Manager</div>
                      </div>
                    </div>
                    <div className="smSubsecItems">
                      <div className="smSubsecItem"><strong>Pipeline</strong>&nbsp;oversight</div>
                      <div className="smSubsecItem"><strong>Approvals</strong>&nbsp;briefs &amp; flows</div>
                      <div className="smSubsecItem"><strong>Governance</strong>&nbsp;final gate</div>
                      <div className="smSubsecItem"><strong>Performance</strong>&nbsp;results</div>
                    </div>
                  </div>
                </div>
                <div className="smTriggers">
                  <div className="smTriggerLabel">⚡ Engagement triggers</div>
                  <div className="smTriggerItem"><strong>e.g.</strong> Lead goes cold <span className="smArrBlue">→</span> Re-engagement flow</div>
                  <div className="smTriggerItem"><strong>e.g.</strong> Ticket resolved <span className="smArrBlue">→</span> CSAT + upsell</div>
                  <div className="smTriggerItem"><strong>e.g.</strong> Renewal due <span className="smArrBlue">→</span> Nurture sequence</div>
                </div>
                <div className="smCardHint">Click to explore ↗</div>
              </div>

              <div
                className={cxCardClass('commerce')}
                style={{ borderColor: 'rgba(0,120,80,0.4)', background: 'rgba(0,120,80,0.09)' }}
                onClick={e => { e.stopPropagation(); handleProductClick('commerce'); }}
              >
                <div className="smCxHeader">
                  <div className="smCxDot" style={{ background: '#007850' }} />
                  <div>
                    <div className="smCxName" style={{ color: '#4eca9a' }}>SAP Commerce Cloud</div>
                    <div className="smCxSub">B2B / B2C Commerce LOB</div>
                  </div>
                </div>
                <div className="smMiniPersonas">
                  <div className="smMiniPersona"><div className="smMiniAv" style={{ background: '#007850' }}>M</div>Merchandiser</div>
                  <div className="smMiniPersona"><div className="smMiniAv" style={{ background: '#005a3c' }}>B</div>B2B Buyer</div>
                </div>
                <div className="smCxActivities">
                  <div className="smCxAct"><strong>e.g.</strong> Cart abandoned <span className="smArrBlue">→</span> Recovery flow</div>
                  <div className="smCxAct"><strong>e.g.</strong> Order placed <span className="smArrBlue">→</span> Confirmation + upsell</div>
                  <div className="smCxAct"><strong>e.g.</strong> New registration <span className="smArrBlue">→</span> Welcome series</div>
                </div>
                <div className="smCardHint">Click to explore ↗</div>
              </div>

              <div
                className={cxCardClass('successfactors')}
                style={{ borderColor: 'rgba(37,111,58,0.35)', background: 'rgba(37,111,58,0.08)' }}
                onClick={e => { e.stopPropagation(); handleProductClick('successfactors'); }}
              >
                <div className="smCxHeader">
                  <div className="smCxDot" style={{ background: '#256f3a' }} />
                  <div>
                    <div className="smCxName" style={{ color: '#7dd3a8' }}>SAP SuccessFactors</div>
                    <div className="smCxSub">HR &amp; Employee Experience</div>
                  </div>
                </div>
                <div className="smMiniPersonas">
                  <div className="smMiniPersona"><div className="smMiniAv" style={{ background: '#256f3a' }}>H</div>HR Manager</div>
                  <div className="smMiniPersona"><div className="smMiniAv" style={{ background: '#1a5230' }}>E</div>Employee</div>
                </div>
                <div className="smCxActivities">
                  <div className="smCxAct"><strong>e.g.</strong> New hire joins <span className="smArrPurple">→</span> Onboarding journey</div>
                  <div className="smCxAct"><strong>e.g.</strong> Training overdue <span className="smArrPurple">→</span> Reminder sequence</div>
                  <div className="smCxAct"><strong>e.g.</strong> Role change <span className="smArrPurple">→</span> Transition series</div>
                </div>
                <div className="smCardHint">Click to explore ↗</div>
              </div>

              <div
                className={cxCardClass('ariba')}
                style={{ borderColor: 'rgba(164,94,0,0.35)', background: 'rgba(164,94,0,0.08)' }}
                onClick={e => { e.stopPropagation(); handleProductClick('ariba'); }}
              >
                <div className="smCxHeader">
                  <div className="smCxDot" style={{ background: '#a45e00' }} />
                  <div>
                    <div className="smCxName" style={{ color: '#f5a623' }}>SAP Ariba</div>
                    <div className="smCxSub">Procurement &amp; Supply Chain</div>
                  </div>
                </div>
                <div className="smMiniPersonas">
                  <div className="smMiniPersona"><div className="smMiniAv" style={{ background: '#a45e00' }}>P</div>Procurement Mgr</div>
                  <div className="smMiniPersona"><div className="smMiniAv" style={{ background: '#7a4600' }}>S</div>Supplier</div>
                </div>
                <div className="smCxActivities">
                  <div className="smCxAct"><strong>e.g.</strong> Supplier onboards <span className="smArrPurple">→</span> Guided setup flow</div>
                  <div className="smCxAct"><strong>e.g.</strong> Contract expiring <span className="smArrPurple">→</span> Renewal engagement</div>
                  <div className="smCxAct"><strong>e.g.</strong> Invoice overdue <span className="smArrPurple">→</span> Payment reminder</div>
                </div>
                <div className="smCardHint">Click to explore ↗</div>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* ── USER SPACE ── */}
      <div className="smSpaceSection">
        <div className="smSpaceLabel">User Space — Joule Personal Dashboard (accessible from any product)</div>
        <div className="smSpacesGrid">

          <div className={personaClass('richard')} onClick={() => handlePersonaClick('richard')}>
            <div className="smSpaceHeader">
              <div className="smSpaceAv" style={{ background: '#7800a3' }}>R</div>
              <div>
                <div className="smSpaceName">Richard</div>
                <div className="smSpaceRole">Marketing Manager</div>
                <div className="smSpaceProduct" style={{ color: '#c084e8' }}>Engagement Cloud</div>
              </div>
            </div>
            <div className="smWidgets">
              <div className="smWidget">🔀 Flows in review (1)</div>
              <div className="smWidget">📬 New brief from Ryan (SSC)</div>
              <div className="smWidget">📊 Campaign performance</div>
              <div className="smWidget smWidget--ask">✦ Generate a new flow…</div>
            </div>
          </div>

          <div className={personaClass('agnes')} onClick={() => handlePersonaClick('agnes')}>
            <div className="smSpaceHeader">
              <div className="smSpaceAv" style={{ background: '#5b0080' }}>A</div>
              <div>
                <div className="smSpaceName">Agnes</div>
                <div className="smSpaceRole">Content Editor</div>
                <div className="smSpaceProduct" style={{ color: '#c084e8' }}>Engagement Cloud</div>
              </div>
            </div>
            <div className="smWidgets">
              <div className="smWidget">✏️ Content drafts to review (2)</div>
              <div className="smWidget">🌍 Translations pending — 3 langs</div>
              <div className="smWidget">🎨 Brand check: 1 issue flagged</div>
              <div className="smWidget smWidget--ask">✦ Ask Joule to refine copy…</div>
            </div>
          </div>

          <div className={personaClass('ryan')} onClick={() => handlePersonaClick('ryan')}>
            <div className="smSpaceHeader">
              <div className="smSpaceAv" style={{ background: '#0057a3' }}>R</div>
              <div>
                <div className="smSpaceName">Ryan</div>
                <div className="smSpaceRole">Field Sales Representative</div>
                <div className="smSpaceProduct" style={{ color: '#6eb3f7' }}>Sales &amp; Service Cloud</div>
              </div>
            </div>
            <div className="smWidgets">
              <div className="smWidget">🔀 Active flows (3)</div>
              <div className="smWidget">🔔 Approval pending — Sarah</div>
              <div className="smWidget">👥 Inactive accounts — 320</div>
              <div className="smWidget smWidget--ask">✦ Ask Joule to create a flow…</div>
            </div>
          </div>

          <div className={personaClass('sarah')} onClick={() => handlePersonaClick('sarah')}>
            <div className="smSpaceHeader">
              <div className="smSpaceAv" style={{ background: '#1a4f8c' }}>S</div>
              <div>
                <div className="smSpaceName">Sarah</div>
                <div className="smSpaceRole">Sales Manager</div>
                <div className="smSpaceProduct" style={{ color: '#6eb3f7' }}>Sales &amp; Service Cloud</div>
              </div>
            </div>
            <div className="smWidgets">
              <div className="smWidget">✅ Briefs to approve (2)</div>
              <div className="smWidget">📊 Flow performance — this week</div>
              <div className="smWidget">🔀 Flows active for my team</div>
              <div className="smWidget smWidget--ask">✦ Ask Joule for a summary…</div>
            </div>
          </div>

          <div className="smUserSpace" style={{ opacity: 0.6 }}>
            <div className="smSpaceHeader">
              <div className="smSpaceAv" style={{ background: '#3a4256' }}>?</div>
              <div>
                <div className="smSpaceName">Any User</div>
                <div className="smSpaceRole">Any role</div>
                <div className="smSpaceProduct" style={{ color: '#8892a4' }}>Any connected product</div>
              </div>
            </div>
            <div className="smWidgets">
              <div className="smWidget">📦 Relevant flows for my context</div>
              <div className="smWidget">🔔 Notifications &amp; tasks</div>
              <div className="smWidget">📊 My engagement metrics</div>
              <div className="smWidget smWidget--ask">✦ Ask Joule…</div>
            </div>
          </div>

        </div>
      </div>

      {/* ── LEGEND ── */}
      <div className="smLegend">
        <div className="smLegendItem"><div className="smLegendDot" style={{ background: '#4db37e' }} />Joule AI — Engagement Layer</div>
        <div className="smLegendItem"><div className="smLegendDot" style={{ background: '#a855f7' }} />SAP Engagement Cloud (formerly Emarsys)</div>
        <div className="smLegendItem"><div className="smLegendDot" style={{ background: '#6eb3f7' }} />SAP CX &amp; Connected Products</div>
        <div className="smLegendItem"><div className="smLegendDot" style={{ background: '#fbbf24' }} />Control Center — dual activation gate</div>
        <div className="smLegendItem"><span className="smArrBlue" style={{ fontSize: 12 }}>→</span>Product activity triggers Engagement flow</div>
      </div>

      {/* ── DETAIL PANEL ── */}
      {(detail || showJouleDetail) && (
        <>
          <div className="smOverlay" onClick={closeDetail} />
          <div className="smDetail" onClick={e => e.stopPropagation()}>
            <button className="smDetailClose" onClick={closeDetail}>✕</button>

            {showJouleDetail && (
              <>
                <div className="smDetailHeader" style={{ borderColor: '#4db37e' }}>
                  <div className="smDetailDot" style={{ background: '#4db37e' }} />
                  <div>
                    <div className="smDetailName" style={{ color: '#7dd3a8' }}>Joule AI</div>
                    <div className="smDetailSub">Universal Engagement Layer · Orchestrates flows across all SAP products</div>
                  </div>
                </div>

                <div className="smDetailSection">
                  <div className="smDetailSectionTitle">✦ Capabilities</div>
                  {[
                    { label: 'Search existing flows', desc: 'Find and reuse flows already built in Engagement Cloud, scoped to the user\'s LOB and context' },
                    { label: 'Draft engagement brief', desc: 'Generate a structured brief for a new campaign from a natural-language prompt or activity context' },
                    { label: 'Route across products', desc: 'Determine which CX product and LOB should activate a flow, and hand off to the right system' },
                    { label: 'Personalise per user', desc: 'Adapt flow content and timing to the individual user\'s profile, preferences, and recent activity' },
                    { label: 'Surface user widgets', desc: 'Push contextual Joule dashboard widgets to the right persona\'s personal space at the right moment' },
                  ].map(item => (
                    <div key={item.label} className="smDetailItem" style={{ marginBottom: 10 }}>
                      <span className="smDetailItemLabel">{item.label}</span>
                      <span className="smDetailItemDesc">{item.desc}</span>
                    </div>
                  ))}
                </div>

                <div className="smDetailSection">
                  <div className="smDetailSectionTitle">🏛 Control Center</div>
                  <div className="smDetailControlSteps">
                    <div className="smDetailControlStep">
                      <div className="smDetailControlBadge" style={{ background: 'rgba(168,85,247,0.2)', borderColor: 'rgba(168,85,247,0.4)', color: '#c084e8' }}>
                        Gate 1 · EC
                      </div>
                      <div className="smDetailControlBody">
                        <div className="smDetailControlTitle">Engagement Cloud enables the flow</div>
                        <div className="smDetailControlDesc">Richard (or Agnes) builds the flow in EC, configures content, channels and timing, then marks it as ready. Without this, the flow cannot be activated.</div>
                      </div>
                    </div>
                    <div className="smDetailControlArrow">↓</div>
                    <div className="smDetailControlStep">
                      <div className="smDetailControlBadge" style={{ background: 'rgba(110,179,247,0.15)', borderColor: 'rgba(110,179,247,0.35)', color: '#6eb3f7' }}>
                        Gate 2 · CX
                      </div>
                      <div className="smDetailControlBody">
                        <div className="smDetailControlTitle">CX product activates for users</div>
                        <div className="smDetailControlDesc">The CX-side approver (e.g. Sarah in SSC) reviews the brief and activates the flow for their contacts. This is the final gate before any messages are sent.</div>
                      </div>
                    </div>
                    <div className="smDetailControlNote">Both gates must be completed before any engagement flow goes live. Neither side can bypass the other.</div>
                  </div>
                </div>
              </>
            )}

            {detail && (
              <>
                <div className="smDetailHeader" style={{ borderColor: detail.dotColor }}>
                  <div className="smDetailDot" style={{ background: detail.dotColor }} />
                  <div>
                    <div className="smDetailName" style={{ color: detail.color }}>{detail.name}</div>
                    <div className="smDetailSub">{detail.sub}</div>
                  </div>
                </div>

                <div className="smDetailPersonas">
                  {detail.personas.map(p => (
                    <div key={p.name} className="smDetailPersona">
                      <div className="smDetailPersonaHeader">
                        <div className="smDetailAv" style={{ background: p.avatarColor }}>{p.initial}</div>
                        <div>
                          <div className="smDetailPersonaName">{p.name}</div>
                          <div className="smDetailPersonaRole">{p.role}</div>
                        </div>
                      </div>
                      <div className="smDetailItems">
                        {p.items.map(item => (
                          <div key={item.label} className="smDetailItem">
                            <span className="smDetailItemLabel">{item.label}</span>
                            <span className="smDetailItemDesc">{item.desc}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {detail.triggers && (
                  <div className="smDetailSection">
                    <div className="smDetailSectionTitle">⚡ Engagement Triggers</div>
                    {detail.triggers.map((t, i) => (
                      <div key={i} className="smDetailTrigger">
                        <span className={t.arrow === 'blue' ? 'smArrBlue' : 'smArrPurple'}>→</span>
                        {t.text}
                      </div>
                    ))}
                  </div>
                )}

                {detail.channels && (
                  <div className="smDetailSection">
                    <div className="smDetailSectionTitle">📡 Channels</div>
                    <div className="smDetailChips">
                      {detail.channels.map(ch => (
                        <span key={ch} className="smDetailChip smDetailChip--purple">{ch}</span>
                      ))}
                    </div>
                  </div>
                )}

                {detail.agents && (
                  <div className="smDetailSection">
                    <div className="smDetailSectionTitle">✦ AI Agents</div>
                    <div className="smDetailChips">
                      {detail.agents.map(a => (
                        <span key={a} className="smDetailChip smDetailChip--green">{a}</span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
