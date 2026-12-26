import { defineHastPlugin } from 'satteri';

/** Gives the images inside an essay several sizes, so a phone never downloads a desktop's file. */
export const responsiveImages = (sizes) =>
  defineHastPlugin({
    name: 'responsive-images',
    element: {
      filter: ['img'],
      visit(node, ctx) {
        // Astro makes the files. An image on another site stays as it is.
        if (/^[a-z]+:/i.test(node.properties?.src ?? '')) return;
        ctx.setProperty(node, 'layout', 'constrained');
        ctx.setProperty(node, 'sizes', sizes);
      },
    },
  });
