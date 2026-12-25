# TNPSC Master — Android app

Capacitor + React + TypeScript. The web build runs inside an Android WebView and
talks to the Node API in `../server`.

```
src/
  api/                 the data layer (copied from ../mobile/src/api)
  apiClient.ts         the one configured client — base URL, token storage
  theme.ts             brand palette, light and dark
  i18n.ts              bilingual copy for every screen
  components/ui.tsx    Field, buttons, toggles — styled to the prototype
  screens/
    LoginScreen.tsx
    RegisterScreen.tsx
    ConnectedScreen.tsx   placeholder home — proves the chain end to end
android/               generated Capacitor project (checked in, safe to edit)
```

## What works today

Registration, login by email or mobile, logout, session persistence across a
restart, bilingual EN/TA throughout, light/dark, and a signed-in screen showing
live stats, exams and subject question counts from MongoDB. Language and theme
save to the learner's `user_preferences` row, so they follow them to a new
device.

The quiz flow itself is not built yet — that's the next step.

## Running it

You need the API and MongoDB up first (see `../WIRING.md`). Then:

```bash
npm install && npm run dev
```

Open http://localhost:5173. Developing in the browser is the whole reason to
pick Capacitor — the same code that ships in the APK.

## Building the APK

Two things must be set in your shell. **JDK 21 is required** — Capacitor 8
compiles against Java 21, and Android Studio's bundled JBR is 17, which fails
with `invalid source release: 21`.

```bash
export JAVA_HOME="C:/Program Files/Microsoft/jdk-21.0.12.101-hotspot"
export ANDROID_HOME="C:/Users/sarav/AppData/Local/Android/Sdk"
```

Then, from `app/`:

```bash
npm run build && npx cap sync android && cd android && ./gradlew.bat assembleDebug
```

The APK lands at `android/app/build/outputs/apk/debug/app-debug.apk`.

Install it on a connected device or a running emulator:

```bash
"$ANDROID_HOME/platform-tools/adb.exe" install -r android/app/build/outputs/apk/debug/app-debug.apk
```

## Two Android details that are already handled

**`localhost` is the phone, not your laptop.** `apiClient.ts` picks
`http://10.0.2.2:4000` when it detects Android, which is the emulator's alias
for the host machine. On a physical phone over Wi-Fi you need your LAN IP —
set `VITE_API_BASE_URL` in `.env.local` and rebuild:

```
VITE_API_BASE_URL=http://192.168.1.7:4000
```

Then add that IP to `network_security_config.xml` and to `CORS_ORIGIN` in
`server/.env`.

**Cleartext HTTP is blocked on Android 9+.** `android/app/src/main/res/xml/network_security_config.xml`
permits it for `localhost`, `10.0.2.2` and `10.0.3.2` only, and denies it
everywhere else. Once the API is behind HTTPS, delete the `10.0.x.x` entries.

Related: `capacitor.config.ts` sets `androidScheme: 'http'`. Capacitor defaults
to `https`, which would make the app's own origin `https://localhost` and cause
every call to the plain-http dev API to be blocked as mixed content.

## Known gaps

- **API error messages are English only.** The server returns strings like
  "Those details do not match an account", and the app shows them as-is even in
  Tamil. Either the API should return message codes the app translates, or it
  needs an `Accept-Language` header. Worth fixing before release.
- **Fonts load from Google.** `index.css` imports Poppins and Noto Sans Tamil
  over the network, so first launch without signal falls back to the system
  face. Bundle the woff2 files into the APK before release.
- **No offline support.** Every screen needs the network.
- **Debug build only.** A Play Store release needs a signing keystore, which is
  yours to create and guard.
