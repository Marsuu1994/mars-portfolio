import {classNames} from '@/components/ui/classNames';
import type {TableBlock} from '@/content/article';
import {ArticleText} from './ArticleText';

type ArticleTableProps = Pick<TableBlock, 'columns' | 'rows'>;

/** A cell's room, level with its row's first line; the outer cells line up with the text */
const CELL_CLASS = 'py-3 pr-5 align-top last:pr-0 max-phone:pr-3';
/** A cell that names its column or its row, in ink */
const NAME_CLASS = classNames(CELL_CLASS, 'text-left text-ink');

/** A table in an article, as wide as the text, its rows set apart by hairlines. */
export const ArticleTable = ({columns, rows}: ArticleTableProps) => (
  <table
    className={classNames(
      // As wide as the text, its cells sharing their lines
      'my-2 w-full border-collapse',
      // Smaller than the text around it: 15px on desktop, 13px on a phone
      'text-[15px] leading-normal max-phone:text-[13px]',
    )}
  >
    <thead>
      <tr className="border-b border-hairline">
        {columns.map(column => (
          <th
            key={column}
            scope="col"
            className={classNames(NAME_CLASS, 'font-semibold')}
          >
            {column}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map(([name, ...cells]) => (
        <tr key={name} className="border-b border-hairline">
          <th scope="row" className={classNames(NAME_CLASS, 'font-medium')}>
            {name}
          </th>
          {cells.map(cell => (
            <td key={cell} className={CELL_CLASS}>
              <ArticleText text={cell} />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);
