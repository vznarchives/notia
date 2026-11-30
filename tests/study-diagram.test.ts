import {createElement} from 'react';
import {expect,it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {StudyDiagram} from '@/components/study-diagram';
import {requiresStudyDiagram,studyDiagramSchema,validateStudyDiagram,type StudyDiagram as Diagram} from '@/domain/study-diagram';
export const graph:Diagram={kind:'graph',caption:'Position increases from 0 m at 0 s to 8 m at 4 s.',xLabel:'Time (s)',yLabel:'Position (m)',xMin:0,xMax:4,yMin:0,yMax:10,paths:[{points:[{x:0,y:0},{x:4,y:8}],style:'line',label:''}],circles:[],labels:[]};
it('renders a labelled accessible graph without any executable generated markup',()=>{const html=renderToStaticMarkup(createElement(StudyDiagram,{diagram:graph}));expect(html).toContain('role="img"');expect(html).toContain('Time (s)');expect(html).toContain('Position (m)');expect(html).toContain('polyline');expect(html).toContain(graph.caption);expect(renderToStaticMarkup(createElement(StudyDiagram,{diagram:null}))).toBe('');const unsafe={...graph,labels:[{x:1,y:1,text:'<script>bad()</script>'}]};expect(renderToStaticMarkup(createElement(StudyDiagram,{diagram:unsafe}))).toContain('&lt;script&gt;');});
it('rejects reversed axes, clipped shapes and empty illustrations',()=>{expect(()=>validateStudyDiagram({...graph,xMax:0})).toThrow();expect(()=>validateStudyDiagram({...graph,paths:[{...graph.paths[0],points:[{x:0,y:0},{x:6,y:8}]}]})).toThrow();expect(()=>validateStudyDiagram({...graph,paths:[]})).toThrow();expect(studyDiagramSchema.safeParse({...graph,xMax:Infinity}).success).toBe(false);});
it('keeps circular physics illustrations circular and labels arrows',()=>{const d:Diagram={...graph,kind:'illustration',xMin:-3,xMax:3,yMin:-3,yMax:3,caption:'A ball moves around a circular path. The velocity arrow is tangent to the path.',paths:[{points:[{x:2,y:0},{x:2,y:2}],style:'arrow',label:'v'}],circles:[{x:0,y:0,r:2,filled:false,label:''}],labels:[]};const html=renderToStaticMarkup(createElement(StudyDiagram,{diagram:validateStudyDiagram(d)}));const radii=html.match(/rx="([^"]+)" ry="([^"]+)"/);expect(radii?.[1]).toBe(radii?.[2]);expect(html).toContain('marker-end');expect(html).toContain('not to scale');});

it('requires spatial setup figures but avoids decorative algebra diagrams',()=>{
 for(const prompt of ['Setup A: a block on a table connected over a pulley. Setup B: an Atwood machine.','Two blocks connected by a light string.','A crate slides down an inclined plane.','Read the following graph.'])expect(requiresStudyDiagram(prompt)).toBe(true);
 for(const prompt of ['Differentiate x squared.','State Newton’s third law.','Calculate kinetic energy for a 2 kg object moving at 3 m/s.'])expect(requiresStudyDiagram(prompt)).toBe(false);
});
