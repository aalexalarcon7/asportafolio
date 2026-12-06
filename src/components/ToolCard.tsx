import type { tools } from '@/data/site';
export function ToolCard({tool,interactive=false}:{tool:(typeof tools)[number],interactive?:boolean}){
 return <div className="tool" tabIndex={interactive?0:undefined} aria-label={interactive?tool.name:undefined}>
  <strong>{tool.name}</strong><span className="tool-initials" aria-hidden="true">{tool.initials}</span>
  <svg className="tool-star" viewBox="0 0 303 99" aria-hidden="true"><use href="#as-star" fill="currentColor" /></svg>
 </div>;
}
