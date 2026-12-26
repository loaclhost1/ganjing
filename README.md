# Lucknow 3D

A 3D walk through Lucknow in the browser: Hazratganj, Purana Lucknow, Lucknow University and Shaheed Path.

## Try it on this computer

Open a terminal in this folder and run:

    python serve.py

Then open http://localhost:8431 in a browser and choose a place. It needs the internet for the 3D library and fonts. Here, stalls are saved only in that browser.

## Put it online for everyone, free

This uses Cloudflare's free plan. You need Node.js. On a new computer, run `npm install` in the `server` folder first.

1. Make a free account at https://dash.cloudflare.com/sign-up and confirm your email.
2. Open a terminal in the `server` folder and run `npm run login`. A Cloudflare page opens. Press Allow.
3. Run `npm run launch`. It prints the address of the game. The first part of the address is `name` in `server/wrangler.jsonc`.
4. In the game open Stalls > My login. Your user ID is `owner` and your password is the code in `server/my-owner-code.txt`. Do not share it.

The game is online at https://ganjing.lucknow-3d.workers.dev. The first address, https://lucknow-3d.lucknow-3d.workers.dev, sends people there (`server/old-address.jsonc`).

Run `npm run launch` again after any change, and about once a week. It also takes a fresh copy of the stalls. If the free daily limit runs out, that copy is shown.

## Looking after the online version

- To take a stall, a visitor makes up a user ID and a password. The same two are needed to edit that stall later, from any phone. A lost password cannot be brought back; you can empty the stall as the owner so that they can start again.
- New and changed stalls wait in Stalls > Owner's desk until you approve them.
- "Download a backup" there saves every stall, login and appreciation in one file. Do it once a week. Keep the file private: it holds the user IDs, and the passwords only in scrambled form. There is no button for putting a backup back; the server can do it (`restore` in `server/worker.js`), so ask for help if you ever need it.
- Luxury stalls are free. To charge, enter a price in the same place. The game does not take or check the payment: people send it to your UPI ID and message you, and you set up their stall yourself.
- The free limit is 100,000 server requests a day, and it starts again at 5:30 am. In a test with 100 made-up visitors, all walking without a break, that lasts about 8 hours. After that people can still walk around alone and see the last copy of the stalls.

- "Crowd around you" counts the people in the street near the visitor, who are part of the game. "Visitors online" is the real number of visitors and appears from two upwards.

## Lighting and photos

Choose Day, Sunset or Night on the start screen. During a walk or drive, open **Go to** or press **Y** (or tap the small round Y button beside the map) to cycle through the three looks. Sunset is the default. Your browser remembers your choice across places and visits.

Press **J** or choose **Go to → Save photo** to download a PNG of the current camera view without the controls or minimap. Press **V** to switch cameras before taking a shot. The photo uses the current rendering resolution.

## Keys

W A S D walk or drive, Shift sprint, Space jump, V camera, Y lighting, J save photo, E drive or get out, C bring my car, H horn, T talk, chai, bells or a free stall, G namaste, K Kafila mode, Z and X previous and next place, L Hindi or English, Q guide, P places, 1 to 4 straight to a place, B stalls, M music, N mute, O clothes or car, I list of keys. The names of the keys are in `KEYS` in `game/main.js`.

## Music

The tunes in `game/music/` were written for this game (`tools/make_music.py`), so nobody has to be paid for them. To add a song that you have the right to use, put the mp3 in that folder and list it in `list.json`, like this: `{"more":[{"file":"song.mp3","name":"Song"}],"chalisa":null}`. For a real recording of the Hanuman Chalisa, write its file name after `"chalisa":`. Until then the visitor's own device recites it.

## The launch video

`video/Lucknow-3D-launch.mp4` is ready to post. To make it again after a change: start both servers, record with `node tools/record.mjs rec <shots>` (the shots are in `video/shots.js` and `video/shots2.js`; the ones in `shots2.js` need the server from `npm run try` with no saved stalls), make the tune with `python video/music.py 91`, and join them with `video/join.sh`.

The night video is `video/Lucknow-3D-night.mp4` (72 seconds). Its shots are in `video/night.js`, its tune in `video/night_music.py`, and `video/join-night.sh` joins them. Record one group at a time: `node tools/record.mjs rec nopen,nlights 9500 http://localhost:8431/ night.js`; `lux`, `npizza`, `edit` and `pitch` need the server from `npm run try` and the files `shots2.js,night.js`.

## What is where

- `game/index.html`, `game/main.js`: the page, controls, the start menu and the in-game menus
- `game/sky.js` and `game/textures.js` generate the sky, lighting presets and surface textures
- `game/world.js`: Hazratganj
- `game/area.js`: builds the other three places (road, shops, lamps, walking rules)
- `game/purana.js`: Rumi Darwaza, Bara Imambara, Asafi Mosque, Clock Tower, Satkhanda, Chota Imambara
- `game/univ.js`: Lucknow University with the Hanuman Setu temple opposite its gate, Gomti bridge
- `game/path.js`: Ekana Stadium, Phoenix Palassio, Lulu Mall
- `game/car.js`, `game/scorpio.json`, `game/porsche.json`, `game/wrangler.json`: the cars you drive. `tools/make_scorpio.py` builds the Scorpio N in Blender and `tools/make_wrangler.py` the 2015 Jeep Wrangler Rubicon, both from scratch; the Porsche 911 comes from the Blender model through `tools/make_porsche.py`
- `game/kafila.js`: the tour in four Scorpios; `game/chai.js`: Sharma Chai; `game/bells.js`: the temple bells; `game/music.js`: tunes and temple music
- `game/festive.js`: the festive lights on trees, poles, roads and monuments; `game/divider.js`: the broken divider that you can cross
- `game/kit.js`: arches, domes, minarets and other parts used to build the monuments
- `game/stalls.js`, `game/lux.js`: free and luxury stalls
- `game/areas.json`, `game/street.json`: road and building outlines from OpenStreetMap
- `game/net.js`: talks to the online server; `game/live.js`: shows the other people walking; `game/reckon.js`: works out where they are between two messages
- `server/worker.js`: the online server (stalls, logins, appreciations, people walking); `server/launch.mjs`: puts it online
- `tools/server-tests.mjs`: checks the server's rules; `tools/crowd-test.mjs`: a hundred people at once; `tools/cdp.mjs`, `tools/look.mjs`, `tools/record.mjs`: a hidden browser that takes pictures and records the video
- `maps/`, `build_areas.py`: the map data and the script that makes `areas.json`

Map data © OpenStreetMap contributors.
