# SkillProof AI apps — beta
These companion apps load the existing HTTPS SkillProof AI deployment, rather than embedding a replica or shipping database/AI secrets. Authentication and feature availability are controlled by the server. Internet is required for account features. Public signup and live AI remain subject to current production configuration.

- Android: Android 7.0+; native WebView shell. Run `bash apps/android/build.sh` with JDK 17, Android SDK platform 35 and build-tools 35.0.0. Beta signing key is disposable by default; a future APK must be signed with the same privately stored production key to update in place. File selection works through the OS chooser; some browser-only exports require browser fallback.
- Windows: Windows x64, Electron wrapper; `cd apps/windows`, `npm install`, `npm run build`. The beta installer is unsigned; official stable distribution requires a verified code-signing certificate.
- PWA: use https://skillproof-ai-taupe.vercel.app/install.html. Browser install availability depends on platform and browser. Offline support is restricted to publicly cacheable static assets and an offline fallback, not API responses or private data.
- GitHub Actions builds the Android APK and Windows installer as downloadable artifacts.
