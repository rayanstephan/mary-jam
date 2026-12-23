# Mary Jam

A basketball game that runs in the browser. Realistic mode (5-on-5, 3-on-3, 1-on-1) and Arcade mode (2-on-2), on your own or with friends using a four-letter game code.

It is a fan-made game for family fun. It is not commercial, and it is not connected with or endorsed by the NBA, its teams or its players.

- `js/teams.js` holds the team names, colours, players and numbers.
- There is no build step: serve the folder with any web server.

## Credits

- Player bodies, hair, clothes and skins: MakeHuman community (CC0).
- Motion capture: mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
- Libraries in `lib/`: three.js and PeerJS (MIT).
- Commentary: recorded with the Kokoro 82M text-to-speech model (Apache 2.0). Lines are matched by player name, so after renaming a player in `js/teams.js`, record that player again; until then the commentators leave the name out.
