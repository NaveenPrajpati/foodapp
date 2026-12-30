# Food Customer App

The app customers use to find kitchens, order food, follow the delivery on a map and chat with the kitchen or the agent. It uses React Native 0.74.

## Run it

You need [foodAppServer](https://github.com/NaveenPrajpati/foodAppServer) running on this computer, and the [React Native tools](https://reactnative.dev/docs/0.74/set-up-your-environment) for Android (JDK 17, SDK 34, NDK 26.1) or iOS.

```bash
npm install
npm start
```

In a second terminal, for Android:

```bash
adb reverse tcp:4000 tcp:4000     # lets the phone reach the server on this computer
npm run android
```

For iOS, run `cd ios && pod install` once, then `npm run ios`.

Development builds use the server at `localhost:4000` and release builds use the live one. Both addresses are in `src/config.ts`.

Online payment uses the Razorpay key in `src/config.ts`, which is a test key. Replace it before taking real payments.

## Commands

| Command | What it does |
|---|---|
| `npm test` | runs the tests, which use a pretend server |
| `npm run typecheck`, `npm run lint` | checks the code |

## Where things are

| Folder | What is in it |
|---|---|
| `src/screens` | one file for each screen |
| `src/components` | parts shared by the screens |
| `src/services` | calls to the server, and live updates |
| `src/redux` | saved state |
| `src/hooks`, `src/utils` | shared logic |
