// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PAGES, applyPolicy } from '../scripts/csp.mjs';

const pages = PAGES.filter((page: string) => existsSync(page));

describe('content security policy', () => {
  it.each(pages)('%s carries a current, strict CSP', (page: string) => {
    const html = readFileSync(page, 'utf8');
    expect(applyPolicy(html, page), 'stale CSP — run node scripts/csp.mjs').toBe(html);
    const policy = /Content-Security-Policy" content="([^"]*)"/.exec(html)![1];
    const scriptSrc = policy.split(';').map((d) => d.trim()).find((d) => d.startsWith('script-src'))!;
    expect(scriptSrc).not.toContain('unsafe-inline');
    expect(scriptSrc).not.toContain('unsafe-eval');
    expect(scriptSrc).not.toMatch(/https?:/);
    expect(policy).toContain("object-src 'none'");
    expect(policy).not.toMatch(/img-src[^;]*\shttps:(\s|;|$)/);
  });

  it('runs no third-party script on any page', () => {
    for (const page of pages) {
      const html = readFileSync(page, 'utf8');
      expect(html, page).not.toContain('esm.sh');
      expect(html, page).not.toMatch(/<script[^>]+src="https?:/);
    }
  });

  it('loads the self-hosted Supabase SDK everywhere it is used', () => {
    for (const file of ['assets/auth.js', 'shared/cloud.ts', 'stats/index.html']) {
      const source = readFileSync(file, 'utf8');
      expect(source, file).toContain('/assets/vendor/supabase.js');
      expect(source, file).not.toContain('esm.sh');
    }
    expect(readFileSync('assets/vendor/supabase.js', 'utf8')).toContain('createClient');
  });
});
