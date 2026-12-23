/**
 * The site's own ESLint rule for a drawing's firm lines
 * (`src/components/site/drawings/README.md › Lines`): the firm line's colour classes, `stroke-line`, `fill-line` and
 * their `-strong` forms, are written only as the first argument of
 * `firmPen(...)`. A pen entry made that way is a `FirmPen`, which isn't a
 * string and so can't be given as a `className`: it is drawn with `Shape`,
 * which draws its gold halo. A firm colour written anywhere else would draw
 * a firm line with no halo.
 *
 * It reads every string and template in the code, a JSX attribute's
 * included, and finds the classes as whole words, with or without a variant
 * in front (`ink:stroke-line`), so `stroke-linecap` and `stroke-line-halo`
 * are left alone.
 */
import type {Rule} from 'eslint';

const FIRM_CLASSES = new Set([
  'stroke-line',
  'fill-line',
  'stroke-line-strong',
  'fill-line-strong',
]);

/** The name of the call a firm colour may be written in */
const FIRM_PEN_CALL = 'firmPen';

/** The firm colour classes a string holds, by its whole words */
const firmClassesIn = (text: string) =>
  text
    .split(/\s+/)
    .map(word => word.slice(word.lastIndexOf(':') + 1))
    .filter(word => FIRM_CLASSES.has(word));

type CallExpression = Extract<Rule.Node, {type: 'CallExpression'}>;

/** Whether a node is the first argument of a `firmPen(...)` call */
const isFirmPenPaint = (node: Rule.Node) => {
  if (node.parent?.type !== 'CallExpression') return false;
  const {callee, arguments: callArguments} = node.parent as CallExpression;
  return (
    callee.type === 'Identifier' &&
    callee.name === FIRM_PEN_CALL &&
    callArguments[0] === node
  );
};

export const firmPen: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description:
        "A firm line's colour is written only in firmPen(...), which gives it the gold halo",
    },
    messages: {
      firmPen:
        "{{classes}}: a firm line's colour goes only in firmPen(...) as its first argument, so Shape draws it with the gold halo (`src/components/site/drawings/README.md › Lines`).",
    },
    schema: [],
  },
  create(context) {
    const check = (node: Rule.Node, text: string, owner: Rule.Node) => {
      const classes = firmClassesIn(text);
      if (classes.length === 0 || isFirmPenPaint(owner)) return;
      context.report({
        node,
        messageId: 'firmPen',
        data: {classes: classes.map(name => `\`${name}\``).join(', ')},
      });
    };
    return {
      Literal(node) {
        if (typeof node.value === 'string') check(node, node.value, node);
      },
      TemplateElement(node) {
        const template = node.parent as Rule.Node;
        check(node, node.value.cooked ?? node.value.raw, template);
      },
    };
  },
};
