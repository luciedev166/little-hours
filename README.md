# Little Hours ♡

A cozy little planner, journal and mood buddy, with a cat.

> **[Download the Android app](https://github.com/luciedev166/little-hours/releases/latest)** (still in development, so expect little changes!)

## Why I made this

I made this **for myself**. I had a very specific wish: to keep my tasks, my days and how I'm doing **all in one app**, the way *I* like it.

And maybe someone else wants that too. If that's you, hi!

## What's inside

- **Tasks** for today and this week, with a spot for the ones that slipped by and a **Coming up** list for later weeks
- **Calendar** to look back on any day and see what you finished
- **Reflections** with a gentle question and a quiet page to answer it
- **Journal** with as many entries as you like, photos and little face ratings
- **Nature and sleep** check-ins
- **Streaks** for writing and time in nature
- **Drafts** that save as you write
- **Me**, where your cat changes with your week (face for mental, pose for physical, a plant for goals)
- **Insights** for sleep, ratings and time outside
- **Gentle reminders**, only when they're useful
- **Night mode**, moon included

## Peek inside

| Home | Me | Calendar | Night mode |
|---|---|---|---|
| <img src="screenshots/home.png" width="200"> | <img src="screenshots/me.png" width="200"> | <img src="screenshots/calendar.png" width="200"> | <img src="screenshots/night.png" width="200"> |

| Pick a question | Nature, sleep and health | Insights | Cat guide |
|---|---|---|---|
| <img src="screenshots/questions.png" width="200"> | <img src="screenshots/wellbeing.png" width="200"> | <img src="screenshots/insights.png" width="200"> | <img src="screenshots/guide.png" width="200"> |

<sub>Screenshots are from a web preview with sample entries, so your phone may look a little different.</sub>

## Try it

**On Android:** download `little-hours.apk` from the [latest release](https://github.com/luciedev166/little-hours/releases/latest), open it on your phone, and allow installing if asked.

**On iPhone (experimental, not tested yet):** run it from the code below. There is no pinned note, and backup is a manual button.

**From the code:** you'll need [Node.js](https://nodejs.org) and Expo Go on your phone.

```bash
git clone https://github.com/luciedev166/little-hours.git
cd little-hours
npm install
npx expo start
```

Then scan the QR code with Expo Go. The pinned note works a bit differently there.

Your entries are saved on your own device.

> **Backup:** choose a folder in the Backup card at the bottom of Home. The app saves a copy there when you leave it, and you can restore it after reinstalling. The copy stays on your phone, so move a copy elsewhere in case you lose the phone.
>
> **Lock it with a password** if you like: new copies and their photos are then encrypted, and the 5 newest days are kept, plus any you choose to keep. Without the password nobody can open them, so write it down.

## Future plans

- [ ] A switch between **week mode** and **month mode** (maybe!)
- [x] Turn it into a real installable app
- [x] Backup to a folder on your phone
- [ ] Design a cover for the app
- [ ] Home screen widgets (maybe!), like today's tasks or the cat
- [ ] Replace the cat with my own hand-drawn art

## Credits and resources

- Music: 'Hymn' by Scott Buckley, released under CC-BY 4.0. www.scottbuckley.com.au
- [Expo](https://docs.expo.dev) and [React Native](https://reactnative.dev), which the app is built with
- [Expo Router](https://docs.expo.dev/router/introduction/) for the tabs
- [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/) for saving everything
- [react-native-svg](https://github.com/software-mansion/react-native-svg) for the cat, faces and doodles
- [Zen Maru Gothic](https://fonts.google.com/specimen/Zen+Maru+Gothic), the soft rounded font
- Started from the [create-expo-app](https://www.npmjs.com/package/create-expo-app) template (see [LICENSE](LICENSE))
- Built with help from [Claude](https://claude.ai)

---

Made with little hours and lots of ♡
