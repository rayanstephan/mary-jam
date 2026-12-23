# Mary Jam

A basketball game that runs in the browser. Realistic mode (5-on-5, 3-on-3, 1-on-1) and Arcade mode (2-on-2), on your own or with friends using a four-letter game code.

It is a fan-made game for family fun. It is not commercial, and it is not connected with or endorsed by the NBA, its teams or its players.

- `js/teams.js` holds the team names, colours, players and numbers.
- `js/logos.js` draws a logo for each team. They are original designs, not the official ones. To use a picture instead, put it in `logos/` and name it in `PICTURES` in `js/teams.js`.
- There is no build step: serve the folder with any web server.

## Credits

- Player bodies, hair, clothes and skins: MakeHuman community (CC0).
- Motion capture: mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
- Logo silhouettes: [game-icons.net](https://game-icons.net) by its contributors, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), recoloured and placed in badges.
- Lettering: Anton (SIL Open Font License).
- Libraries in `lib/`: three.js and PeerJS (MIT).
- Commentary: recorded with the Kokoro 82M text-to-speech model (Apache 2.0). Lines are matched by player name, so after renaming a player in `js/teams.js`, record that player again; until then the commentators leave the name out.

- Before pushing, run `python3 tools/stamp.py` so players get the new files straight away.
