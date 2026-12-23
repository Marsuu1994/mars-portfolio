/**
 * The site's own ESLint rule for
 * `AGENTS.md › Coding Conventions › General › Destructure`: when two or more
 * properties of one of the site's own data objects are read, the reads are
 * destructured instead of repeating `item.a`, `item.b`.
 *
 * An object counts as the site's own when its type is declared in the
 * repository: an interface or type of ours, or an object literal we wrote.
 * The rule leaves alone:
 *
 * - objects whose type comes from TypeScript's own libraries or a package
 *   (`window`, `document`, a `DOMRect`, a `CSSStyleDeclaration`, an array, a
 *   string): many of them are live, and destructuring would read each value
 *   once, at a different moment from the reads it replaces;
 * - enums, declared here or imported, and constant groups named in capitals
 *   (`Theme.Paper`, `SHAPE.wobble`), which are read by their full name on
 *   purpose;
 * - a namespace import (`import * as paths`);
 * - a variable assigned again after its declaration;
 * - a read the declared type doesn't have, which only type narrowing allows
 *   (`shape.radius` once `shape.kind === 'circle'`): destructuring before the
 *   check would lose it;
 * - a method call, an assignment to a property, and a computed read (`item[key]`).
 *
 * It needs type information, so the config that turns it on also sets
 * `parserOptions.projectService`.
 */
import type {Rule, Scope} from 'eslint';
import ts from 'typescript';

const CAPITALS = /^[A-Z][A-Z0-9_]*$/;
const MIN_PROPERTIES = 2;

type MemberExpression = Extract<Rule.Node, {type: 'MemberExpression'}>;

/** What typescript-eslint's parser adds to `sourceCode.parserServices` */
interface ParserServices {
  program: ts.Program;
  esTreeNodeToTSNodeMap: {get: (node: Rule.Node) => ts.Node};
}

const parserServicesOf = (context: Rule.RuleContext) => {
  const services = context.sourceCode.parserServices as
    Partial<ParserServices> | undefined;
  if (!services?.program || !services.esTreeNodeToTSNodeMap) {
    throw new Error(
      'destructure-data needs type information: set parserOptions.projectService',
    );
  }
  return services as ParserServices;
};

/** Whether a declaration lives in the repository, not in a library or a package */
const isOurs = (program: ts.Program, declaration: ts.Declaration) => {
  const file = declaration.getSourceFile();
  return (
    !program.isSourceFileDefaultLibrary(file) &&
    !program.isSourceFileFromExternalLibrary(file) &&
    !file.fileName.includes('/node_modules/')
  );
};

/** Whether a type is one of the site's own data objects */
const isOwnData = (program: ts.Program, type: ts.Type): boolean => {
  if (type.isUnion() || type.isIntersection()) {
    return type.types.every(member => isOwnData(program, member));
  }
  const symbol = type.aliasSymbol ?? type.getSymbol();
  if (!symbol?.declarations?.length) return false;
  return symbol.declarations.every(declaration => isOurs(program, declaration));
};

/**
 * The member expression a reference reads, when it is a plain read of
 * `variable.property`: not computed, not a method call, not written to.
 */
const plainRead = (identifier: Rule.Node): MemberExpression | null => {
  const {parent: member} = identifier;
  if (member?.type !== 'MemberExpression') return null;
  if (member.object !== identifier || member.computed) return null;
  const {parent: user} = member;
  switch (user?.type) {
    case 'CallExpression':
      return user.callee === member ? null : member;
    case 'AssignmentExpression':
      return user.left === member ? null : member;
    case 'UpdateExpression':
      return null;
    case 'UnaryExpression':
      return user.operator === 'delete' ? null : member;
    default:
      return member;
  }
};

const isNamespaceImport = (variable: Scope.Variable) =>
  variable.defs.some(
    definition =>
      definition.type === 'ImportBinding' &&
      definition.node.type === 'ImportNamespaceSpecifier',
  );

const isAssignedAgain = (variable: Scope.Variable) =>
  variable.references.some(reference => reference.isWrite() && !reference.init);

export const destructureData: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Destructure two or more properties read from one of the site’s own data objects',
    },
    schema: [],
    messages: {
      destructure:
        '`{{name}}` is read for {{properties}}: destructure them (`AGENTS.md › Coding Conventions › General`).',
    },
  },
  create: context => {
    const {program, esTreeNodeToTSNodeMap} = parserServicesOf(context);
    const checker = program.getTypeChecker();

    /** Whether a name is an enum, declared here or imported */
    const isEnum = (name: ts.Node) => {
      const symbol = checker.getSymbolAtLocation(name);
      if (!symbol) return false;
      const target =
        symbol.flags & ts.SymbolFlags.Alias
          ? checker.getAliasedSymbol(symbol)
          : symbol;
      return Boolean(target.flags & ts.SymbolFlags.Enum);
    };

    const checkVariable = (variable: Scope.Variable) => {
      const [definition] = variable.defs;
      if (!definition || CAPITALS.test(variable.name)) return;
      if (isNamespaceImport(variable) || isAssignedAgain(variable)) return;

      const declaration = esTreeNodeToTSNodeMap.get(
        definition.name as Rule.Node,
      );
      if (isEnum(declaration)) return;
      const declaredType = checker.getNonNullableType(
        checker.getTypeAtLocation(declaration),
      );
      if (!isOwnData(program, declaredType)) return;

      const reads = new Map<string, MemberExpression>();
      for (const reference of variable.references) {
        const member = plainRead(reference.identifier as Rule.Node);
        if (member?.property.type !== 'Identifier') continue;
        const {name} = member.property;
        // A property only narrowing allows: destructuring would lose it.
        if (!checker.getPropertyOfType(declaredType, name)) continue;
        if (!reads.has(name)) reads.set(name, member);
      }
      if (reads.size < MIN_PROPERTIES) return;

      const [firstRead] = reads.values();
      context.report({
        node: firstRead,
        messageId: 'destructure',
        data: {
          name: variable.name,
          properties: [...reads.keys()].map(name => `\`${name}\``).join(', '),
        },
      });
    };

    return {
      'Program:exit': () => {
        for (const scope of context.sourceCode.scopeManager.scopes) {
          scope.variables.forEach(checkVariable);
        }
      },
    };
  },
};
