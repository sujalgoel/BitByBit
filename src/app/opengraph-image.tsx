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
          <div style={{ color: '#fef5e4', fontSize: '28px', fontWeight: 900, letterSpacing: '-0.5px', display: 'flex' }}>
            Vouch
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ color: '#c13030', fontSize: '18px', fontWeight: 600, letterSpacing: '3px', display: 'flex' }}>
            AUTONOMOUS AI ESCROW
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div
              style={{
                color: '#fef5e4',
                fontSize: '64px',
                fontWeight: 900,
                lineHeight: 1.1,
                letterSpacing: '-2px',
                display: 'flex',
              }}
            >
              Freelance work,
            </div>
            <div
              style={{
                color: '#c13030',
                fontSize: '64px',
                fontWeight: 900,
                lineHeight: 1.1,
                letterSpacing: '-2px',
                display: 'flex',
              }}
            >
              verified by AI.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ fontSize: '20px', display: 'flex' }}>🧠</div>
            <div style={{ color: '#9aacbe', fontSize: '16px', fontWeight: 500, display: 'flex' }}>AI Milestones</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ fontSize: '20px', display: 'flex' }}>🔒</div>
            <div style={{ color: '#9aacbe', fontSize: '16px', fontWeight: 500, display: 'flex' }}>Escrow Payments</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ fontSize: '20px', display: 'flex' }}>📊</div>
            <div style={{ color: '#9aacbe', fontSize: '16px', fontWeight: 500, display: 'flex' }}>PFI Score</div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  )
}
