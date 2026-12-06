import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Archivo, Instrument_Serif } from 'next/font/google';
import './globals.css';
import { studio } from '@/data/site';

const archivo = Archivo({ subsets:['latin'], axes:['wdth'], variable:'--font-sans', display:'swap' });
const serif = Instrument_Serif({ subsets:['latin'], weight:'400', style:['normal','italic'], variable:'--font-serif', display:'swap' });

export const metadata: Metadata = {
 title: `${studio.name} — Independent Design Studio`,
 description: 'Portafolio editorial e inmersivo de AS Design Studio. Identidad visual, diseño editorial y experiencias visuales.',
 robots: { index: !studio.isPrelaunch, follow: !studio.isPrelaunch },
 openGraph: {title: 'AS Design Studio', description: 'Creative identity. Visual experimentation. Made in Argentina.', type:'website'},
};
export const viewport: Viewport = { width:'device-width', initialScale:1, themeColor:'#070707' };
export default function RootLayout({children}:{children:ReactNode}){
 return <html lang="es" className={`${archivo.variable} ${serif.variable}`}><body>{children}</body></html>;
}
