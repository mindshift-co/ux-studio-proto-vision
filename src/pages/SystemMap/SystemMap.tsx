// src/pages/SystemMap/SystemMap.tsx
import { useState } from 'react';
import './SystemMap.css';

type ProductId = 'ssc' | 'commerce' | 'successfactors' | 'ariba' | null;
type PersonaId = 'tom' | 'lisa' | 'richard' | 'agnes' | null;

const PERSONA_PRODUCT: Record<NonNullable<PersonaId>, NonNullable<ProductId>> = {
  tom: 'ssc',
  lisa: 'ssc',
  richard: 'ssc', // Richard works in EC but interacts with SSC flows
  agnes: 'ssc',
};

export default function SystemMap() {
  const [activeProduct, setActiveProduct] = useState<ProductId>(null);

  function handleProductClick(id: NonNullable<ProductId>) {
    setActiveProduct(prev => (prev === id ? null : id));
  }

  function handlePersonaClick(persona: NonNullable<PersonaId>) {
    const product = PERSONA_PRODUCT[persona];
    setActiveProduct(prev => (prev === product ? null : product));
  }

  function handleWrapperClick(e: React.MouseEvent) {
    if (e.target === e.currentTarget) setActiveProduct(null);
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

  return (
    <div className="smPage" onClick={handleWrapperClick}>
      <h1 className="smTitle">AI-First Orchestration — System Architecture</h1>
      <p className="smSubtitle">
        SAP Engagement Cloud (formerly Emarsys) connected to SAP products via Joule AI as the engagement layer
      </p>

      {/* ── JOULE WRAPPER ── */}
      <div className="smJouleWrapper" onClick={handleWrapperClick}>
        <div className="smJouleLabel">✦ Joule AI — Engagement Layer</div>

        <div className="smDiagram">

          {/* ── EC PANEL ── */}
          <div className="smEcPanel">
            <div className="smOurBadge">Our product</div>
            <div className="smPanelHeader">
              <div className="smPanelDot" style={{ background: '#a855f7' }} />
              <div>
                <div className="smPanelName" style={{ color: '#c084e8' }}>SAP Engagement Cloud</div>
                <div className="smPanelSub">formerly Emarsys · Builds &amp; enables flows</div>
              </div>
            </div>

            {/* Richard + Agnes side-by-side */}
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
          </div>

          {/* ── JOULE CENTER ── */}
          <div className="smJouleCol">
            <div className="smJouleCore">
              <div className="smJouleIcon">✦</div>
              <div className="smJouleName">Joule AI</div>
              <div className="smJouleRole">Engagement Layer</div>
              {[
                'Search existing flows','Draft engagement brief','Generate flow structure',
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

              {/* Sales & Service Cloud — full sub-grid */}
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
                        <div className="smSubsecName">Tom</div>
                        <div className="smSubsecRole">Sales Rep</div>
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
                        <div className="smSubsecName">Lisa</div>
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
              </div>

              {/* Commerce Cloud */}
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
              </div>

              {/* SuccessFactors */}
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
              </div>

              {/* Ariba */}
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
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* ── USER SPACE ── */}
      <div className="smSpaceSection">
        <div className="smSpaceLabel">User Space — Joule Personal Dashboard (accessible from any product)</div>
        <div className="smSpacesGrid">

          <div className={personaClass('tom')} onClick={() => handlePersonaClick('tom')}>
            <div className="smSpaceHeader">
              <div className="smSpaceAv" style={{ background: '#0057a3' }}>T</div>
              <div>
                <div className="smSpaceName">Tom</div>
                <div className="smSpaceRole">Sales Rep</div>
                <div className="smSpaceProduct" style={{ color: '#6eb3f7' }}>Sales &amp; Service Cloud</div>
              </div>
            </div>
            <div className="smWidgets">
              <div className="smWidget">🔀 Active flows (3)</div>
              <div className="smWidget">🔔 Approval pending — Lisa</div>
              <div className="smWidget">👥 Inactive accounts — 320</div>
              <div className="smWidget smWidget--ask">✦ Ask Joule to create a flow…</div>
            </div>
          </div>

          <div className={personaClass('lisa')} onClick={() => handlePersonaClick('lisa')}>
            <div className="smSpaceHeader">
              <div className="smSpaceAv" style={{ background: '#1a4f8c' }}>L</div>
              <div>
                <div className="smSpaceName">Lisa</div>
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
              <div className="smWidget">📬 New brief from Tom (SSC)</div>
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
    </div>
  );
}
