import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: {
        en: "Wayne's TerraFirmaGreg Server Aviation Directives",
        'zh-CN': "Wayne's TerraFirmaGreg 服务器航空管理指令",
      },
      description:
        "Official aviation directives and airport airspace management regulations for Wayne's TerraFirmaGreg Server.",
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
          label: "Wayne's TerraFirmaGreg Server Aviation Directives",
          translations: { 'zh-CN': "Wayne's TerraFirmaGreg 服务器航空管理指令" },
          items: [
            {
              label: 'Overall Rules',
              translations: { 'zh-CN': '通用航空管理总则' },
              items: [
                {
                  label: 'Aviation & Airspace Code',
                  translations: { 'zh-CN': '通用航空与空域运行管理法典' },
                  slug: 'overall-rules',
                },
                {
                  label: 'Practical Exam Standards',
                  translations: { 'zh-CN': '飞行人员实操考核标准' },
                  slug: 'overall-rules/exam-standards',
                },
                {
                  label: 'Pilot License Template',
                  translations: { 'zh-CN': '飞行人员执照凭证格式' },
                  slug: 'overall-rules/license-template',
                },
              ],
            },
            {
              label: 'DCX',
              translations: { 'zh-CN': 'DCX（德雷克县机场）' },
              slug: 'dcx',
            },
            {
              label: 'Other Airports',
              translations: { 'zh-CN': '其他机场' },
              slug: 'other-airports',
            },
          ],
        },
      ],
    }),
  ],
});
