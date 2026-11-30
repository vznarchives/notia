import {readableUnitNotation} from "@/domain/unit-notation";
import {repairMathEscapes,repairMathFormatting} from "@/domain/math-formatting";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
/** Completed messages only; raw HTML and remote media are deliberately excluded. */
export function StudyMath({text,inline=false}:{text:string;inline?:boolean}) {
  // Recover common LaTeX commands accidentally emitted as JSON control escapes.
  const repaired=repairMathEscapes(text);
  const compact=repaired.replace(/([,;])\s*\\(?:qquad|quad)\s*(?=[a-zA-Z]\s*\\(?:ne|neq)\b)/g,(_,punctuation:string)=>`${punctuation}\\;`);
  const delimiters=compact.replace(/\\(?:boxed|fbox)\s*(?=\{)/g, "").replace(/\\\[/g,()=>"$$").replace(/\\\]/g,()=>"$$").replace(/\\\(/g,"$").replace(/\\\)/g,"$");
  // AI responses sometimes place display delimiters inside prose. Give each display its own block.
  const readable=delimiters.replace(/(\${1,2})([\s\S]*?)\1/g,(_,delimiter:string,math:string)=>`${delimiter}${repairMathFormatting(readableUnitNotation(math))}${delimiter}`);
  const normalized=readable.replace(/\$\$([\s\S]*?)\$\$/g,(_,math:string)=>`\n\n$$\n${math.trim()}\n$$\n\n`);
  const Wrapper=inline ? "span" : "div";
  return <Wrapper className="notia-study-math"><ReactMarkdown components={inline ? {p:"span"} : undefined} remarkPlugins={[remarkMath]} rehypePlugins={[[rehypeKatex,{trust:false,throwOnError:false,strict:"ignore",maxExpand:500,maxSize:20}]]} skipHtml disallowedElements={["img","a"]} unwrapDisallowed>{normalized}</ReactMarkdown></Wrapper>;
}
