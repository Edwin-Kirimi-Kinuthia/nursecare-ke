const { test } = require('node:test');
const assert = require('node:assert/strict');
const config = require('../app.json').expo;
const resolve = require('../app.config.js');
const { setPredictiveBackGesture } = require('@expo/config-plugins/build/android/PredictiveBackGesture');
test('release manifest routes Android back to React Native', () => {
  const resolved = resolve({ config });
  const manifest = { manifest: { application: [{ $: { 'android:name': '.MainApplication' } }] } };
  setPredictiveBackGesture(resolved, manifest);
  assert.equal(manifest.manifest.application[0].$['android:enableOnBackInvokedCallback'], 'false');
  assert.equal(resolved.version, require('../package.json').version);
});
test('native back fix cannot be sent to older APK runtimes', () => {
  const original = process.env.CAREBORA_OTA_APP_VERSION;
  try {
    for (const version of ['1.0.5', '1.0.6']) {
      process.env.CAREBORA_OTA_APP_VERSION = version;
      assert.throws(() => resolve({ config }), /matching native app version/);
    }
  } finally {
    if (original === undefined) delete process.env.CAREBORA_OTA_APP_VERSION;
    else process.env.CAREBORA_OTA_APP_VERSION = original;
  }
});
