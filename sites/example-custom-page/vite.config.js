import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.SITE_BASE || '/',
  define: {
    __ROOT_BASE__: JSON.stringify(process.env.ROOT_BASE || '/'),
    __SITE_BASE__: JSON.stringify(process.env.SITE_BASE || '/'),
  },
});
