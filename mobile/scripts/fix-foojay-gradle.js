/**
 * React Native 0.85 pins foojay-resolver 0.5.0, which crashes on Gradle 9
 * (IBM_SEMERU removed). Bump to 1.0.0 after install / before Android builds.
 */
const fs = require('fs');
const path = require('path');

const target = path.join(
  __dirname,
  '..',
  'node_modules',
  '@react-native',
  'gradle-plugin',
  'settings.gradle.kts',
);

if (!fs.existsSync(target)) {
  console.warn('[fix-foojay] skip — file not found:', target);
  process.exit(0);
}

const before = fs.readFileSync(target, 'utf8');
const after = before.replace(
  /id\("org\.gradle\.toolchains\.foojay-resolver-convention"\)\.version\("0\.[^"]+"\)/,
  'id("org.gradle.toolchains.foojay-resolver-convention").version("1.0.0")',
);

if (before === after) {
  if (before.includes('version("1.0.0")')) {
    console.log('[fix-foojay] already on 1.0.0');
  } else {
    console.warn('[fix-foojay] pattern not found — check settings.gradle.kts manually');
  }
  process.exit(0);
}

fs.writeFileSync(target, after);
console.log('[fix-foojay] bumped foojay-resolver-convention → 1.0.0');
