# Mary Jam

A basketball game that runs in the browser. Realistic mode (5-on-5, 3-on-3, 1-on-1) and Arcade mode (2-on-2), on your own or with friends using a four-letter game code.

It is a fan-made game for family fun. It is not commercial, and it is not connected with or endorsed by the NBA, its teams or its players, nor with Australia's NBL.

- `js/teams.js` holds the NBA and NBL (Australia) teams: names, colours, players and numbers. `js/looks-nbl.js` holds what the NBL players look like.
- `js/looks.js` says what each player looks like (skin tone, hair, beard, build, accessories), in plain words you can edit. `js/heads.js` turns that into a face and hair, using the sliders in `assets/looks.json`. They are game characters with made-up faces, not copies of real ones.
- `logos/` holds the official team logos, made by `tools/logos.py` from Wikipedia's team articles. If one fails to load, `js/logos.js` draws a spare.
- Music: a team can have a song that plays while it is playing, with the crowd clapping along. Run `python3 tools/song.py SONG TEAM`, then add the team to `SONGS` in `js/music.js`. Players can also choose their own songs in Options.
- `js/photos.js` lists the photos on the team and player screens, with their photographers. `tools/photos.py` fetches them from Wikipedia and Wikimedia Commons and writes that file; the credits show in the game under Options.
- `js/rules.js` and `js/fouls.js` hold the rules and fouls, `js/contests.js` the four contests, `js/practice.js` the practice mode and its list of moves, `js/replay.js` and `js/fly.js` the replays and free camera (Pause offers both; online, pausing stops the game for everyone), `js/dressing.js` the scoreboard, roof, benches and camera flashes.
- `js/boom.js` draws the explosion when a team scores in Arcade mode. `showScorer` in `js/main.js` adds the scorer's name and the team logo. `blast` in `js/main.js` sets how big it is, and `roar` in `js/audio.js` is the crowd.
- `js/share.js` is the Share with friends button and the Invite friends button. An invite link ends in `?game=CODE` and opens the join screen with the code filled in. `assets/share.jpg` is the picture shown beside the link in a message.
- There is no build step: serve the folder with any web server.

## Credits

- Player bodies, hair, clothes and skins: MakeHuman community (CC0).
- Motion capture: mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
- Logo silhouettes: [game-icons.net](https://game-icons.net) by its contributors, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), recoloured and placed in badges.
- Lettering: Anton (SIL Open Font License).
- Libraries in `lib/`: three.js and PeerJS (MIT).
- Court sounds (`assets/sfx/court.json`): recordings from freesound.org, all CC0: 461118 vhschool2019, 88498 shakaharu, 518048 Hann90, 655323 21100495, 324247 PerMagnusLindborg, 187343 baidonovan, 376823 BeeProductive, 381411 fattirewhitey, 218318 SpliceSound, 424297 Douglas711, 412160 phillyfan972. The horn is made by computer.
- Crowd cheers: "cheering and clapping crowd 1" and "2" by AlaskaRobotics (CC0) and "Crowd clapping fast" by IllusiaProductions (CC BY), all from freesound.org by way of [ESC-50](https://github.com/karolpiczak/ESC-50); layered and given an arena echo.
- Commentary: recorded with the Kokoro 82M text-to-speech model (Apache 2.0). Lines are matched by player name, so after renaming a player in `js/teams.js`, record that player again; until then the commentators leave the name out.

- Before pushing, run `python3 tools/stamp.py` so players get the new files straight away.

Arena: the crowd pictures (assets/crowd.webp, crowdm.webp) were made from MakeHuman people and clothes (CC0), and the floor's grain (assets/maple.webp) from Poly Haven's white_maple_veneer (CC0). The bowl, seats, suites and roof are built in js/bowl.js.
