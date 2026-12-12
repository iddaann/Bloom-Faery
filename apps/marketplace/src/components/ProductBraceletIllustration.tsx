import React from 'react';
import type { Product } from '@shared/types';
import { METAL_PALETTE, STONE_PALETTE } from '@shared/three/braceletBuilder';

export const ProductBraceletIllustration: React.FC<{ product: Product }> = ({ product }) => {
  const metalHex = METAL_PALETTE[product.metalFinish].hex;
  const stoneHex = STONE_PALETTE[product.stoneColor].hex;

  const beadPositions = Array.from({ length: 14 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2;
    return {
      cx: 100 + Math.cos(angle) * 52,
      cy: 100 + Math.sin(angle) * 52,
      isAccent: i % 3 === 0,
    };
  });

  return (
    <svg viewBox="0 0 200 200" className="w-40 h-40 drop-shadow-md">
      <defs>
        <radialGradient id={`g-${product.id}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="45%" stopColor={stoneHex} />
          <stop offset="100%" stopColor={stoneHex} stopOpacity="0.85" />
        </radialGradient>
        <linearGradient id={`m-${product.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="50%" stopColor={metalHex} />
          <stop offset="100%" stopColor={metalHex} stopOpacity="0.7" />
        </linearGradient>
      </defs>

      {product.style3D === 'twisted-bangle' ? (
        <>
          <circle
            cx="100"
            cy="100"
            r="54"
            fill="none"
            stroke={`url(#m-${product.id})`}
            strokeWidth="11"
          />
          <circle
            cx="100"
            cy="100"
            r="54"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeDasharray="10 8"
          />
          <circle cx="82" cy="48" r="7" fill={`url(#g-${product.id})`} stroke={metalHex} strokeWidth="2" />
          <circle cx="118" cy="48" r="7" fill={`url(#g-${product.id})`} stroke={metalHex} strokeWidth="2" />
        </>
      ) : product.style3D === 'charm-chain' ? (
        <>
          <circle
            cx="100"
            cy="96"
            r="50"
            fill="none"
            stroke={`url(#m-${product.id})`}
            strokeWidth="6"
            strokeDasharray="11 4"
          />
          <circle cx="100" cy="148" r="4" fill={metalHex} />
          <path
            d="M100 152 L104 162 L114 162 L106 168 L109 178 L100 172 L91 178 L94 168 L86 162 L96 162 Z"
            fill={`url(#m-${product.id})`}
          />
          <circle cx="72" cy="138" r="7" fill={`url(#g-${product.id})`} />
          <circle cx="128" cy="138" r="7" fill={`url(#g-${product.id})`} />
        </>
      ) : product.style3D === 'braided-silk' ? (
        <>
          <circle
            cx="100"
            cy="100"
            r="52"
            fill="none"
            stroke={product.stoneColor === 'obsidian' ? '#2B2D35' : '#B98B93'}
            strokeWidth="8"
            strokeDasharray="6 2"
          />
          <rect x="72" y="43" width="56" height="14" rx="7" fill={`url(#m-${product.id})`} />
          <circle cx="64" cy="56" r="8" fill={`url(#g-${product.id})`} />
          <circle cx="136" cy="56" r="8" fill={`url(#g-${product.id})`} />
        </>
      ) : (
        <>
          <circle cx="100" cy="100" r="52" fill="none" stroke={metalHex} strokeWidth="2" />
          {beadPositions.map((b, idx) => (
            <circle
              key={idx}
              cx={b.cx}
              cy={b.cy}
              r={b.isAccent ? 7.5 : 10.5}
              fill={b.isAccent ? `url(#m-${product.id})` : `url(#g-${product.id})`}
              stroke={metalHex}
              strokeWidth="0.6"
            />
          ))}
          {product.charmType !== 'none' && (
            <circle
              cx="100"
              cy="165"
              r="8"
              fill={`url(#g-${product.id})`}
              stroke={metalHex}
              strokeWidth="2"
            />
          )}
        </>
      )}
    </svg>
  );
};
