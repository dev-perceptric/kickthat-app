/**
 * Finds every piece of text the app can show, straight from the code.
 *   node scripts/words.mjs            lists text with no Vietnamese yet, as JSON
 *   node scripts/words.mjs --unused   lists translations that no text uses
 * Changing parts become {0}, {1}. A number is {0n}, so "{0n} days" can't match a name.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const ROOT = path.resolve(import.meta.dirname, '..');
/** Attributes and fields that are shown or read aloud. Short lowercase words only count here. */
const SHOWN = new Set(['label', 'title', 'detail', 'text', 'placeholder', 'accessibilityLabel', 'accessibilityHint', 'one', 'many', 'dayWord', 'unit', 'tap', 'body', 'subtitle', 'message', 'dialogTitle', 'line', 'value', 'how', 'name', 'promptMessage']);
const SKIP_FILES = /src\/(i18n|theme)\/|\.d\.ts$|src\/data\/verses|src\/lib\/crisis/;
const SKIP_CALLS = /^(useApp|require|requireOptionalNativeModule|router\.(push|navigate|replace|dismissTo)|StyleSheet\.create|console\.\w+|rpc|execAsync|runAsync|getAllAsync|getFirstAsync)$/;
const SKIP_ATTRIBUTES = new Set(['name', 'kind', 'icon', 'tint', 'variant', 'color', 'style', 'accessibilityRole', 'weight', 'keyboardType', 'autoCapitalize', 'href', 'key']);

const config = ts.parseJsonConfigFileContent(ts.readConfigFile(path.join(ROOT, 'tsconfig.json'), ts.sys.readFile).config, ts.sys, ROOT);
const program = ts.createProgram(config.fileNames, { ...config.options, noEmit: true });
const checker = program.getTypeChecker();

const isNumber = (node) => {
  const type = checker.getTypeAtLocation(node);
  const parts = type.isUnion() ? type.types : [type];
  return parts.every((part) => (part.flags & ts.TypeFlags.NumberLike) !== 0);
};

const clean = (text) => text.replace(/\s+/g, ' ').trim();
const hasWords = (text) => /\p{L}{2}/u.test(text.replace(/\{\d+n?\}/g, ''));
const isProse = (text) => hasWords(text) && !/^[a-z]+(\.[\w-]+)+$|^[\w-]*[/:_#][\w/:.#?=&[\]()-]*$|^(SELECT|INSERT|UPDATE|DELETE|CREATE|PRAGMA)\b/.test(text) && (/^["“…¿]?\p{Lu}[\p{Ll}'’ ]/u.test(text) || /\p{L}+ +\S*\p{L}/u.test(text));

/** @returns {Map<string, Set<string>>} each text with the files that use it */
export const findWords = () => {
  const found = new Map();
  const add = (text, file) => {
    const key = clean(text);
    if (!hasWords(key)) return;
    if (!found.has(key)) found.set(key, new Set());
    found.get(key).add(path.relative(ROOT, file));
  };

  for (const source of program.getSourceFiles()) {
    const file = source.fileName;
    if (!file.includes('/src/') || file.includes('node_modules') || SKIP_FILES.test(file)) continue;

    const template = (node) => node.templateSpans.reduce((text, span, index) => `${text}{${index}${isNumber(span.expression) ? 'n' : ''}}${span.literal.text}`, node.head.text);

    const visit = (node, shown) => {
      if (ts.isImportDeclaration(node) || ts.isTypeNode(node) || ts.isTypeAliasDeclaration(node) || ts.isExportDeclaration(node)) return;
      if (ts.isCallExpression(node) && SKIP_CALLS.test(node.expression.getText(source))) {
        node.arguments.forEach((argument) => !ts.isStringLiteralLike(argument) && !ts.isObjectLiteralExpression(argument) && !ts.isTemplateExpression(argument) && visit(argument, false));
        return;
      }
      // Comparisons such as `goal === 'quit'` are never shown.
      if (ts.isBinaryExpression(node) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken].includes(node.operatorToken.kind)) return;
      if (ts.isJsxAttribute(node)) {
        const name = node.name.getText(source);
        if (SKIP_ATTRIBUTES.has(name) || !node.initializer) return;
        visit(node.initializer, SHOWN.has(name));
        return;
      }
      if (ts.isPropertyAssignment(node)) {
        visit(node.initializer, SHOWN.has(node.name.getText(source)));
        return;
      }
      if (ts.isJsxElement(node) && node.children.some((child) => ts.isJsxText(child) && clean(child.text))) {
        const plain = node.children.every((child) => ts.isJsxText(child) || ts.isJsxExpression(child));
        if (plain) {
          let index = 0;
          add(node.children.map((child) => (ts.isJsxText(child) ? child.text : child.expression ? `{${index++}${isNumber(child.expression) ? 'n' : ''}}` : '')).join(''), file);
        } else {
          node.children.forEach((child) => ts.isJsxText(child) && add(child.text, file));
        }
      }
      if (ts.isTemplateExpression(node)) {
        const text = template(node);
        if (isProse(text.replace(/\{\d+n?\}/g, 'Xx')) && /\p{L}/u.test(text.replace(/\{\d+n?\}/g, ''))) add(text, file);
        node.templateSpans.forEach((span) => visit(span.expression, true));
        return;
      }
      if (ts.isStringLiteralLike(node) && (isProse(node.text) || (shown && hasWords(node.text)))) add(node.text, file);
      const passes = ts.isConditionalExpression(node) || ts.isParenthesizedExpression(node) || ts.isJsxExpression(node) || ts.isBinaryExpression(node) || ts.isArrayLiteralExpression(node);
      ts.forEachChild(node, (child) => visit(child, (passes && shown) || ts.isJsxExpression(node)));
    };
    visit(source, false);
  }
  return found;
};

const read = (file) => JSON.parse(readFileSync(path.join(ROOT, file), 'utf8'));
export const readTranslations = () => read('src/i18n/vi.json');
/** Names, codes and settings the finder picks up that nobody reads. */
export const readIgnored = () => new Set(read('scripts/words-ignore.json'));

if (process.argv[1] === import.meta.filename) {
  const found = findWords();
  const done = readTranslations();
  const ignored = readIgnored();
  const unused = process.argv.includes('--unused');
  const list = unused ? Object.keys(done).filter((key) => !found.has(key)) : [...found].filter(([key]) => !(key in done) && !ignored.has(key)).map(([key, files]) => [key, [...files].join(' ')]);
  console.log(JSON.stringify(list, null, 1));
}
