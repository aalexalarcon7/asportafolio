import Link from 'next/link';
import { projects } from '@/data/site';

/** A typographic catalogue of the show; the cover follows the pointer on hover. */
export function WorkIndex(){
 return (
  <section className="work-index" id="index" aria-label="Índice de proyectos">
   <div className="work-index-head">
    <h2 className="section-title">INDEX<span className="ital">.</span></h2>
    <p className="micro muted">Catálogo de la exposición — {projects.length} proyectos</p>
   </div>
   <ol className="work-index-list">
    {projects.map(p => (
     <li key={p.slug}>
      <Link href={`/works/${p.slug}`} className="work-index-row" data-preview={p.coverImage || ''}>
       <span className="wi-number micro">{p.number}</span>
       <span className="wi-name">{p.name}</span>
       <span className="wi-category micro">{p.categoryShort}</span>
       <span className="wi-arrow" aria-hidden="true">↗</span>
      </Link>
     </li>
    ))}
   </ol>
   <div className="work-index-preview" id="index-preview" aria-hidden="true"><img src={projects[0]?.coverImage} alt="" loading="lazy" decoding="async" /></div>
  </section>
 );
}
