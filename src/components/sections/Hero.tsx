export function Hero(){return (
 <div className="hero-journey" id="home">
  <section className="hero" id="hero-scene" aria-label="Presentación del estudio">
   <div className="hero-vignette"></div>
   <div className="hero-star symbol" id="hero-star" aria-hidden="true"><svg viewBox="0 0 303 99"><use href="#as-star" fill="currentColor"></use></svg></div>
   <div className="hero-main" id="hero-main">
    <h1 className="hero-title">
     <span className="split-line"><span>BEYOND</span></span>
     <span className="split-line outlined hero-title-indent"><span>DESIGN.</span></span>
    </h1>
    <ul className="micro hero-list" aria-label="Disciplinas">
     <li>Visual identity</li><li>Editorial design</li><li>Packaging</li><li>Digital design</li>
    </ul>
    <div className="hero-bottom">
     <p className="hero-description">Identidades, ideas y experiencias visuales que van <em className="ital">más allá de lo convencional.</em></p>
     <a className="link-arrow micro hero-next" href="#exhibition">EXPLORE THE WORK <span>↗</span></a>
    </div>
   </div>
   <div className="hero-lower micro"><span>AS® — Independent design studio</span><span className="hero-lower-mid">Made in Argentina — 2026</span><span>Scroll to discover ↓</span></div>
  </section>
 </div>
);}
