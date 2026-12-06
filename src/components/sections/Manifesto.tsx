const statement = 'Identidades, ideas y experiencias visuales que van más allá de lo convencional.';
const accent = new Set(['más', 'allá', 'de', 'lo', 'convencional.']);

/** Words light up as the visitor scrolls: the statement is read at the pace it is revealed. */
export function Manifesto(){
 const words = statement.split(' ');
 return (
  <section className="manifesto" id="manifesto" aria-label="Manifiesto">
   <div className="manifesto-stage">
    <p className="manifesto-text" aria-label={statement}>
     {words.map((w, i) => (
      <span aria-hidden="true" key={i} className={accent.has(w) && i > 6 ? 'm-word ital' : 'm-word'} style={{['--w' as string]: i / words.length}}>{w} </span>
     ))}
    </p>
    <div className="manifesto-foot micro">
     <span>Una selección de piezas reales: identidad, packaging, editorial y experimentación tipográfica.</span>
     <a href="#works" className="link-arrow">Enter the exhibition <span>↓</span></a>
    </div>
   </div>
  </section>
 );
}
