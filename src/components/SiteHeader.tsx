const chapters = [
 { href: '#home', target: 'home', label: 'Inicio', name: 'Beyond design', note: 'La tarjeta se enciende' },
 { href: '#works', target: 'works', label: 'Exposición', name: 'The exhibition', note: 'Cuatro salas, cuatro proyectos' },
 { href: '#index', target: 'index', label: 'Índice', name: 'Index', note: 'Catálogo de la muestra' },
 { href: '#expertise', target: 'expertise', label: 'Especialidades', name: 'Studio', note: 'Disciplinas y herramientas' },
 { href: '#about', target: 'about', label: 'About', name: 'Behind the design', note: 'La persona detrás de la marca' },
 { href: '#contact', target: 'contact', label: 'Contacto', name: 'Contact', note: 'Empezar un proyecto' },
];

export function SiteHeader(){return (<>
 <header className="header" id="header">
  <a href="#home" className="brand" aria-label="AS Design Studio, inicio">as<sup>®</sup></a>
  <span className="header-now micro" id="header-now" aria-hidden="true">Beyond design</span>
  <div className="header-actions micro">
   <button type="button" id="replay" className="header-replay">↻ Replay</button>
   <button type="button" id="menu-toggle" className="menu-toggle" aria-expanded="false" aria-controls="site-menu">
    <span className="menu-toggle-label">Index</span><span className="menu-toggle-count" aria-hidden="true">06</span>
   </button>
  </div>
 </header>
 <div className="site-menu" id="site-menu" aria-hidden="true" aria-label="Índice del sitio">
  <ol className="site-menu-list">
   {chapters.map((c, i) => (
    <li key={c.href} style={{['--i' as string]: i}}>
     <a href={c.href} className="site-menu-link" data-menu-target={c.target} tabIndex={-1}>
      <span className="smi-number micro">{String(i + 1).padStart(2, '0')}</span>
      <span className="smi-name">{c.name}</span>
      <span className="smi-note micro">{c.note}</span>
     </a>
    </li>
   ))}
  </ol>
  <div className="site-menu-foot micro"><span>AS® Design Studio — Made in Argentina</span><span>Esc para cerrar</span></div>
 </div>
 <nav className="progress-rail" id="rail" aria-label="Secciones">
  {chapters.map(c => <a key={c.href} href={c.href} data-target={c.target} aria-label={c.label}></a>)}
 </nav>
</>);}
