"""Prepares a song for the game: python3 tools/song.py SONG TEAM   (for example: song.py warriors.m4a GSW). Needs ffmpeg.
Writes assets/music/TEAM.json: even loudness, a sensible size, and a kind of file every host of the game will serve. Then add the team to SONGS in js/music.js."""
import base64,json,pathlib,subprocess,sys
src,team=sys.argv[1:3];d=pathlib.Path(__file__).resolve().parent.parent/'assets/music';d.mkdir(exist_ok=True)
mp3=subprocess.run(['ffmpeg','-v','error','-i',src,'-vn','-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar','44100','-ac','2','-c:a','libmp3lame','-b:a','112k','-map_metadata','-1','-f','mp3','-'],stdout=subprocess.PIPE,check=True).stdout
(d/f'{team}.json').write_text(json.dumps({'type':'audio/mpeg','b64':base64.b64encode(mp3).decode()},separators=(',',':')));print(f"SONGS: {team}:{{file:'assets/music/{team}.json',name:'...'}}  {len(mp3)//1024} KB")
