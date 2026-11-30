// Supply the existing EAS project ID in the build/update environment.
module.exports = ({ config }) => {
  // 1.0.7 changes Android's native back configuration. Never publish it to an
  // older runtime: an OTA update cannot change the installed Android manifest.
  const otaVersion = process.env.CAREBORA_OTA_APP_VERSION;
  if (otaVersion && otaVersion !== config.version) {
    throw new Error("This release requires the matching native app version");
  }
  const projectId = process.env.EAS_PROJECT_ID || config.extra?.eas?.projectId;
  return {
    ...config,
    ...(otaVersion ? { version: otaVersion } : {}),
    runtimeVersion: { policy: "appVersion" },
    updates: {
      ...config.updates,
      enabled: Boolean(projectId),
      ...(projectId ? { url: `https://u.expo.dev/${projectId}` } : {}),
      checkAutomatically: "ON_LOAD",
      fallbackToCacheTimeout: 0,
    },
    extra: {
      ...config.extra,
      ...(projectId ? { eas: { ...config.extra?.eas, projectId } } : {}),
    },
    android: {
      ...config.android,
      ...(process.env.GOOGLE_SERVICES_JSON ? { googleServicesFile: process.env.GOOGLE_SERVICES_JSON } : {}),
    },
  };
};
