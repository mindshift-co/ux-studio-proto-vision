import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardHeader,
  Select,
  Option,
  Input,
} from '@ui5/webcomponents-react';
import { useAppStore } from '@/store/appStore';
import './BrandCenter.css';

const colorFields: { key: string; label: string }[] = [
  { key: 'primaryColor', label: 'Primary' },
  { key: 'secondaryColor', label: 'Secondary' },
  { key: 'backgroundColor', label: 'Background' },
  { key: 'textColor', label: 'Text' },
  { key: 'accentColor', label: 'Accent' },
];

const fontOptions = [
  '72, Arial, sans-serif',
  'Arial, Helvetica, sans-serif',
  'Georgia, serif',
  'Verdana, Geneva, sans-serif',
  'Courier New, monospace',
];

export default function BrandCenter() {
  const navigate = useNavigate();
  const { brand, setBrand } = useAppStore();

  return (
    <div className="brandCenter">
      <div className="breadcrumbNav">
        <span className="breadcrumbLink" onClick={() => navigate('/')}>Dashboard</span>
        <span>/</span>
        <span>Brand Center</span>
      </div>

      <h2>Brand Center</h2>

      <div className="brandGrid">
        {/* Left column: Settings */}
        <div>
          {/* Company Name */}
          <Card header={<CardHeader titleText="Company" />} style={{ marginBottom: '1rem' }}>
            <div style={{ padding: '0 1rem 1rem' }}>
              <div className="brandSection">
                <h4>Company Name</h4>
                <Input
                  value={brand.companyName}
                  onInput={(e: any) => setBrand({ companyName: e.target.value })}
                  style={{ width: '100%' }}
                />
              </div>
            </div>
          </Card>

          {/* Colors */}
          <Card header={<CardHeader titleText="Colors" />} style={{ marginBottom: '1rem' }}>
            <div style={{ padding: '0 1rem 1rem' }}>
              <div className="colorSwatches">
                {colorFields.map(({ key, label }) => (
                  <div className="colorRow" key={key}>
                    <div
                      className="colorSwatch"
                      style={{ background: (brand as any)[key] }}
                    >
                      <input
                        type="color"
                        value={(brand as any)[key]}
                        onChange={(e) => setBrand({ [key]: e.target.value })}
                      />
                    </div>
                    <span className="colorLabel">{label}</span>
                    <span className="colorValue">{(brand as any)[key]}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Typography */}
          <Card header={<CardHeader titleText="Typography" />} style={{ marginBottom: '1rem' }}>
            <div style={{ padding: '0 1rem 1rem' }}>
              <div className="brandSection">
                <h4>Heading Font</h4>
                <Select
                  onChange={(e: any) => setBrand({ headingFont: e.detail.selectedOption.textContent })}
                  style={{ width: '100%' }}
                >
                  {fontOptions.map((f) => (
                    <Option key={f} selected={brand.headingFont === f}>{f}</Option>
                  ))}
                </Select>
              </div>
              <div className="brandSection">
                <h4>Body Font</h4>
                <Select
                  onChange={(e: any) => setBrand({ bodyFont: e.detail.selectedOption.textContent })}
                  style={{ width: '100%' }}
                >
                  {fontOptions.map((f) => (
                    <Option key={f} selected={brand.bodyFont === f}>{f}</Option>
                  ))}
                </Select>
              </div>
            </div>
          </Card>

          {/* Logo */}
          <Card header={<CardHeader titleText="Logo" />}>
            <div style={{ padding: '0 1rem 1rem' }}>
              <div
                className="logoUploader"
                onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'image/*';
                  input.onchange = (e: any) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (ev) => setBrand({ logoUrl: ev.target?.result as string });
                      reader.readAsDataURL(file);
                    }
                  };
                  input.click();
                }}
              >
                {brand.logoUrl ? (
                  <img src={brand.logoUrl} alt="Logo" className="logoPreview" />
                ) : (
                  <>Click or drag to upload your logo</>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Right column: Live Preview */}
        <div>
          <Card header={<CardHeader titleText="Live Preview" subtitleText="Sample order confirmation email" />}>
            <div style={{ padding: '0 1rem 1rem' }}>
              <div className="livePreview">
                <div
                  className="livePreviewHeader"
                  style={{ background: brand.primaryColor, color: '#fff' }}
                >
                  {brand.logoUrl && (
                    <img src={brand.logoUrl} alt="Logo" style={{ maxHeight: '40px', marginBottom: '0.5rem' }} />
                  )}
                  <h3 style={{ margin: 0, fontFamily: brand.headingFont, color: '#fff' }}>
                    {brand.companyName}
                  </h3>
                </div>
                <div
                  className="livePreviewBody"
                  style={{
                    background: brand.backgroundColor,
                    color: brand.textColor,
                    fontFamily: brand.bodyFont,
                  }}
                >
                  <h3 style={{ fontFamily: brand.headingFont, color: brand.textColor }}>
                    Your order is confirmed!
                  </h3>
                  <p>
                    Thank you for your purchase. Your order #12345 has been confirmed
                    and is being prepared for shipment. You'll receive a tracking
                    notification once it's on its way.
                  </p>
                  <a
                    href="#"
                    className="livePreviewBtn"
                    style={{ background: brand.accentColor }}
                    onClick={(e) => e.preventDefault()}
                  >
                    Track Your Order
                  </a>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
