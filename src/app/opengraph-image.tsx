import { ImageResponse } from 'next/og'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#1a2235',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          padding: '72px 80px',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              background: '#c13030',
              width: '48px',
              height: '48px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '26px',
              fontWeight: 900,
              color: '#fef5e4',
            }}
          >
            V
          </div>
          <span style={{ color: '#fef5e4', fontSize: '28px', fontWeight: 900, letterSpacing: '-0.5px' }}>
            Vouch
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ color: '#c13030', fontSize: '18px', fontWeight: 600, letterSpacing: '3px', textTransform: 'uppercase' }}>
            Autonomous AI Escrow
          </div>
          <div
            style={{
              color: '#fef5e4',
              fontSize: '64px',
              fontWeight: 900,
              lineHeight: 1.1,
              letterSpacing: '-2px',
              maxWidth: '800px',
            }}
          >
            Freelance work,
            <br />
            <span style={{ color: '#c13030' }}>verified by AI.</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '40px' }}>
          {[
            { label: 'AI Milestones', icon: '🧠' },
            { label: 'Escrow Payments', icon: '🔒' },
            { label: 'PFI Score', icon: '📊' },
          ].map((f) => (
            <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '20px' }}>{f.icon}</span>
              <span style={{ color: '#9aacbe', fontSize: '16px', fontWeight: 500 }}>{f.label}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  )
}
