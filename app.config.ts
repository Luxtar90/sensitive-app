import type { ConfigContext, ExpoConfig } from 'expo/config';

/** Provisional until the owner of this identifier is confirmed. */
const bundleId = 'com.luxtarlabs.sensitive';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name ?? 'sensitive-app',
  slug: config.slug ?? 'sensitive-app',
  ios: {
    ...config.ios,
    bundleIdentifier: bundleId,
  },
  android: {
    ...config.android,
    package: bundleId,
  },
});
