import { satteri } from '@astrojs/markdown-satteri';
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';

export default defineConfig({
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  markdown: {
    processor: satteri({ features: { attributes: true, smartPunctuation: false } }),
  },
  integrations: [
    starlight({
      title: 'Joe Universe Trading Laws',
      description: 'The official Joe Universe Trading Laws (JUTL v1.0).',
      customCss: ['./src/styles/custom.css'],
      components: {
        SocialIcons: './src/components/SocialIcons.astro',
        Footer: './src/components/Footer.astro',
      },
      sidebar: [
        { label: 'Overview', slug: 'index' },
        {
          label: 'Chapters',
          items: [
            { label: 'I. General Provisions', slug: 'chapter-i' },
            { label: 'II. Securities and Market Operations', slug: 'chapter-ii' },
            { label: 'III. Corporate and Commercial Operations', slug: 'chapter-iii' },
            { label: 'IV. Banking and Monetary Operations', slug: 'chapter-iv' },
            { label: 'V. Taxation and Redistribution', slug: 'chapter-v' },
            { label: 'VI. Government and Administrative Operations', slug: 'chapter-vi' },
            { label: 'VII. Financial Enforcement Procedures', slug: 'chapter-vii' },
          ],
        },
      ],
    }),
  ],
});
