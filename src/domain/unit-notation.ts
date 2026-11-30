/** Equivalent display notation only: m s^-2 becomes m/s^2, never m/s^-2. */
export function readableUnitNotation(math:string){
 return math.replace(/(\\(?:mathrm|text)\{(?:km|cm|mm|m)\}|(?<![A-Za-z\\])(?:km|cm|mm|m))(?:\s|\\[,;!]|\\cdot|~)+(?:\\(?:mathrm|text)\{s\}|s)\s*\^\s*(?:\{[−-]([12])\}|[−-]([12]))/g,(_,unit:string,braced:string,plain:string)=>`${unit}/\\mathrm{s}${(braced||plain)==='2'?'^{2}':''}`);
}
