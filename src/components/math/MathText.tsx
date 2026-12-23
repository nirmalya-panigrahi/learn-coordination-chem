import katex from 'katex';
import {useMemo} from 'react';

interface MathFormulaProps {
  latex: string;
  display?: boolean;
  className?: string;
}

/**
 * Safely renders a LaTeX expression via KaTeX with trust disabled.
 */
export function MathFormula({latex, display = false, className = ''}: MathFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return '';
    }
  }, [latex, display]);

  if (!html) {
    return <code className={className}>{latex}</code>;
  }

  if (display) {
    return (
      <div
        className={`katex-block overflow-x-auto ${className}`}
        dangerouslySetInnerHTML={{__html: html}}
      />
    );
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{__html: html}}
    />
  );
}

interface MathTextProps {
  text: string;
  className?: string;
}

type Segment = {type: 'text'; value: string} | {type: 'inline'; value: string} | {type: 'display'; value: string};

/**
 * Parses prose containing $...$ (inline) and $$...$$ (display) KaTeX delimiters.
 */
export function parseMathSegments(input: string): Segment[] {
  const segments: Segment[] = [];
  const regex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(input);

  while (match !== null) {
    if (match.index > lastIndex) {
      segments.push({type: 'text', value: input.slice(lastIndex, match.index)});
    }
    if (match[1] !== undefined) {
      segments.push({type: 'display', value: match[1].trim()});
    } else if (match[2] !== undefined) {
      segments.push({type: 'inline', value: match[2].trim()});
    }
    lastIndex = regex.lastIndex;
    match = regex.exec(input);
  }

  if (lastIndex < input.length) {
    segments.push({type: 'text', value: input.slice(lastIndex)});
  }

  return segments;
}

export function MathText({text, className = ''}: MathTextProps) {
  const segments = useMemo(() => parseMathSegments(text), [text]);

  return (
    <span className={className}>
      {segments.map((seg, i) => {
        if (seg.type === 'text') return <span key={i}>{seg.value}</span>;
        return (
          <MathFormula
            key={i}
            latex={seg.value}
            display={seg.type === 'display'}
            className={seg.type === 'display' ? 'my-2' : 'inline-block align-baseline'}
          />
        );
      })}
    </span>
  );
}
