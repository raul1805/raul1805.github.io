import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

test('a devlog post without one of the languages stops the build', () => {
  const code = "import { build } from 'astro'; await build({ outDir: '.cache/tests/broken/site', cacheDir: '.cache/tests/broken/cache', logLevel: 'error' })";
  const { status, stderr, stdout } = spawnSync(process.execPath, ['--input-type=module', '-e', code], {
    cwd: new URL('../', import.meta.url),
    encoding: 'utf8',
    env: { ...process.env, CARDS: '.cache/tests/broken/cards', DEVLOG: 'tests/devlog-broken' },
  });
  assert.notEqual(status, 0);
  assert.match(stderr + stdout, /"half" has no ro\.md/);
});
