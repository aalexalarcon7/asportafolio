import Image from 'next/image';
import Link from 'next/link';
import { projects } from '@/data/site';

/** The exhibition: one full-screen room per project. The artwork is the room. */
export function Rooms(){
 const total = String(projects.length).padStart(2, '0');
 return (
  <section className="rooms" id="works" aria-label="La exposición: proyectos destacados">
   <header className="rooms-intro">
    <h2 className="rooms-title">THE<br /><span className="ital">exhibition.</span></h2>
    <p className="rooms-lede">{projects.length} salas. Cada proyecto se recorre como una pieza en exposición: primero la obra, después la historia.</p>
   </header>
   {projects.map((project, i) => (
    <div className={`room ${i % 2 ? 'room-mirror' : ''}`} key={project.slug} id={`room-${project.slug}`}>
     <div className="room-stage">
      <span className="room-number" aria-hidden="true">{project.number}</span>
      <article
       className="work-card room-plate"
       data-name={project.name} data-number={project.number} data-type={project.category} data-slug={project.slug}
       data-description={project.description} data-brief={project.brief}
       data-gallery-a={project.gallery?.[0] || project.coverImage || ''} data-gallery-b={project.gallery?.[1] || project.coverImage || ''}
       data-gallery={JSON.stringify(project.gallery || [])}
       role="button" tabIndex={0} aria-label={`Abrir ${project.name}`}
      >
       <div className={`work-art ${project.coverClass}`}>
        {project.coverImage ? <>
         <Image className="work-cover-backdrop" src={project.coverImage} alt="" aria-hidden="true" fill sizes="40vw" />
         <span className="work-cover-foreground"><Image className="work-cover-image" src={project.coverImage} alt={`Portada de ${project.name}`} fill sizes="(max-width: 700px) 100vw, 62vw" /></span>
        </> : <span className="art-large">{project.coverText}</span>}
       </div>
      </article>
      <div className="room-info">
       <span className="room-index micro">Sala {project.number} / {total}</span>
       <h3 className="room-name">{project.name}</h3>
       <p className="room-category micro">{project.category}{project.year ? ` — ${project.year}` : ''}</p>
       <p className="room-description">{project.description}</p>
       <ul className="room-deliverables micro" aria-label="Entregables">{project.deliverables.map(d => <li key={d}>{d}</li>)}</ul>
       <div className="room-actions">
        <button type="button" className="room-open" data-open-project={i}>Explorar proyecto <span aria-hidden="true">↗</span></button>
        <Link href={`/works/${project.slug}`} className="room-link micro">Página completa</Link>
       </div>
      </div>
     </div>
    </div>
   ))}
  </section>
 );
}
