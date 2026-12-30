import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

const { ENV, PUBLIC_SITE_URL, GA_ID, GTM_ID } = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '');
const currentEnv = ENV || 'development';
const isNotProduction = currentEnv !== 'production';
const siteUrl = PUBLIC_SITE_URL || (currentEnv === 'local' ? 'http://localhost:4321' : 'https://kukode.id');

// Integration to generate production caching, security headers, and non-production X-Robots-Tag
function serverHeadersIntegration() {
  return {
    name: 'server-headers-integration',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const fs = await import('fs/promises');
        const path = await import('path');
        const { fileURLToPath } = await import('url');
        const outDir = fileURLToPath(dir);

        // 1. Build _headers (Netlify & Cloudflare Pages)
        let headersContent = `/*
  X-Frame-Options: SAMEORIGIN
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
`;
        if (isNotProduction) {
          headersContent += `  X-Robots-Tag: noindex, nofollow\n`;
        }
        headersContent += `
# Cache static assets aggressively (1 year)
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/image/*
  Cache-Control: public, max-age=31536000, immutable
/css/*
  Cache-Control: public, max-age=31536000, immutable
/js/*
  Cache-Control: public, max-age=31536000, immutable
/vendor/*
  Cache-Control: public, max-age=31536000, immutable
/_astro/*
  Cache-Control: public, max-age=31536000, immutable
/sitemap.xsl
  Content-Type: application/xml; charset=utf-8
`;
        await fs.writeFile(path.join(outDir, '_headers'), headersContent, 'utf-8');

        // Ensure @astrojs/sitemap XML files use relative /sitemap.xsl (works on any domain / preview URL)
        const outFiles = await fs.readdir(outDir);
        for (const file of outFiles) {
          if (/^sitemap(-index|-\d+)?\.xml$/.test(file)) {
            const filePath = path.join(outDir, file);
            const xml = await fs.readFile(filePath, 'utf-8');
            const updated = xml.replace(
              /href="https?:\/\/[^"]+\/sitemap\.xsl"/g,
              'href="/sitemap.xsl"'
            );
            if (updated !== xml) {
              await fs.writeFile(filePath, updated, 'utf-8');
            }
          }
        }

        // 2. Build .htaccess (Apache / cPanel / LiteSpeed)
        let htaccessContent = `<IfModule mod_headers.c>
  Header set X-Frame-Options "SAMEORIGIN"
  Header set X-Content-Type-Options "nosniff"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
  Header set Permissions-Policy "camera=(), microphone=(), geolocation=()"
`;
        if (isNotProduction) {
          htaccessContent += `  Header set X-Robots-Tag "noindex, nofollow"\n`;
        }
        htaccessContent += `
  <FilesMatch "\\.(ico|pdf|flv|jpg|jpeg|png|gif|webp|avif|js|css|swf|woff2|woff|ttf|svg)$">
    Header set Cache-Control "max-age=31536000, public, immutable"
  </FilesMatch>
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType font/woff "access plus 1 year"
  ExpiresByType font/ttf "access plus 1 year"
  ExpiresByType image/webp "access plus 1 year"
  ExpiresByType image/avif "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/svg+xml "access plus 1 year"
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType text/javascript "access plus 1 year"
</IfModule>

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteRule ^artikel/1/?$ /artikel/ [R=301,L]
  RewriteRule ^en/article/1/?$ /en/article/ [R=301,L]
  RewriteRule ^portfolio/1/?$ /portfolio/ [R=301,L]
  RewriteRule ^kategori/1/?$ /kategori/ [R=301,L]
  RewriteRule ^en/category/1/?$ /en/category/ [R=301,L]
  RewriteRule ^penulis/1/?$ /penulis/ [R=301,L]
  RewriteRule ^en/author/1/?$ /en/author/ [R=301,L]
  RewriteRule ^kategori/([^/]+)/1/?$ /kategori/$1/ [R=301,L]
  RewriteRule ^en/category/([^/]+)/1/?$ /en/category/$1/ [R=301,L]
  RewriteRule ^penulis/([^/]+)/1/?$ /penulis/$1/ [R=301,L]
  RewriteRule ^en/author/([^/]+)/1/?$ /en/author/$1/ [R=301,L]
</IfModule>
`;
        // 3. Build _redirects (Cloudflare & Netlify)
        let redirectsContent = `# Pagination redirects (from /1/ back to root canonical URL)
/artikel/1/  /artikel/  301
/artikel/1  /artikel/  301
/en/article/1/  /en/article/  301
/en/article/1  /en/article/  301
/portfolio/1/  /portfolio/  301
/portfolio/1  /portfolio/  301
/kategori/1/  /kategori/  301
/kategori/1  /kategori/  301
/en/category/1/  /en/category/  301
/en/category/1  /en/category/  301
/penulis/1/  /penulis/  301
/penulis/1  /penulis/  301
/en/author/1/  /en/author/  301
/en/author/1  /en/author/  301
/kategori/:category/1/  /kategori/:category/  301
/kategori/:category/1  /kategori/:category/  301
/en/category/:category/1/  /en/category/:category/  301
/en/category/:category/1  /en/category/:category/  301
/penulis/:author/1/  /penulis/:author/  301
/penulis/:author/1  /penulis/:author/  301
/en/author/:author/1/  /en/author/:author/  301
/en/author/:author/1  /en/author/:author/  301

# Legacy SEO redirects: old /id/* -> new Indonesian root /*
/id/  /  301
/id  /  301
/id/article/  /artikel/  301
/id/article/*  /artikel/:splat  301
/id/category/  /kategori/  301
/id/category/*  /kategori/:splat  301
/id/author/  /penulis/  301
/id/author/*  /penulis/:splat  301
/id/categories/  /kategori/  301
/id/*  /:splat  301

# Legacy SEO redirects: old English root URLs -> /en/*
/about/  /en/about/  301
/about  /en/about/  301
/contact/  /en/contact/  301
/contact  /en/contact/  301
/company-profile-website/  /en/company-profile-website/  301
/company-profile-website  /en/company-profile-website/  301
/article/  /en/article/  301
/article/*  /en/article/:splat  301
/category/  /en/category/  301
/category/*  /en/category/:splat  301
/author/  /en/author/  301
/author/*  /en/author/:splat  301
/categories/  /en/category/  301
`;
        await fs.writeFile(path.join(outDir, '_redirects'), redirectsContent, 'utf-8');
      },
    },
  };
}

