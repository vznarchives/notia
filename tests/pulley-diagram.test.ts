import {expect,it} from 'vitest';
import {pulleyComparisonDiagram} from '@/domain/pulley-diagram';
it('draws both configurations with continuous strings tangent to each pulley',()=>{
 const d=pulleyComparisonDiagram('Setup A: a 6.0 kg block on a table connects to 2.0 kg. Setup B: an Atwood machine.');
 expect(d).not.toBeNull();expect(d!.labels.map(l=>l.text)).toEqual(expect.arrayContaining(['Setup A','Setup B','6.0 kg','2.0 kg']));
 const string=d!.paths[8].points;
 expect(string[0]).toEqual({x:17,y:5});expect(string[1].x).toBeCloseTo(17);expect(string[1].y).toBeCloseTo(8);
 expect(string.at(-2)!.x).toBeCloseTo(19);expect(string.at(-2)!.y).toBeCloseTo(8);expect(string.at(-1)).toEqual({x:19,y:5});
 expect(d!.caption).not.toMatch(/acceleration|tension|9\.8/);
});
it('handles LaTeX masses and avoids applying a template to unrelated problems',()=>{
 expect(pulleyComparisonDiagram('Setup A: $M=6.0\\,\\mathrm{kg}$ on a table connects to $m=2.0\\,\\mathrm{kg}$. Setup B: Atwood machine.')!.caption).toContain('6.0 kg');
 expect(pulleyComparisonDiagram('Two blocks on an inclined plane.')).toBeNull();
});
