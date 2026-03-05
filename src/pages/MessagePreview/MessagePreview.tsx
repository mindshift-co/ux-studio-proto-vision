import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Button,
  TabContainer,
  Tab,
} from '@ui5/webcomponents-react';
import { useAppStore } from '@/store/appStore';
import './MessagePreview.css';

function EmailPreview({ brand }: { brand: any }) {
  return (
    <div className="deviceFrameWrapper">
      <div className="browserFrame">
        <div className="browserBar">
          <div className="browserDot" style={{ background: '#ff5f57' }} />
          <div className="browserDot" style={{ background: '#febc2e' }} />
          <div className="browserDot" style={{ background: '#28c840' }} />
          <div className="browserUrlBar">mail.example.com</div>
        </div>
        <div className="browserContent">
          <div style={{ background: brand.primaryColor, color: '#fff', padding: '2rem', textAlign: 'center' }}>
            {brand.logoUrl && (
              <img src={brand.logoUrl} alt="Logo" style={{ maxHeight: '40px', marginBottom: '0.75rem' }} />
            )}
            <h2 style={{ margin: 0, fontFamily: brand.headingFont, fontSize: '1.25rem' }}>
              {brand.companyName}
            </h2>
          </div>
          <div style={{ padding: '2rem', fontFamily: brand.bodyFont, color: brand.textColor, background: brand.backgroundColor }}>
            <h2 style={{ fontFamily: brand.headingFont, margin: '0 0 1rem', fontSize: '1.25rem' }}>
              Your order is confirmed!
            </h2>
            <p style={{ lineHeight: 1.6, margin: '0 0 0.75rem' }}>
              Hi Sarah,
            </p>
            <p style={{ lineHeight: 1.6, margin: '0 0 0.75rem' }}>
              Thank you for your purchase! Your order <strong>#ORD-2026-78432</strong> has been confirmed and is being prepared for shipment.
            </p>
            <table style={{ width: '100%', borderCollapse: 'collapse', margin: '1rem 0' }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${brand.primaryColor}` }}>
                  <th style={{ textAlign: 'left', padding: '0.5rem 0', fontSize: '0.8125rem' }}>Item</th>
                  <th style={{ textAlign: 'right', padding: '0.5rem 0', fontSize: '0.8125rem' }}>Qty</th>
                  <th style={{ textAlign: 'right', padding: '0.5rem 0', fontSize: '0.8125rem' }}>Price</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '0.5rem 0', fontSize: '0.875rem' }}>Wireless Headphones Pro</td>
                  <td style={{ textAlign: 'right', padding: '0.5rem 0', fontSize: '0.875rem' }}>1</td>
                  <td style={{ textAlign: 'right', padding: '0.5rem 0', fontSize: '0.875rem' }}>$249.00</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '0.5rem 0', fontSize: '0.875rem' }}>USB-C Charging Cable</td>
                  <td style={{ textAlign: 'right', padding: '0.5rem 0', fontSize: '0.875rem' }}>2</td>
                  <td style={{ textAlign: 'right', padding: '0.5rem 0', fontSize: '0.875rem' }}>$29.98</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={2} style={{ textAlign: 'right', padding: '0.75rem 0', fontWeight: 700 }}>Total:</td>
                  <td style={{ textAlign: 'right', padding: '0.75rem 0', fontWeight: 700 }}>$278.98</td>
                </tr>
              </tfoot>
            </table>
            <p style={{ lineHeight: 1.6, margin: '0 0 1.5rem' }}>
              You'll receive a tracking notification once your order ships. Estimated delivery: March 8–10, 2026.
            </p>
            <div style={{ textAlign: 'center' }}>
              <a
                href="#"
                onClick={(e) => e.preventDefault()}
                style={{
                  display: 'inline-block',
                  background: brand.accentColor,
                  color: '#fff',
                  padding: '0.75rem 2rem',
                  borderRadius: '0.5rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  fontSize: '0.875rem',
                }}
              >
                Track Your Order
              </a>
            </div>
          </div>
          <div style={{ background: brand.secondaryColor, color: '#fff', padding: '1.5rem', textAlign: 'center', fontSize: '0.75rem', opacity: 0.9 }}>
            <p style={{ margin: '0 0 0.25rem' }}>{brand.companyName}</p>
            <p style={{ margin: 0, opacity: 0.7 }}>You received this email because you placed an order.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function IOSPushPreview({ brand }: { brand: any }) {
  return (
    <div className="deviceFrameWrapper">
      <div className="iphoneFrame">
        <div className="iphoneNotch" />
        <div className="iphoneScreen" style={{ background: '#f2f2f7', paddingTop: '60px' }}>
          <div style={{ padding: '0.5rem 1rem', fontSize: '0.6875rem', color: '#8e8e93', textAlign: 'center' }}>
            9:41 AM
          </div>
          <div className="pushNotification">
            <div className="pushIcon" style={{ background: brand.primaryColor }}>
              {brand.companyName.charAt(0)}
            </div>
            <div className="pushContent">
              <div className="pushApp">{brand.companyName}</div>
              <div className="pushTitle">Order Confirmed!</div>
              <div className="pushBody">
                Your order #ORD-2026-78432 has been confirmed. Estimated delivery: Mar 8–10.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AndroidPushPreview({ brand }: { brand: any }) {
  return (
    <div className="deviceFrameWrapper">
      <div className="androidFrame">
        <div className="androidScreen" style={{ background: '#f5f5f5', paddingTop: '40px' }}>
          <div style={{ padding: '0.5rem 1rem', fontSize: '0.6875rem', color: '#666', textAlign: 'center' }}>
            Thu, Mar 5
          </div>
          <div className="pushNotification" style={{ margin: '0.5rem 0.75rem', borderRadius: '0.75rem' }}>
            <div className="pushIcon" style={{ background: brand.primaryColor, borderRadius: '50%' }}>
              {brand.companyName.charAt(0)}
            </div>
            <div className="pushContent">
              <div className="pushApp">{brand.companyName} &middot; now</div>
              <div className="pushTitle">Order Confirmed</div>
              <div className="pushBody">
                Your order #ORD-2026-78432 is confirmed and being prepared. Track it in the app.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SMSPreview({ brand }: { brand: any }) {
  return (
    <div className="deviceFrameWrapper">
      <div className="iphoneFrame">
        <div className="iphoneNotch" />
        <div className="iphoneScreen" style={{ background: '#fff', paddingTop: '60px' }}>
          <div style={{ textAlign: 'center', padding: '1rem', borderBottom: '1px solid #e5e5ea' }}>
            <div style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{brand.companyName}</div>
            <div style={{ fontSize: '0.75rem', color: '#8e8e93' }}>SMS</div>
          </div>
          <div style={{ padding: '1rem' }}>
            <div
              className="smsBubble"
              style={{ background: brand.primaryColor, color: '#fff' }}
            >
              {brand.companyName}: Your order #ORD-2026-78432 is confirmed! Estimated delivery: Mar 8–10, 2026. Track: https://track.example.com/78432
            </div>
            <div style={{ fontSize: '0.6875rem', color: '#8e8e93', textAlign: 'right', marginTop: '0.25rem' }}>
              Delivered 9:41 AM
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MessagePreview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { brand } = useAppStore();
  const [activeTab, setActiveTab] = useState('email');

  return (
    <div className="messagePreview">
      <div className="breadcrumbNav">
        <span className="breadcrumbLink" onClick={() => navigate('/')}>Dashboard</span>
        <span>/</span>
        <span className="breadcrumbLink" onClick={() => navigate('/flows')}>Flows</span>
        <span>/</span>
        <span className="breadcrumbLink" onClick={() => navigate(`/flows/${id}`)}>Flow</span>
        <span>/</span>
        <span>Preview</span>
      </div>

      <h2>Message Preview</h2>

      <TabContainer
        onTabSelect={(e: any) => {
          const tabText = e.detail.tab.textContent?.trim().toLowerCase();
          if (tabText?.includes('email')) setActiveTab('email');
          else if (tabText?.includes('ios')) setActiveTab('ios');
          else if (tabText?.includes('android')) setActiveTab('android');
          else if (tabText?.includes('sms')) setActiveTab('sms');
        }}
      >
        <Tab text="Email" icon="email" selected={activeTab === 'email'} />
        <Tab text="iOS Push" icon="iphone" selected={activeTab === 'ios'} />
        <Tab text="Android Push" icon="android" selected={activeTab === 'android'} />
        <Tab text="SMS" icon="discussion" selected={activeTab === 'sms'} />
      </TabContainer>

      {activeTab === 'email' && <EmailPreview brand={brand} />}
      {activeTab === 'ios' && <IOSPushPreview brand={brand} />}
      {activeTab === 'android' && <AndroidPushPreview brand={brand} />}
      {activeTab === 'sms' && <SMSPreview brand={brand} />}

      <div className="previewActions">
        <Button design="Default" icon="nav-back" onClick={() => navigate(`/flows/${id}/edit`)}>
          Back to Editor
        </Button>
        <Button design="Emphasized" icon="activate" onClick={() => navigate(`/flows/${id}/activate`)}>
          Activate Flow
        </Button>
      </div>
    </div>
  );
}
