import { ImageResponse } from 'next/og'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#1a2235',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '7px',
        }}
      >
        <div
          style={{
            color: '#c13030',
            fontSize: 22,
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: '-1px',
          }}
        >
          V
        </div>
      </div>
    ),
    { ...size }
  )
}
