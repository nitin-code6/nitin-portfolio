import { Fragment, type CSSProperties } from 'react';

// Text whose words settle into place one after another as it scrolls into view (see .words in
// globals.css). `from` carries on the count, so an introduction follows its heading.
export default function Words({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(' ').map((word, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="word" style={{ '--i': from + i } as CSSProperties}>{word}</span>
    </Fragment>
  ));
}
