import katex from 'katex';
import {Fragment, useMemo} from 'react';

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

  return <span className={className} dangerouslySetInnerHTML={{__html: html}} />;
}

interface MathTextProps {
  text: string;
  className?: string;
}

export type Segment =
  | {type: 'text'; value: string}
  | {type: 'inline'; value: string}
  | {type: 'display'; value: string};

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

/**
 * Safely renders **bold** and *italic* emphasis inside plain text spans
 * while leaving LaTeX expressions untouched (supports nested math segments via **...$...$...**).
 */
function renderInlineEmphasis(input: string, keyPrefix: string) {
  const nodes: React.ReactNode[] = [];
  // Match **strong** or *em* without crossing newlines
  const regex = /\*\*([^*]+?)\*\*|\*([^*\n]+?)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(input);
  let idx = 0;

  while (match !== null) {
    if (match.index > lastIndex) {
      nodes.push(<Fragment key={`${keyPrefix}-t-${idx}`}>{input.slice(lastIndex, match.index)}</Fragment>);
      idx += 1;
    }
    if (match[1] !== undefined) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-ink">
          {match[1]}
        </strong>
      );
    } else if (match[2] !== undefined) {
      nodes.push(
        <em key={`${keyPrefix}-i-${idx}`} className="italic">
          {match[2]}
        </em>
      );
    }
    idx += 1;
    lastIndex = regex.lastIndex;
    match = regex.exec(input);
  }

  if (lastIndex < input.length) {
    nodes.push(<Fragment key={`${keyPrefix}-e`}>{input.slice(lastIndex)}</Fragment>);
  }

  return nodes;
}

/**
 * Parses **bold** spans that may themselves contain $...$ math (e.g. **$\sigma$-donation**),
 * then splits remaining text into inline/display KaTeX + emphasis tokens.
 */
function renderRichLine(input: string, keyPrefix: string): React.ReactNode[] {
  const boldSplit: Array<{bold: boolean; content: string}> = [];
  const boldRegex = /\*\*([\s\S]+?)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = boldRegex.exec(input);

  while (match !== null) {
    if (match.index > lastIndex) {
      boldSplit.push({bold: false, content: input.slice(lastIndex, match.index)});
    }
    boldSplit.push({bold: true, content: match[1]});
    lastIndex = boldRegex.lastIndex;
    match = boldRegex.exec(input);
  }
  if (lastIndex < input.length) {
    boldSplit.push({bold: false, content: input.slice(lastIndex)});
  }

  return boldSplit.map((chunk, cIdx) => {
    const segs = parseMathSegments(chunk.content);
    const rendered = segs.map((seg, sIdx) => {
      const k = `${keyPrefix}-${cIdx}-${sIdx}`;
      if (seg.type === 'text') {
        return <Fragment key={k}>{renderInlineEmphasis(seg.value, k)}</Fragment>;
      }
      return (
        <MathFormula
          key={k}
          latex={seg.value}
          display={seg.type === 'display'}
          className={seg.type === 'display' ? 'my-2' : 'inline-block align-baseline'}
        />
      );
    });

    if (chunk.bold) {
      return (
        <strong key={`${keyPrefix}-bold-${cIdx}`} className="font-semibold text-ink">
          {rendered}
        </strong>
      );
    }
    return <Fragment key={`${keyPrefix}-frag-${cIdx}`}>{rendered}</Fragment>;
  });
}

export function MathText({text, className = ''}: MathTextProps) {
  const content = useMemo(() => renderRichLine(text, 'mt'), [text]);
  return <span className={className}>{content}</span>;
}
