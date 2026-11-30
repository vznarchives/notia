import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {expect,it} from 'vitest';
import {StudyMath} from '@/components/study-math';
import {repairMathEscapes,repairMathFormatting} from '@/domain/math-formatting';
const render=(text:string)=>renderToStaticMarkup(createElement(StudyMath,{text}));
it('renders the sinusoid derivative when bracket sizing is corrupted',()=>{
 const broken=String.raw`f'(x)=\frac{d}{dx}\left(1+2\sin\!\left(x+\frac{\pi}{6}\right)`+'\u0008'+String.raw`\right)=2\cos\!\left(x+\frac{\pi}{6}\right).`;
 const html=render(`$$${broken}$$`);expect(html).toContain('<mfrac>');expect(html).toContain('cos');expect(html).not.toContain('katex-error');expect(html).not.toContain('\u0008');
});
it('repairs JSON backspace escapes in big delimiter commands',()=>{
 expect(repairMathEscapes('\u0008igl(x\u0008igr)')).toBe(String.raw`\bigl(x\bigr)`);
 expect(render('$'+ '\u0008igl(x\u0008igr)'+'$')).not.toContain('katex-error');
});
it('recovers unmatched sizing without changing the equation or ordinary prose',()=>{
 expect(repairMathFormatting(String.raw`\left(x+\frac{1}{2})`)).toBe(String.raw`(x+\frac{1}{2})`);
 expect(repairMathEscapes('First line\nSecond line\tindented')).toBe('First line\nSecond line\tindented');
 const html=render(String.raw`The crossing is $x=-\frac{\pi}{6}$, so $$f(x)=1+2\sin\left(x+\frac{\pi}{6}\right).$$`);
 expect(html).not.toContain('katex-error');expect(html).toContain('<mfrac>');
});
it('preserves valid matrices, scalable delimiters, units and inequalities',()=>{
 for(const math of [String.raw`\left(\frac{1}{2}\right)`,String.raw`\begin{pmatrix}1&2\\3&4\end{pmatrix}`,String.raw`x\ne1`,String.raw`6\,\mathrm{m}/\mathrm{s}^{2}`])expect(repairMathFormatting(math)).toBe(math);
 expect(repairMathFormatting(String.raw`\unknowncommand{x}`)).toContain(String.raw`\unknowncommand`);
});
