import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

const base = (process.env.SITE_BASE || '/').replace(/\/?$/, '/');

export default defineConfig({
  base,
  trailingSlash: 'always',
  redirects: {
    '/': `${base}guides/quick-start/`,
    '/es/': `${base}es/guides/quick-start/`,
    '/fr/': `${base}fr/guides/quick-start/`,
    '/ja/': `${base}ja/guides/quick-start/`,
    '/ko/': `${base}ko/guides/quick-start/`,
    '/zh-cn/': `${base}zh-cn/guides/quick-start/`,
    '/zh-tw/': `${base}zh-tw/guides/quick-start/`,
  },
  integrations: [
    starlight({
      title: {
        en: 'Create Documents in JoeDocs',
        es: 'Crear documentos en JoeDocs',
        fr: 'Créer des documents dans JoeDocs',
        ja: 'JoeDocs でドキュメントを作成する',
        ko: 'JoeDocs에서 문서 만들기',
        'zh-CN': '在 JoeDocs 中创建文档',
        'zh-TW': '在 JoeDocs 中建立文件',
      },
      description: 'Learn how to create, configure, and publish documentation sites in JoeDocs.',
      defaultLocale: 'root',
      locales: {
        root: { label: 'English', lang: 'en' },
        es: { label: 'Español', lang: 'es' },
        fr: { label: 'Français', lang: 'fr' },
        ja: { label: '日本語', lang: 'ja' },
        ko: { label: '한국어', lang: 'ko' },
        'zh-cn': { label: '简体中文', lang: 'zh-CN' },
        'zh-tw': { label: '繁體中文', lang: 'zh-TW' },
      },
      customCss: ['./src/styles/custom.css'],
      components: {
        SocialIcons: './src/components/SocialIcons.astro',
        Footer: './src/components/Footer.astro',
      },
      sidebar: [
        {
          label: 'Guides',
          translations: {
            es: 'Guías',
            fr: 'Guides',
            ja: 'ガイド',
            ko: '가이드',
            'zh-CN': '指南',
            'zh-TW': '指南',
          },
          items: [
            {
              label: 'Quick Start',
              translations: {
                es: 'Inicio rápido',
                fr: 'Démarrage rapide',
                ja: 'クイックスタート',
                ko: '빠른 시작',
                'zh-CN': '快速开始',
                'zh-TW': '快速開始',
              },
              slug: 'guides/quick-start',
            },
            {
              label: 'Sub-Site Manifest',
              translations: {
                es: 'Manifiesto de subsitio',
                fr: 'Manifeste de sous-site',
                ja: 'サブサイトマニフェスト',
                ko: '하위 사이트 매니페스트',
                'zh-CN': '子站点清单',
                'zh-TW': '子站點清單',
              },
              slug: 'guides/site-manifest',
            },
            {
              label: 'Custom Frameworks',
              translations: {
                es: 'Frameworks personalizados',
                fr: 'Frameworks personnalisés',
                ja: 'カスタムフレームワーク',
                ko: '커스텀 프레임워크',
                'zh-CN': '自定义框架',
                'zh-TW': '自訂框架',
              },
              slug: 'guides/custom-frameworks',
            },
            {
              label: 'Deployment & Giscus',
              translations: {
                es: 'Despliegue y Giscus',
                fr: 'Déploiement et Giscus',
                ja: 'デプロイと Giscus',
                ko: '배포 및 Giscus',
                'zh-CN': '部署与 Giscus',
                'zh-TW': '部署與 Giscus',
              },
              slug: 'guides/deployment-and-giscus',
            },
          ],
        },
      ],
    }),
  ],
});
