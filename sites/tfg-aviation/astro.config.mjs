import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: {
        en: 'DCX Airport & Airspace Regulations',
        'zh-CN': 'DCX 机场与空域管理规定',
      },
      description:
        'Official Derek County Airport (DCX) and Airspace Management Regulations (DCAA [2026] No. 1).',
      defaultLocale: 'root',
      locales: {
        root: {
          label: 'English',
          lang: 'en',
        },
        'zh-cn': {
          label: '简体中文',
          lang: 'zh-CN',
        },
      },
      customCss: ['./src/styles/custom.css'],
      components: {
        SocialIcons: './src/components/SocialIcons.astro',
        Footer: './src/components/Footer.astro',
      },
      sidebar: [
        {
          label: 'Overview',
          translations: { 'zh-CN': '总览' },
          slug: 'index',
        },
        {
          label: 'Regulations',
          translations: { 'zh-CN': '管理规定正文' },
          items: [
            {
              label: 'Section I. General Provisions & Airport Overview',
              translations: { 'zh-CN': '一、机场基础概况与运行规范' },
              slug: 'section-1-general-provisions',
            },
            {
              label: 'Section II. Operational Compliance & Terminal Directives',
              translations: { 'zh-CN': '二、航站楼公告与通用准则' },
              slug: 'section-2-operational-compliance',
            },
            {
              label: 'Section III. ATC & Radio Communication Protocols',
              translations: { 'zh-CN': '三、空中交通管制与无线电通信规范' },
              slug: 'section-3-atc-communications',
            },
            {
              label: 'Section IV. Runway & Airspace Safety Directives',
              translations: { 'zh-CN': '四、跑道及空域运行细则' },
              slug: 'section-4-runway-and-airspace-safety',
            },
            {
              label: 'Section V. Ground Operations & Airship Mooring',
              translations: { 'zh-CN': '五、地面停放与飞艇停泊管理' },
              slug: 'section-5-ground-and-airship-operations',
            },
            {
              label: 'Section VI. Enforcement, Penalties & Disclaimers',
              translations: { 'zh-CN': '六、监督检查与违规处理' },
              slug: 'section-6-enforcement-and-penalties',
            },
          ],
        },
      ],
    }),
  ],
});
