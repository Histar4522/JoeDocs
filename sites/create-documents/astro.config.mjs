import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'Create Documents in JoeDocs',
      description: 'Learn how to create, configure, and publish documentation sites in JoeDocs.',
      customCss: ['./src/styles/custom.css'],
      components: {
        SocialIcons: './src/components/SocialIcons.astro',
        Footer: './src/components/Footer.astro',
      },
      sidebar: [
        {
          label: 'Guides',
          items: [
            'guides/quick-start',
            'guides/site-manifest',
            'guides/custom-frameworks',
            'guides/deployment-and-giscus',
          ],
        },
      ],
    }),
  ],
});
