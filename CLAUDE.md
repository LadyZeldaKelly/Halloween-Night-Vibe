# Halloween Night Vibe — YouTube video workspace

Project rules for the Halloween Night Vibe channel ONLY. Bunker Annie, The Still Case and True Oracle are separate projects — never mix styles, characters or assets. Cloud environment: "Halloween Night Vibe" (personal; archive hosts + ElevenLabs downloads).

## NEVER
- Never spend ElevenLabs credits or start a full render without the user's approval of the plan and a cost estimate. Do not exceed an approved estimate without asking.
- Never rewrite, paraphrase, shorten or add narration without approval. Chapter headings are not spoken.
- Never invent facts; legends are presented as legends. Sources in episodes/<ep>/sources.md.
- Never use copyrighted film stills (e.g. Kubrick's The Shining, the 1997 miniseries). Only public-domain / properly licensed real images, with credits.
- Never AI-generate a living real person (e.g. Stephen King). Mark every AI-generated historical reconstruction on screen ("AI RECONSTRUCTION").

## Voice
- Narrator: ElevenLabs cloned voice "Best Lady Zelda Voice", voice_id ts35GfEB5Qol9vrcYHvB, model eleven_v4, 1 take each. No substitute voice.

## Pacing (user direction)
- Fast and visually dynamic: a cut, reframe, graphic or sound effect roughly every 3–5 s, occasional longer emphasis shots. No slow documentary pacing or filler.
- After each main video: three vertical Shorts from the same assets and narration.

## Pipeline
script → sources → shot plan + budget (approval) → test image (approval) → voice chunks → assemble (loudnorm) → ./transcribe.sh → shots.json → images → src/episodes/<Ep>.tsx → stills check → render out/<ep>/ (gitignored) → captions .srt + thumbnail → Shorts.
- Setup: node_modules and .venv-whisperx are symlinks to the True Oracle / shared copies in the original session; on a fresh machine run ./setup.sh.

## Episode 1 — The Stanley Hotel (27 Nov 2026)
- Approved master narration: episodes/stanley-hotel/script.md (verbatim) → narration.md (spoken only): 1,908 words, 11,836 characters ≈ 13 min at Lady Zelda's normal pace (user asked for ~10 min).
- ElevenLabs flow IuhEUYIyNJP8btF2m9jW; jobs in episodes/stanley-hotel/jobs.txt. User said "Build" (plan approved; "credits manually to the description" = photo credits in the YT description, to confirm). Spent 3,515 (test image + voice opening, ch1, ch2); balance ≈1,680, resets 4 Dec 2026. PAUSED spending until the user decides: top up or wait for reset. Look: dark cinematic realism (test image public/stanley-hotel/img/test-room217-candle.png awaiting OK).
- 27 Nov: the user has a SECOND ElevenLabs account to finish this episode. To use it: switch the ElevenLabs connector at claude.ai/customize/connectors, then start a new session (Halloween Night Vibe environment + this repo). That account needs the "Best Lady Zelda Voice" (shared or cloned there; check its voice_id with creative_list_voices and compare a short test against episodes/stanley-hotel/audio/00-opening.mp3 before recording chapters 03–08). Chapters 00–02 were recorded on the first account (flow IuhEUYIyNJP8btF2m9jW).
