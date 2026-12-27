import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'JoeBank User Manual',
      description: 'A complete member and company guide to using JoeBank: balances, transfers, bills, subscriptions, deposits, loans, payroll, and rates.',
      customCss: ['./src/styles/custom.css'],
      components: {
        SocialIcons: './src/components/SocialIcons.astro',
        Footer: './src/components/Footer.astro',
      },
      sidebar: [
        { label: 'Overview', link: '/' },
        {
          label: 'Using JoeBank',
          items: [
            { label: 'Balances & Accounts', slug: 'balances-and-accounts' },
            { label: 'Transfers, Wires & Bills', slug: 'transfers-and-bills' },
            { label: 'Payments & Subscriptions', slug: 'payments-and-subscriptions' },
          ],
        },
        {
          label: 'Business & Economy',
          items: [
            { label: 'Companies & Payroll', slug: 'companies-and-payroll' },
            { label: 'Rates, Deposits & Loans', slug: 'rates-deposits-and-loans' },
            { label: 'Taxes, Assistance & Rules', slug: 'taxes-and-safety' },
          ],
        },
        {
          label: 'Developers',
          items: [
            { label: 'API Overview', slug: 'developer-api' },
            { label: 'Authentication & Scopes', slug: 'developer-api/authentication' },
            { label: 'Transaction Core API', slug: 'developer-api/core-api' },
            { label: 'Payment Gateway & Billing', slug: 'developer-api/payment-gateway' },
            { label: 'Webhooks & Verification', slug: 'developer-api/webhooks' },
            { label: 'Company API & Error Codes', slug: 'developer-api/company-and-errors' },
          ],
        },
      ],
    }),
  ],
});
