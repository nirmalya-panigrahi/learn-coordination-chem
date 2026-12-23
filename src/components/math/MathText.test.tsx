import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {MathText, parseMathSegments} from '@/src/components/math/MathText';

describe('MathText & parseMathSegments', () => {
  it('splits plain prose, inline math, and display math accurately', () => {
    const segs = parseMathSegments('Gap is $\\Delta_o$ and formula is $$E = h\\nu$$ end.');
    expect(segs).toEqual([
      {type: 'text', value: 'Gap is '},
      {type: 'inline', value: '\\Delta_o'},
      {type: 'text', value: ' and formula is '},
      {type: 'display', value: 'E = h\\nu'},
      {type: 'text', value: ' end.'},
    ]);
  });

  it('handles empty text and unmatched delimiters gracefully (Red Pill)', () => {
    expect(parseMathSegments('')).toEqual([]);
    expect(parseMathSegments('Price is $5 only')).toEqual([{type: 'text', value: 'Price is $5 only'}]);
  });

  it('renders KaTeX markup and inline bold/italic emphasis without raw asterisks', () => {
    const {container} = render(
      <MathText text="Spin-only **$\mu_{\mathrm{so}} = \sqrt{u(u+2)}$** moment in *trans* geometry." />
    );
    expect(container.querySelector('.katex')).not.toBeNull();
    expect(container.querySelector('strong')).not.toBeNull();
    expect(container.querySelector('em')?.textContent).toBe('trans');
    expect(container.textContent).not.toContain('**');
    expect(container.textContent).not.toContain('*');
  });
});
