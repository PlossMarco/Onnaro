const { withProjectBuildGradle } = require('@expo/config-plugins');

/**
 * Pins the Kotlin Gradle plugin in android/build.gradle.
 *
 * play-services-ads 25.4 — pulled in by react-native-google-mobile-ads — ships
 * Kotlin 2.3 metadata, which the compiler React Native 0.86 pins (2.1.20)
 * refuses to read. The ads module then fails to compile.
 *
 * Raising `android.kotlinVersion` through expo-build-properties alone is not
 * enough: it only feeds the version catalog, so the stdlib moves to 2.3 while
 * the compiler stays at 2.1 — which breaks more modules than it fixes. The
 * buildscript classpath has to be pinned as well, and that line is generated
 * without a version, hence this plugin.
 *
 * Both places must name the same version. A newer compiler reads older
 * metadata, so the modules built against 2.1 are unaffected.
 */
const KOTLIN_VERSION = '2.3.0';

const UNPINNED = "classpath('org.jetbrains.kotlin:kotlin-gradle-plugin')";

module.exports = function withKotlinVersion(config) {
  return withProjectBuildGradle(config, (config) => {
    if (config.modResults.language !== 'groovy') {
      throw new Error('withKotlinVersion expects a Groovy build.gradle');
    }

    if (!config.modResults.contents.includes(UNPINNED)) {
      // The generated file changed shape — failing here beats shipping a
      // build that silently reverts to the pinned React Native version.
      throw new Error(
        'withKotlinVersion: could not find the unpinned kotlin-gradle-plugin classpath entry',
      );
    }

    config.modResults.contents = config.modResults.contents.replace(
      UNPINNED,
      `classpath('org.jetbrains.kotlin:kotlin-gradle-plugin:${KOTLIN_VERSION}')`,
    );

    return config;
  });
};

module.exports.KOTLIN_VERSION = KOTLIN_VERSION;
