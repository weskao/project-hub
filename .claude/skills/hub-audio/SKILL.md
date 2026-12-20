---
name: hub-audio
description: Change or switch off Project Hub background music and sound effects, or replace the music loop file. Use for any audio toggle, volume or file change.
---

# Change or switch off music and sound effects

All audio settings are in `src/config/audio.ts`; files live in `public/audio/`.

1. **Switch off**: set the `enabled` flag of the music or the sound-effect channel in
   `src/config/audio.ts` to `false`. A disabled or unavailable channel hides its header toggle.
2. **Change settings**: edit the values in `src/config/audio.ts`; read the types there for
   what each field means. Paths are relative without a leading slash (`audio/<file>`).
3. **Re-render the current loop**: `scripts/render-music-loop.mjs` synthesises the original
   "Morning Rain" loop (no dependencies; arrangement and design notes at the top of the file):
   ```bash
   node scripts/render-music-loop.mjs /tmp/morning-rain.wav
   ffmpeg -y -i /tmp/morning-rain.wav -c:a aac -b:a 80k -movflags +faststart public/audio/morning-rain.m4a
   ```
   A renamed file also avoids the one-day browser cache on `audio/*`.
4. **Replace the music loop**: encode a seamless, local loop and put it in `public/audio/`
   (no remote URLs), e.g.
   ```bash
   ffmpeg -i loop.wav -c:a aac -b:a 128k -movflags +faststart public/audio/<file>.m4a
   ```
   Keep the existing filename, or update the path in `src/config/audio.ts` and delete the old
   file. Keep the file small; it must not autoplay before a user gesture.

## Verify

```bash
make test   # audio config tests
make e2e    # audio controls in the browser
```
