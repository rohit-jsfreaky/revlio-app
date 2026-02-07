# Revlio Expo App Setup

This guide shows how to run the Expo app, configure the API base URL, and connect from a physical device.

## 1) Install dependencies

From `revlio-app`:

```bash
npm install
```

## 2) Configure the API base URL

Create `revlio-app/.env` with the correct API URL:

```bash
EXPO_PUBLIC_API_URL=http://localhost:3000
```

### Common values

- **Web app running locally on your machine** (iOS simulator):
  - `EXPO_PUBLIC_API_URL=http://localhost:3000`
- **Android emulator**:
  - `EXPO_PUBLIC_API_URL=http://10.0.2.2:3000`
- **Physical device (recommended)**:
  - `EXPO_PUBLIC_API_URL=http://<YOUR_LAN_IP>:3000`

To find your LAN IP on Windows:

```bash
ipconfig
```

Look for your Wi‑Fi or Ethernet IPv4 address (example: `192.168.1.24`).

After changing `.env`, restart Expo (`npm run start`).

## 3) Start the web API (backend)

From the repo root (web app):

```bash
npm run dev
```

This starts the API at `http://localhost:3000`.

### Important for Google auth on a physical device

Google OAuth **does not allow private IPs** (like `10.x.x.x` or `192.168.x.x`) in **Authorized redirect URIs**.
That’s why Google shows the error in your screenshot.

To make Google login work on a physical device, you must use a **public domain** (best via a tunnel).

#### Recommended solution (tunnel)
Use a tunnel such as **Cloudflare Tunnel** or **ngrok** to expose your local server with a public HTTPS domain.

Example with ngrok:
```bash
ngrok http 3000
```

Example with Cloudflare Tunnel:
```bash
cloudflared tunnel --url http://localhost:3000
```

You’ll get a public URL like:
```
https://your-tunnel-domain.ngrok-free.app
```

#### Set these backend envs
- Keep web app on localhost:
  - `APP_URL=http://localhost:3000`
- Use a **separate** mobile app URL for Google OAuth:
  - `MOBILE_APP_URL=https://your-tunnel-domain.ngrok-free.app`

Restart the Next.js server after changing `.env`.

You can still keep the Expo API base URL as your LAN IP (fast local calls):
- `EXPO_PUBLIC_API_URL=http://<YOUR_LAN_IP>:3000`

The mobile Google flow only needs the tunnel for the **OAuth callback**, not for all API calls.

#### Update Google OAuth Authorized Redirect URIs
Add these:
- `http://localhost:3000/api/auth/google/callback` (web local)
- `https://your-tunnel-domain.ngrok-free.app/api/auth/mobile/google/callback` (mobile)

You **cannot** use `http://<LAN_IP>:3000/...` in Google Cloud Console.

#### Optional: use a real dev domain instead of a tunnel
If you have a real domain (e.g. `dev.myapp.com`), you can point it to your local server using Cloudflare Tunnel and use:
- `MOBILE_APP_URL=https://dev.myapp.com`

## 4) Start the Expo app

From `revlio-app`:

```bash
npm run start
```

Then:

- Press `i` for iOS simulator (Mac only)
- Press `a` for Android emulator
- Or scan the QR in Expo Go on a physical device

## 5) Physical device tips

- Your phone and computer must be on the **same Wi‑Fi network**.
- Use the **LAN IP** for `EXPO_PUBLIC_API_URL` (not `localhost`).
- If the phone cannot reach your API:
  - Check Windows Firewall or any antivirus firewall rules.
  - Make sure port `3000` is allowed inbound.
  - Verify you can open `http://<LAN_IP>:3000` in the phone browser.

## 6) Notes about Google login

Google login now uses **deep links** and returns a JWT directly to the app (no browser-only cookies). The app stores the token securely using `expo-secure-store`. The mobile flow uses `/api/auth/mobile/google/*` endpoints, which are separate from the web flow.

If something fails:
- Confirm your `APP_URL` is reachable from the phone browser.
- Confirm the redirect URI in Google Cloud Console matches your `APP_URL`.

## 7) Files added for onboarding & auth flow

- `app/(auth)/sign-in.tsx`
- `app/(auth)/sign-up.tsx`
- `app/(auth)/verify-email.tsx`
- `app/(auth)/forgot-password.tsx`
- `app/(auth)/reset-password.tsx`
- `app/(app)/onboarding.tsx`
- `app/(app)/index.tsx` (dummy dashboard)
- `app/auth-callback.tsx` (deep link handler)
- `hooks/useGoogleAuth.ts`
- `lib/auth-token.ts`

## 8) Nativewind

Nativewind is already configured in:

- `tailwind.config.js`
- `babel.config.js`
- `metro.config.js`
- `global.css`

You can use `className` on React Native components immediately.

## 9) Keyboard Controller (important)

We use `react-native-keyboard-controller` for better keyboard handling on iOS and Android.

- It **does not work inside Expo Go**.
- You need a **development build** (or EAS build) to test it.

Reference: Expo docs for Keyboard Controller.

## 10) UI library, drawer, sheets, and caching

We use:
- `react-native-paper` for UI primitives (Appbar, Drawer, Cards).
- `@gorhom/bottom-sheet` for sheet / modal behavior.
- `@tanstack/react-query` for API caching and request orchestration.
- `expo-router/drawer` + `@react-navigation/drawer` for the sidebar layout.

Notes:
- Bottom sheet requires `react-native-gesture-handler` and `react-native-reanimated`.
- The app root is already wrapped in `GestureHandlerRootView` and `KeyboardProvider`.
