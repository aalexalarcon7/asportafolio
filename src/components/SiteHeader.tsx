export function SiteHeader(){return (<>
 <header className="header" id="header">
  <a href="#home" className="brand" aria-label="AS Design Studio, inicio">as<sup>®</sup></a>
  <span className="header-now micro" id="header-now" aria-hidden="true">Beyond design</span>
  <nav className="nav micro" aria-label="Navegación"><a href="#works">Exhibition</a><a href="#index">Index</a><a href="#expertise">Studio</a><a href="#contact">Contact</a><button type="button" id="replay">↻ Replay</button></nav>
 </header>
 <nav className="progress-rail" id="rail" aria-label="Secciones">
  <a href="#home" data-target="home" aria-label="Inicio"></a><a href="#works" data-target="works" aria-label="Exposición"></a><a href="#index" data-target="index" aria-label="Índice"></a><a href="#expertise" data-target="expertise" aria-label="Especialidades"></a><a href="#about" data-target="about" aria-label="About"></a><a href="#contact" data-target="contact" aria-label="Contacto"></a>
 </nav>
</>);}
