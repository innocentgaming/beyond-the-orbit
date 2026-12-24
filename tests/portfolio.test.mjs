import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

test('data/projects.ts contains exactly the 7 expected projects and excludes Virtual5/MANDISETU', () => {
  const src = fs.readFileSync(path.join(root, 'data/projects.ts'), 'utf8');
  const expected = [
    'MediLink CARE',
    'MediStock AI',
    'ScamShield AI',
    'BreatheSmart AI',
    'EcoTrack',
    'StadiumGPT',
    'Clarity Legal AI',
  ];

  for (const name of expected) {
    assert.ok(src.includes(`title: '${name}'`), `Missing project: ${name}`);
  }
  assert.ok(!/virtual5/i.test(src), 'Virtual5 must not be included');
  assert.ok(!/mandisetu/i.test(src), 'MANDISETU must not be included');

  const idMatches = src.match(/number: '0[1-7]'/g) ?? [];
  assert.equal(idMatches.length, 7, 'Expected exactly 7 numbered projects');
});

test('app/page.tsx wires hero CTA navigation links to #about and #projects', () => {
  const src = fs.readFileSync(path.join(root, 'app/page.tsx'), 'utf8');
  assert.ok(src.includes('href="#about"'), 'Explore CTA should link to #about');
  assert.ok(src.includes('href="#projects"'), 'Projects CTA should link to #projects');
  assert.ok(src.includes('id="hero"'), 'Hero section anchor #hero must exist');
});

test('ContactSection.tsx includes verified email, links, and honest mailto validation', () => {
  const src = fs.readFileSync(
    path.join(root, 'components/contact/ContactSection.tsx'),
    'utf8'
  );
  assert.ok(src.includes('aadiyadav1706@gmail.com'), 'Missing contact email');
  assert.ok(src.includes('github.com/innocentgaming'), 'Missing GitHub URL');
  assert.ok(src.includes('linkedin.com/in/aditya-yadav-cse17'), 'Missing LinkedIn URL');
  assert.ok(src.includes('mailto:'), 'Contact form should use honest mailto fallback');
});

test('Security headers and ambient audio asset size limits are satisfied', () => {
  const nextConfig = fs.readFileSync(path.join(root, 'next.config.mjs'), 'utf8');
  assert.ok(nextConfig.includes('X-Frame-Options'), 'Missing X-Frame-Options header');
  assert.ok(nextConfig.includes('X-Content-Type-Options'), 'Missing X-Content-Type-Options header');

  const audioPath = path.join(root, 'public/assets/audio/ambient-space.wav');
  assert.ok(fs.existsSync(audioPath), 'Missing ambient space audio file');
  const size = fs.statSync(audioPath).size;
  assert.ok(size < 1.5 * 1024 * 1024, `Ambient audio must be under 1.5 MB (got ${size} bytes)`);
});
