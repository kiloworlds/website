import { Children, cloneElement, isValidElement, type ReactNode } from 'react';
import { indexFigures } from './atlas/figures';
import { Sections } from './atlas/Sections';
import { Island } from './atlas/island';
import { REPORTS } from '@/lib/site';
export interface TocItem {
  id: string;
  label: string;
}
interface PaperShellProps {
  num: string;
  title: ReactNode;
  dek: string;
  meta: { dt: string; dd: string }[];
  cover: ReactNode;
  coverCaption: ReactNode;
  toc: TocItem[];
  children: ReactNode;
}

// Stacked tables retain the column labels on small screens, including before hydration.
function labelTables(nodes: ReactNode, columns: ReactNode[] = []): ReactNode {
  return Children.map(nodes, (node) => {
    if (!isValidElement<{ children?: ReactNode; 'data-label'?: ReactNode }>(node)) return node;
    const { children } = node.props;
    if (typeof node.type !== 'string' || !children) return node;
    if (node.type === 'table') return cloneElement(node, {}, labelTables(children, []));
    if (node.type === 'th') columns.push(children);
    if (node.type === 'tr')
      return cloneElement(
        node,
        {},
        Children.map(children, (cell, i) => {
          if (isValidElement<{ 'data-label'?: ReactNode }>(cell) && cell.type === 'td')
            return cloneElement(cell, { 'data-label': columns[i] });
          return labelTables(cell, columns);
        }),
      );
    return cloneElement(node, {}, labelTables(children, columns));
  });
}

export function PaperShell({
  num,
  title,
  dek,
  meta,
  cover,
  coverCaption,
  toc,
  children,
}: PaperShellProps) {
  const report = REPORTS.find((r) => r.num === num)!;
  const { figures, body } = indexFigures(num, children);
  return (
    <main id="main" className="pf-paper">
      <div className="pf-title">
        <div>
          <a href="/research">← Research</a> &nbsp; / &nbsp; Report {num} &nbsp; / &nbsp;{' '}
          {report.when}
        </div>
        <h1>{title}</h1>
        <Island edition={Number(num)} />
      </div>
      <div className="pf-brief">
        <div>
          <p>{dek}</p>
          <dl>
            {meta.map(({ dt, dd }) => (
              <div key={dt}>
                <dt>{dt}</dt>
                <dd>{dd}</dd>
              </div>
            ))}
          </dl>
        </div>
        <figure>
          {cover}
          <figcaption>{coverCaption}</figcaption>
        </figure>
      </div>
      <div className="pf-reading">
        <Sections toc={toc} figures={figures} />
        <article>{labelTables(body)}</article>
      </div>
    </main>
  );
}
