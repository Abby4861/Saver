# Saver notes

## Current version

Saver is a simple web prototype for a safety-check idea. It currently includes:

- A “Start safety check” button.
- A simulated heartbeat reading of 72 BPM.
- A visible emergency reminder to call 911 or the local emergency number.
- Clear text explaining that the prototype does not measure a real heartbeat or call emergency services.

## Safety boundary

This is only a demonstration. It must not be used to decide whether someone is medically safe. A real version would need careful testing with medical and emergency-safety experts.

After each save point, push it to GitHub.

OpenAI model available with the local key: `gpt-5.6-luna`

## Saver Version 1

- Expo SDK: 58
- App: `saver-app/`
- Done: simulated heartbeat + movement safety flow, Are you okay? response, trusted-contact storage on the phone, and a computer-side OpenAI helper using `gpt-5.6-luna`.
- AI helper: `saver-app/helper/server.js` reads the key only from `.env`; the key is never placed in the app.
- Run helper: from the project folder, run `node saver-app/helper/server.js`.
- Run Expo: from `saver-app`, run `npx expo start` (use the local Node LTS in `.tools/node` if needed).
- Before scanning: replace `HELPER_URL` in `saver-app/App.js` with the computer’s Wi-Fi address shown by the helper.
- Status: Expo SDK 58 dependencies are installed; `npx expo install --fix` reports up to date and `npx expo-doctor` passes 20/20 checks. Metro is running over LAN.
- Expo preview: `exp://192.168.0.168:8081`
- Next: finish dependency install, run Expo Doctor, test the short video flow, and refine the safety wording with adult/medical review.

## Maybe Later

- The user can cancel a false alarm within 30 seconds.
- The user can press a big help button to call for help right away.
- The user can say a secret word to send an alert quietly.
- The user can see a warning when the battery or sensor stops working.
- The user can see a reminder to call 911 in serious emergencies.
- The user can share their location in the alert message.
- The user can view a list of past alerts and checks.
- The user can print a paper emergency card with their contacts.

## Web and Vercel

- Web packages added with `npx expo install react-dom react-native-web @expo/metro-runtime`.
- Web layout keeps the app in a centered 400px-wide phone frame; Expo Go keeps its native layout.
- Web AI requests go to `saver-app/api/ask.js`; Expo Go continues using the local helper.
- The AI connects through server-only `getKey()`: it POSTs to `KEYGEN_URL/api/lookup-key` with `KEYGEN_TOKEN`, caches `apiKey` until `expiresAt`, and retries once after an OpenAI key rejection.
- Vercel root directory: `saver-app/`. `vercel.json` runs `npx expo export -p web`, serves `dist`, and rewrites routes to the app.
- Vercel environment variables required: `KEYGEN_URL` and `KEYGEN_TOKEN`. The server function calls `getKey()` using those variables; no OpenAI key or token is stored in the app or GitHub.
- Local web check: `npx expo start --web` serves the phone-frame UI. The deployed web AI check requires the Vercel key service to be configured with the two environment variables.

## Next steps

1. Test the layout on a phone and computer.
2. Add a trusted-contact setup flow.
3. Add clear battery, sensor, and connection warnings.
4. Research safe ways to use real wearable data without storing unnecessary health information.
