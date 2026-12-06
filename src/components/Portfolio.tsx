import { BrandSymbols } from './BrandSymbols';
import { SiteHeader } from './SiteHeader';
import { Hero } from './sections/Hero';
import { Manifesto } from './sections/Manifesto';
import { Rooms } from './sections/Rooms';
import { WorkIndex } from './sections/WorkIndex';
import { Expertise } from './sections/Expertise';
import { About } from './sections/About';
import { Contact } from './sections/Contact';
import { CaseStudyDialog } from './CaseStudyDialog';
import { ArtworkLightbox } from './ArtworkLightbox';
import { CursorLabel } from './CursorLabel';
import { Loader } from './Loader';
import { MotionController } from './MotionController';

export function Portfolio(){
 return <>
  <BrandSymbols />
  <SiteHeader />
  <main><Hero /><Manifesto /><Rooms /><WorkIndex /><Expertise /><About /><Contact /></main>
  <CaseStudyDialog />
  <ArtworkLightbox />
  <CursorLabel />
  <Loader />
  <MotionController />
 </>;
}
