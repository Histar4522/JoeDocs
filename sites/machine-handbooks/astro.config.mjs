import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'Machine Handbooks',
      description: 'Machine handbooks, specifications, and reference manuals.',
      customCss: ['./src/styles/custom.css'],
      components: {
        SocialIcons: './src/components/SocialIcons.astro',
        Footer: './src/components/Footer.astro',
      },
      sidebar: [
        { label: 'Overview', slug: 'index' },
        { label: 'Crucible Alloying', slug: 'crucible-alloying' },
      ],
    }),
  ],
});
