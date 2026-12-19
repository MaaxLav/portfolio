import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  base: process.env.PORTFOLIO_BASE_PATH || '/',
});
