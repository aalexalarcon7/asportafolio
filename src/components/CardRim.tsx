/**
 * Edge lighting for the original Canva memory card. Paths are traced from the alpha
 * channel of /brand/loader-card-canva.png (card units 414 × 545), so the light follows
 * the real chamfer, notches and rounded corners rather than a generic rectangle.
 */
export const CARD_OUTER = 'M30 1.5L347 1.5L412.5 67L412.5 165L401 167.5L401 192L412.5 195L412.5 510Q412.5 541 388 543.5L244 543.5L232 537.5L219 537.5L207 527.5L193 538L181 537.5L175 542.5L33 542.5Q3 540 1.5 515L1.5 244L13.5 243.5L19.5 237.5L19.5 139.5L14.5 133.5L1.5 132L1.5 26Q3 2 30 1.5Z';
export const CARD_INNER = 'M70 62L345 62Q372 62 372.5 89L372.5 480Q372 504 348 504L66 504Q42.5 504 42.5 480L42.5 86Q42.5 62 70 62Z';

export function CardRim(){
 return (
  <svg className="card-rim" id="card-rim" viewBox="0 0 414 545" aria-hidden="true" focusable="false">
   <defs>
    <radialGradient id="rim-hot" gradientUnits="userSpaceOnUse" cx="420" cy="-40" r="150">
     <stop offset="0" stopColor="#fff" stopOpacity="1" />
     <stop offset=".16" stopColor="#fbfaf6" stopOpacity=".72" />
     <stop offset=".42" stopColor="#e9e7e1" stopOpacity=".2" />
     <stop offset="1" stopColor="#fff" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="rim-wash" gradientUnits="userSpaceOnUse" cx="420" cy="-40" r="300">
     <stop offset="0" stopColor="#fff" stopOpacity=".55" />
     <stop offset=".35" stopColor="#fff" stopOpacity=".14" />
     <stop offset="1" stopColor="#fff" stopOpacity="0" />
    </radialGradient>
    <filter id="rim-bloom" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5.5" /></filter>
    <filter id="rim-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.4" /></filter>
    <clipPath id="rim-screen"><path d={CARD_INNER} /></clipPath>
   </defs>
   {/* Light falling on the frame material and, faintly, on the glass of the screen. */}
   <path className="rim-wash" d={CARD_OUTER + CARD_INNER} fillRule="evenodd" fill="url(#rim-wash)" />
   <rect className="rim-glass" x="0" y="0" width="414" height="545" clipPath="url(#rim-screen)" fill="url(#rim-wash)" />
   {/* Specular edge: a wide bloom and a hairline core, both lit from the star's position. */}
   <path className="rim-bloom" d={CARD_OUTER} fill="none" stroke="url(#rim-hot)" strokeWidth="7" filter="url(#rim-bloom)" />
   <path className="rim-core" d={CARD_OUTER} fill="none" stroke="url(#rim-hot)" strokeWidth="1.3" strokeLinejoin="round" />
   <path className="rim-bevel" d={CARD_INNER} fill="none" stroke="url(#rim-hot)" strokeWidth=".9" />
   {/* Two glints that run along the rim from the point where the star crosses the frame. */}
   <path className="rim-sweep" id="rim-sweep-a" d={CARD_OUTER} pathLength={1000} fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="0 1000" filter="url(#rim-soft)" />
   <path className="rim-sweep" id="rim-sweep-b" d={CARD_OUTER} pathLength={1000} fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="0 1000" filter="url(#rim-soft)" />
   <path id="rim-measure" d={CARD_OUTER} fill="none" stroke="none" />
  </svg>
 );
}
