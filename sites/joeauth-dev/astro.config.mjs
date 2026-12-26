import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'JoeAuth Developer Document',
      description: 'OAuth 2.0 + PKCE, OIDC, Developer Account Control API, cross-app delegation, and webhook verification for JoeAuth.',
      customCss: ['./src/styles/custom.css'],
      components: {
        SocialIcons: './src/components/SocialIcons.astro',
        Footer: './src/components/Footer.astro',
      },
      sidebar: [
        { label: 'Overview', link: '/' },
        {
          label: 'Reference & Guides',
          items: [
            'oauth-oidc-reference',
            'reauth-api',
            'dev-control-api',
            'cross-app-delegation',
            'webhooks-and-verification',
            'framework-presets',
          ],
        },
      ],
    }),
  ],
});
