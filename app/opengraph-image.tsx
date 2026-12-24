import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'ADITYA — BEYOND THE ORBIT | Portfolio';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px',
          background:
            'radial-gradient(circle at 82% 88%, rgba(255,159,69,0.34), rgba(127,180,255,0.16) 28%, rgba(3,4,10,1) 66%)',
          backgroundColor: '#03040A',
          color: '#F4F1EA',
          position: 'relative',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        {/* Subtle orbital ring */}
        <div
          style={{
            position: 'absolute',
            right: '-140px',
            bottom: '-180px',
            width: '560px',
            height: '560px',
            borderRadius: '9999px',
            border: '2px solid rgba(255,159,69,0.65)',
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: '-80px',
            bottom: '-120px',
            width: '440px',
            height: '440px',
            borderRadius: '9999px',
            border: '1px solid rgba(127,180,255,0.35)',
            display: 'flex',
          }}
        />

        <div
          style={{
            fontSize: '20px',
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: '#FF9F45',
            marginBottom: '24px',
            display: 'flex',
          }}
        >
          Portfolio · Pune, India
        </div>

        <div
          style={{
            fontSize: '26px',
            letterSpacing: '0.32em',
            textTransform: 'uppercase',
            color: '#F4F1EA',
            opacity: 0.85,
            marginBottom: '12px',
            display: 'flex',
          }}
        >
          ADITYA YADAV
        </div>

        <div
          style={{
            fontSize: '78px',
            fontWeight: 800,
            lineHeight: 0.98,
            letterSpacing: '-0.03em',
            color: '#F4F1EA',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <span>BEYOND</span>
          <span style={{ color: '#FF9F45' }}>THE ORBIT</span>
        </div>

        <div
          style={{
            fontSize: '24px',
            color: 'rgba(244,241,234,0.72)',
            marginTop: '28px',
            display: 'flex',
          }}
        >
          Computer Engineering Student | Developer | Problem Solver
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
