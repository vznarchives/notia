import katex from 'katex';

/** Recover JSON-escaped LaTeX commands without treating ordinary prose as maths. */
export function repairMathEscapes(text:string){
 return text.replace(/\u000crac/g,()=>String.raw`\frac`)
  .replace(/\u0008(egin|ar|oldsymbol|eta|ig(?:g)?[lrm]?|mod)\b/g,(_,tail:string)=>`\\b${tail}`)
  .replace(/\t(ext|imes|heta|au|an)\b/g,(_,tail:string)=>`\\t${tail}`)
  .replace(/\r(ight|ho)\b/g,(_,tail:string)=>`\\r${tail}`);
}

/** Sizing is cosmetic. If it breaks parsing, retain the equation with ordinary delimiters. */
export function repairMathFormatting(math:string){
 const repaired=repairMathEscapes(math);
 const clean=repaired.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'');
 const options={trust:false,strict:'ignore' as const,maxExpand:500,maxSize:20,throwOnError:true,output:'mathml' as const};
 try{katex.renderToString(clean,options);return clean;}catch{
  const ordinary=clean.replace(/\\(?:left|right|middle)\b\s*\.?/g,'').replace(/\\(?:big|Big|bigg|Bigg)[lrm]?\b\s*/g,'');
  if(ordinary===clean)return clean;
  try{katex.renderToString(ordinary,options);return ordinary;}catch{return clean;}
 }
}
