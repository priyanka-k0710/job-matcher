import React from 'react'

export default function SkillChip({ label, type }) {
     const styles = {
          matched: { bg: '#00d4aa18', color: '#00d4aa', border: '#00d4aa44' },
          missing: { bg: '#ff6b6b18', color: '#ff6b6b', border: '#ff6b6b44' },
          neutral: { bg: '#6c63ff18', color: '#6c63ff', border: '#6c63ff44' }
     }
     const s = styles[type] || styles.neutral
     return (
          <span style={{
               display: 'inline-block',
               background: s.bg,
               color: s.color,
               border: `1px solid ${s.border}`,
               borderRadius: 6,
               padding: '3px 10px',
               fontSize: 12,
               fontWeight: 500,
               margin: '3px 4px 3px 0'
          }}>
               {label}
          </span>
     )
}