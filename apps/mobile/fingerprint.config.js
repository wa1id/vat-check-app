/**
 * Keeps the app version out of the runtime fingerprint, so a JavaScript-only
 * release can bump the version shown in Settings and still ship over the air.
 *
 * @type {import('@expo/fingerprint').Config}
 */
module.exports = {
  sourceSkips: ['ExpoConfigVersions'],
};
