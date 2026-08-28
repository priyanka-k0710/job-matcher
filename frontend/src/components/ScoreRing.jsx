import React, { useEffect, useState } from 'react'

const LEVEL_COLORS = {
     EXCELLENT: '#00d4aa',
     GOOD: '#6c63ff',
     FAIR: '#f0a500',
     LOW: '#ff6b6b'
}

export default function ScoreRing({ percentage, level }) {
     const [animated, setAnimated] = useState(0)
     const radius = 70
     const stroke = 10
     const circumference = 2 * Math.PI * radius
     const color = LEVEL_COLORS[level] || '#6c63ff'

     useEffect(() => {
          const timeout = setTimeout(() => setAnimated(percentage), 100)
          return () => clearTimeout(timeout)
     }, [percentage])

     const offset = circumference - (animated / 100) * circumference

     return (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
               <svg width={180} height={180} viewBox="0 0 180 180">
                    {/* Track */}
                    <circle
                         cx={90} cy={90} r={radius}
                         fill="none" stroke="#2a3044" strokeWidth={stroke}
                    />
                    {/* Progress */}
                    <circle
                         cx={90} cy={90} r={radius}
                         fill="none"
                         stroke={color}
                         strokeWidth={stroke}
                         strokeLinecap="round"
                         strokeDasharray={circumference}
                         strokeDashoffset={offset}
                         transform="rotate(-90 90 90)"
                         style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)' }}
                    />
                    {/* Label */}
                    <text x={90} y={84} textAnchor="middle"
                         fill={color} fontSize={28} fontWeight={700} fontFamily="Space Grotesk">
                         {Math.round(animated)}%
                    </text>
                    <text x={90} y={106} textAnchor="middle"
                         fill="#7a8099" fontSize={12} fontFamily="Inter">
                         Match Score
                    </text>
               </svg>
               <span style={{
                    background: color + '22',
                    color: color,
                    border: `1px solid ${color}55`,
                    borderRadius: 20,
                    padding: '4px 18px',
                    fontSize: 13,
                    fontWeight: 600,
                    letterSpacing: '0.08em'
               }}>
                    {level}
               </span>
          </div>
     )
}