export default defineConfig({
  redirects: {
    '/artikel/1': '/artikel/',
    '/en/article/1': '/en/article/',
    '/portfolio/1': '/portfolio/',
    '/kategori/1': '/kategori/',
    '/en/category/1': '/en/category/',
    '/penulis/1': '/penulis/',
    '/en/author/1': '/en/author/',
  },
  site: siteUrl,
  server: {
    headers: isNotProduction ? { 'X-Robots-Tag': 'noindex, nofollow' } : {},
  },
  preview: {
    headers: isNotProduction ? { 'X-Robots-Tag': 'noindex, nofollow' } : {},
  },
  vite: {
    define: {
      'import.meta.env.ENV': JSON.stringify(currentEnv),
      'import.meta.env.GA_ID': JSON.stringify(GA_ID || ''),
      'import.meta.env.GTM_ID': JSON.stringify(GTM_ID || ''),
    },
  },
  i18n: {
    defaultLocale: 'id',
    locales: ['id', 'en'],
    routing: {
      prefixDefaultLocale: false,
      redirectToDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      xslURL: '/sitemap.xsl',
      lastmod: new Date(),
      changefreq: 'weekly',
      i18n: {
        defaultLocale: 'id',
        locales: {
          id: 'id-ID',
          en: 'en',
        },
      },
      filter: (page) => {
        if (page.includes('/admin') || page.includes('/404')) return false;
        try {
          const url = new URL(page);
          if (url.pathname.startsWith('/portfolio/') && url.pathname !== '/portfolio/') {
            return false;
          }
        } catch {
          if (page.includes('/portfolio/') && !page.endsWith('/portfolio/')) return false;
        }
        return true;
      },
    }),
    serverHeadersIntegration(),
  ],
});
