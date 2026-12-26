import { defineMdastPlugin } from 'satteri';
import temml from 'temml';

/** Temml writes MathML, which browsers draw themselves. A formula it cannot parse stops the build. */
const toMathML = (value, displayMode) => ({
  type: 'html',
  value: temml.renderToString(value, { displayMode, throwOnError: true }),
});

/** Turns `$…$` and `$$…$$` into MathML at build time, so the page ships no script or math font. */
export const mathml = defineMdastPlugin({
  name: 'mathml',
  inlineMath(node, ctx) {
    ctx.replaceNode(node, toMathML(node.value, false));
  },
  math(node, ctx) {
    ctx.replaceNode(node, toMathML(node.value, true));
  },
});
