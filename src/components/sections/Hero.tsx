import Image from 'next/image';
import { projects } from '@/data/site';

/**
 * The hero plate shares the exact geometry of the loader card, so the card
 * dissolves into the work instead of jumping to a new composition.
 */
export function Hero(){
 const covers = projects.filter(p => p.coverImage);
 return (
  <div className="hero-journey" id="home">
   <section className="hero" id="hero-scene" aria-label="Presentación del estudio">
    <div className="hero-plate" id="hero-plate" aria-hidden="true">
     <div className="hero-plate-screen">
     {covers.map((p, i) => (
      <div className="hero-plate-slide" key={p.slug} style={{['--i' as string]: i}}>
       <Image src={p.coverImage!} alt="" fill sizes="100vw" priority={i === 0} className="hero-plate-image" />
      </div>
     ))}
     </div>
     {/* eslint-disable-next-line @next/next/no-img-element */}
     <img className="hero-plate-frame" src="/brand/loader-card-canva.png" alt="" draggable={false} />
     <span className="hero-plate-shade" />
    </div>
    <div className="hero-star symbol" id="hero-star" aria-hidden="true"><svg viewBox="0 0 303 99"><use href="#as-star" fill="currentColor"></use></svg></div>
    <div className="hero-main" id="hero-main">
     <h1 className="hero-title">
      <span className="hero-word hero-word-a"><span>BEYOND</span></span>
      <span className="hero-word hero-word-b"><span>DESIGN.</span></span>
     </h1>
    </div>
    <div className="hero-lower micro">
     <span>AS® — Independent design studio<br /><span className="muted">Made in Argentina — 2026</span></span>
     <span className="hero-lower-mid">Visual identity / Editorial design<br />Packaging / Digital design</span>
     <a href="#manifesto" className="hero-scroll">Scroll to enter <span aria-hidden="true">↓</span></a>
    </div>
   </section>
  </div>
 );
}
