# Music in My Life: The Concert Experience

A mobile-first static video quest for Grade 9 English learners (A2/A2+). Built with vanilla HTML, CSS and JavaScript — no build step, no frameworks. Deploy to GitHub Pages in 2 minutes.

## What it is
A 4-scene interactive video quest aligned with **Spotlight 9, Lesson 7 "Music. Music in my life. Going to a concert"** and OGE preparation.

**Scenes:**
1. **Pre-show: Music in My Life** — guide talks about genres, emotions, phrasal verbs
2. **Entrance: I Lost My Ticket!** — branching dialogue with a volunteer (loyalty meter)
3. **Fan Zone: Meeting the Fans** — 3 teens chatting, lyrics gap-fill, sentence builder
4. **The Merch Stand** — matching, MCQs, guided SMS writing

**Total:** 53 points across 4 scenes. Pass threshold per scene: 50%.

## How to run locally
Just open `index.html` in a browser. That's it.

For best experience (video + VTT loading), serve via a local server:
```bash
# Python
python3 -m http.server 8000
# Node
npx serve
```
Then open `http://localhost:8000`.

## How to deploy to GitHub Pages
1. Create a new GitHub repository.
2. Push all files (this folder) to the `main` branch.
3. Go to **Settings → Pages**.
4. Source: **Deploy from a branch** → branch `main` / folder `/ (root)`.
5. Save. Your site will be live at `https://<username>.github.io/<repo>/`.

## How to replace media
All media files go in the `media/` folder. See `media/README.md` for:
- Full scripts for all 4 scenes (speaker labels, stage directions)
- Recording requirements (vertical 9:16, 100–120 wpm, ≥2 voices, cleared music)
- File names to use

**Keep the exact file names:** `scene1.mp4`, `scene2.mp4`, `scene3.mp4`, `scene4.mp4`, `scene1.vtt` … `scene4.vtt`.

If a video file is missing, the app shows a friendly fallback overlay — tasks still work.

## Features
- ✅ Mobile-first (min 320px), large tap targets, iOS Safari + Android Chrome
- ✅ Custom video player: play/pause, ±10s, volume, timecode, CC toggle
- ✅ VTT subtitles synchronised (English)
- ✅ Auto-checked tasks with instant feedback and timecode hints
- ✅ Branching dialogue with loyalty meter (Scene 2)
- ✅ Drag-free sentence builder (tap-to-select, mobile-friendly)
- ✅ Progress saved in `localStorage` (`musicQuestState_v1`)
- ✅ "Continue" button on start if progress exists
- ✅ 50% threshold gates next scene
- ✅ Final results screen with badge (Concert Expert / Music Fan / Rising Star)
- ✅ Downloadable PNG certificate with learner name, score, date
- ✅ Confetti animation on completion
- ✅ Graceful media fallback

## Acceptance checklist
- [ ] Opens via link, no installation
- [ ] Works on iOS Safari + Android Chrome
- [ ] Video player works, CC toggle on/off
- [ ] All tasks auto-checked, scores calculated correctly
- [ ] Progress saved on reload
- [ ] 50% threshold gates next scene
- [ ] Total time ≤ 20 min
- [ ] No critical console errors
- [ ] Audio: ≥2 voices, background ambience doesn't mask speech
- [ ] Vocabulary strictly Spotlight 9 / A2
- [ ] Grammar within A2
- [ ] No methodological errors in keys
- [ ] Varied mechanics (MCQ, match, gap, dialogue, reorder, listen & type, error correction, who-said-what, sentence builder, SMS)
- [ ] Engaging plot, friendly age-appropriate tone

## Files
```
index.html
styles.css
app.js
data.js
media/
  README.md
  scene1.mp4  (replace)
  scene2.mp4  (replace)
  scene3.mp4  (replace)
  scene4.mp4  (replace)
  scene1.vtt
  scene2.vtt
  scene3.vtt
  scene4.vtt
  poster1.svg
  poster2.svg
  poster3.svg
  poster4.svg
README.md
```

## License
Educational use. Replace media with your own cleared-to-use recordings.
