// Test builds (APP_VARIANT=preview) get their own app ID and name, so they install
// next to the store app and are signed with the test-only key in credentials/.
module.exports = ({ config }) => {
  if (process.env.APP_VARIANT !== 'preview') return config;
  return {
    ...config,
    name: 'Tradeway (test)',
    ios: { ...config.ios, bundleIdentifier: 'io.munchspace.tradeway.preview' },
    android: { ...config.android, package: 'io.munchspace.tradeway.preview' },
  };
};

