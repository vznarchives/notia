import {expect,it} from 'vitest';
import {readableUnitNotation} from '@/domain/unit-notation';
it('shows equivalent speed and acceleration units using a slash',()=>{
 for(const value of [String.raw`m\,s^{-2}`,String.raw`\mathrm{m}\,\mathrm{s}^{-2}`,String.raw`m s^-2`]){expect(readableUnitNotation(value)).toContain('/');expect(readableUnitNotation(value)).toContain('^{2}');expect(readableUnitNotation(value)).not.toContain('-2');}
 expect(readableUnitNotation(String.raw`m s^{-1}`)).toBe(String.raw`m/\mathrm{s}`);
});
it('preserves other exponents and does not silently correct incorrect unit answers',()=>{
 expect(readableUnitNotation(String.raw`m/s^{-2}`)).toBe(String.raw`m/s^{-2}`);expect(readableUnitNotation(String.raw`x^{-2}`)).toBe(String.raw`x^{-2}`);
});
it('renders the clearer notation without breaking grouped LaTeX units',async()=>{
 const {createElement}=await import('react'),{renderToStaticMarkup}=await import('react-dom/server'),{StudyMath}=await import('@/components/study-math');
 for(const text of [String.raw`$6\,\mathrm{m}\,\mathrm{s}^{-2}$`,String.raw`$6\,\mathrm{m\,s^{-2}}$`]){const html=renderToStaticMarkup(createElement(StudyMath,{text}));expect(html).not.toContain('katex-error');expect(html).toContain('<msup>');expect(html).not.toContain('s^{-2}');}
});
