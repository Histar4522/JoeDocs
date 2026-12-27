import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'JoeBank Architecture & Reference',
      description: 'Comprehensive technical guide to JoeBank: double-entry D1 ledger, centralized transaction clearing, merchant payment gateway, mandates, monetary policy, and API surfaces.',
      customCss: ['./src/styles/custom.css'],
      components: {
        SocialIcons: './src/components/SocialIcons.astro',
        Footer: './src/components/Footer.astro',
      },
      sidebar: [
        { label: 'JoeBank Overview', link: '/' },
      ],
    }),
  ],
});
