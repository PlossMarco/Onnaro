// Ergänzt app.json um alles, was aus der Umgebung kommt. Die echten AdMob-IDs
// gehören nicht ins Repository — ohne gesetzte Variablen laufen Googles
// offizielle Test-IDs, die immer eine Testanzeige ausliefern und nie Umsatz
// erzeugen. Genau so entwickeln wir, bis das AdMob-Konto steht.
//
// Achtung: Änderungen hier wirken erst nach einem erneuten `npx expo prebuild`,
// weil sie in native Dateien geschrieben werden (AndroidManifest, Info.plist).

const { KOTLIN_VERSION } = require('./plugins/withKotlinVersion');

const TEST_ANDROID_APP_ID = 'ca-app-pub-3940256099942544~3347511713';
const TEST_IOS_APP_ID = 'ca-app-pub-3940256099942544~1458002511';

module.exports = ({ config }) => ({
  ...config,
  plugins: [
    ...(config.plugins ?? []),
    'expo-dev-client',

    // Kotlin 2.3 for the whole build — see plugins/withKotlinVersion.js for
    // why both halves are needed. The version catalog side:
    ['expo-build-properties', { android: { kotlinVersion: KOTLIN_VERSION } }],
    // …and the buildscript classpath side:
    './plugins/withKotlinVersion',
    [
      'react-native-google-mobile-ads',
      {
        androidAppId: process.env.ADMOB_ANDROID_APP_ID || TEST_ANDROID_APP_ID,
        iosAppId: process.env.ADMOB_IOS_APP_ID || TEST_IOS_APP_ID,

        // Hält die Messwerterfassung zurück, bis die Einwilligung vorliegt —
        // in der EU die Voraussetzung dafür, dass vor dem Consent-Dialog
        // nichts an Google fließt.
        delayAppMeasurementInit: true,
        optimizeInitialization: true,
        optimizeAdLoading: true,

        // iOS-Tracking-Abfrage (ATT). Erscheint nur auf iOS und nur, wenn wir
        // personalisierte Anzeigen anfordern.
        userTrackingUsageDescription:
          'Onnaro nutzt diese Kennung, um dir passendere Werbung zu zeigen. ' +
          'Die Anzeigen finanzieren deine kostenlosen Tickets — du kannst ' +
          'ablehnen und bekommst dann unpersonalisierte Werbung.',

        // Googles eigenes SKAdNetwork-Item. Vor einer iOS-Veröffentlichung muss
        // hier die vollständige Partnerliste aus Googles Dokumentation
        // ergänzt werden, sonst bleiben iOS-Erlöse messbar unter Wert.
        skAdNetworkItems: ['cstr6suwn9.skadnetwork'],
      },
    ],
  ],
});
