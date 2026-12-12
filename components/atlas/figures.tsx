import { Children, cloneElement, isValidElement, type ReactNode } from 'react';
const captions: Record<string, string[]> = {
  '01': [
    'Game screen',
    'Table 1 · Win rates',
    'Fig. 1 · Real game check',
    'Fig. 2 · All test runs',
    'Fig. 3 · Losses by wave',
    'Fig. 4 · Characters',
    'Fig. 5 · Starting spells',
    'Table 2 · Patch results',
    'Fig. 6 · Wave 7',
    'Table 3 · Patch changes',
  ],
  '02': [
    'Fig. 1 · One purchase',
    'Fig. 2 · Ranger attempts',
    'Table 1 · Win rates',
    'Fig. 3 · Training',
    'Fig. 4 · All test runs',
    'Fig. 5 · Losses by wave',
    'Table 2 · Winning builds',
    'Fig. 6 · Damage',
    'Fig. 7 · Shop purchases',
    'Fig. 8 · Replays',
  ],
};
export function indexFigures(num: string, children: ReactNode) {
  const figures: { label: string; id: string }[] = [];
  const body = Children.map(children, (node) => {
    if (!isValidElement<{ id?: string }>(node) || node.type !== 'figure') return node;
    const label = captions[num]?.[figures.length] ?? 'Figure ' + (figures.length + 1);
    const id = node.props.id ?? 'plate-' + (figures.length + 1);
    figures.push({ id, label });
    return cloneElement(node, { id });
  });
  return { figures, body };
}
