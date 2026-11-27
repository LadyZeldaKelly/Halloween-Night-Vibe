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
- 27 Nov: switched to the user's SECOND ElevenLabs account (300,000 credits; flow eSMjfvV0GGxyZf5VDMA8; voice "Best Lady Zelda Voice" = rgKV3eVRorUoocUYMdpB there — USE THIS voice_id for this channel now). All 9 chapters re-recorded there (user chose one consistent voice). Voiceover 13:08.
- 27 Nov BUILD: 32 AI reconstructions (A01–A35, 6,080) + LOC public-domain photos (Highsmith Stanley Hotel; HABS OR-161 Timberline exterior/entrance) in public/stanley-hotel/archive; music + ambience + 16 SFX (3,982). Edit: shotplan.py (167 beats) → resolve_shots.py → src/episodes/stanley-shots.json (212 cuts, avg 3.7 s) → src/episodes/Stanley.tsx (composition Stanley-Hotel); mix.py → public/stanley-hotel/soundtrack.mp3 (−16 LUFS, SFX cued on cuts). Shorts: src/episodes/StanleyShorts.tsx (Short-1-Explosion, Short-2-King, Short-3-Filmed; 1080x1920, verbatim narration excerpts, word captions). Captions episodes/stanley-hotel/stanley-hotel-captions.srt; description credits episodes/stanley-hotel/description-credits.txt. whisperX here needs HF_HUB_OFFLINE=1 (Hugging Face not on this environment's allowlist; models cached).
- DONE 27 Nov 2026: rendered out/stanley/stanley-hotel-master.mp4 (13:08, 1080p30, −16.3 LUFS) + episodes/stanley-hotel/review/stanley-preview-720p.mp4; Shorts out/stanley/shorts/Short-1-Explosion (53.9 s), Short-2-King (63.0 s), Short-3-Filmed (68.7 s), 1080x1920, −16 LUFS (user OK with >60 s); thumbnail Still Stanley-Thumb → out/thumbnails/stanley-hotel-217.png (code-built from A16, free). ElevenLabs total: account 1 3,515 + account 2 22,162.
