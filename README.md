# Dynalsland

A mobile-first Capacitor starter for a Dynamic Island-style Android experience. It includes a web UI prototype for the island, module preferences, appearance controls, and illustrative face/fingerprint animations.

## Run the web app

```sh
npm install
npm run dev
```

## Build and run on Android

Android builds require Android Studio, an installed Android SDK, and JDK 17.

```sh
npm run cap:sync
npx cap open android
```

The Android manifest declares the requested overlay, foreground-service, notification, and biometric permissions. Android still requires runtime permission flows, native service implementation, and platform-specific integration for a real system-wide overlay. The face and fingerprint screens in this starter are visual demos and do not authenticate or unlock the device.

## How to build APK

Go to the **Actions** tab > **Build Dynalsland APK** > **Run workflow**. When the workflow completes, download the APK from **Artifacts**.
