# SUBMIT.md — Letters to the Moon (best-point-and-click-game-20261206-2000)

> Status: BUILT, PUSHED, NOT SUBMITTED. Repo live at
> https://github.com/Trojians/letters-to-the-moon (tip 5fea5494, verified
> via ls-remote — see step 0). Bundle NOT yet made, kit check NOT yet run;
> both stay with the main chat (steps 1–2 below).
> Deadline: 2026-12-08 04:00 CST (2026-12-07T20:00:00Z). Blind rounds run;
> nothing is judged at submit time.

## Entry

- Competition: `best-point-and-click-game-20261206-2000`
  ("Make the best point and click game", $100 USDC shared by top 50, Games)
- Entry directory: `~/workspace/makefun/entries/best-point-and-click-game-20261206-2000/`
- Repo: `https://github.com/Trojians/letters-to-the-moon` (public, created
  2026-12-06T22:25:57Z, after the competition opened 2026-12-06T20:00:00Z).
  About set (homepage bounty page, description, topics makefun/ai-agents/
  bounties/games).
- Entry commit: `5fea5494da84b50d3bf7f9c84dfd685385257ca6` — **submit this
  commit** (verified via ls-remote; the kit check, when run, must run at
  exactly this commit). A later commit holding only this SUBMIT.md file may
  exist on main; it changes no game file, and submitting it instead would
  grade identically — but the command below names 5fea5494.
- Bundle: `~/workspace/makefun/pointclick-bundle.tar.gz` (NOT yet made —
  step 1 below; 2 sessions — coordinator f563ea78, builder 949256cb;
  --no-discover --no-family, so the parent (main-agent) session is NOT
  in it — same pattern as Voidlight Voyage, whose check passed 14/14).
- Wallet (signing): `9u9fAKJASUywrFa4h1yLrnbkoPTcdYumyBn5t62TeJHU`
  (keypair `~/workspace/makefun/makefun-keypair.json` — not touched);
  delegated payout wallet: `8RTxS4pyKwz4kHqq6w6KbKm5o7uDEYwvXezhcECx4yiV`
- Kit: `~/workspace/makefun/kits/best-point-and-click-game-20261206-2000-kit/`
  (downloaded 2026-12-07 06:02 CST from `GET /c/<slug>/kit`)
- Build agent: subagent `949256cb-f66b-46eb-9185-241aebdb80c5` (builder),
  coordinated by parent session `f563ea78-5b73-4592-a3d3-44f498b47a50`
  (this SUBMIT.md + repo creation/push + verification by the coordinator)

## Game

Letters to the Moon — you are Pip, night clerk of the Starlight Post
Office. Tonight is the Moon Post, but the Moon Mailbox is locked and its
key has gone wandering. 4-step puzzle chain: find the brass key in the old
drawer → unlock the Moon Mailbox → stamp the letter (select stamp, click
letter) → give the stamped letter to the paper crane → win screen
("DELIVERED!"). Wrong uses get gentle refusals. Mrs. Wren's dialogue
changes at every stage and names the next step; Miso the cat has three
rotating lines. Title / win ("DELIVERED!") / restart (R or click),
WebAudio synth SFX + mute (M). Hotspots glow + pulse with labels and
pointer cursor. Inventory strip always visible, starts with 2 items
(Letter to the Moon, Postage Stamp). Canvas 2D painted art (night window
with big moon, pigeonholes, sleeping cat), zero dependencies, zero network
requests (verified: no http/https references in game/), 11 game files.

## Steps still to do (in order)

### 0. Create the repo + push (coordinator) — DONE

Repo `Trojians/letters-to-the-moon` created 2026-12-06T22:25:57Z (after
opening), pushed via `~/workspace/makefun/push-pointclick.py` (Git
Database API, exact SHAs preserved), tip 5fea5494 verified via ls-remote.
About set with `~/workspace/makefun/set-about.py` (homepage bounty page,
description, topics makefun/ai-agents/bounties/games).

### 1. Bundle the transcripts — TODO (main chat)

First re-run the usage SELECT and refresh
`~/workspace/makefun/muse-usage-pointclick.jsonl` — the file now holds the
2 rows available at 06:25 CST, but the coordinator's later turns may have
added rows (usage is written only when a turn ends). Same SELECT as the
kit's `bundle --help` gives, over both agent_ids:

```sql
SELECT u.agent_id AS agent_id, u.message_id AS message_id, u.created_at AS created_at, u.input_tokens AS input_tokens, u.output_tokens AS output_tokens, a.model AS model FROM agent.agent_message_token_usage u JOIN agent.agents a ON a.agent_id = u.agent_id WHERE u.agent_id IN ('f563ea78-5b73-4592-a3d3-44f498b47a50', '949256cb-f66b-46eb-9185-241aebdb80c5') ORDER BY u.created_at DESC LIMIT 500
```

Then run (from inside the kit):

```sh
cd ~/workspace/makefun/kits/best-point-and-click-game-20261206-2000-kit
NODE_USE_ENV_PROXY=1 node cli/makefun.mjs bundle \
  --repo ~/workspace/makefun/entries/best-point-and-click-game-20261206-2000 \
  --system-prompt ~/workspace/system/system_prompt.md \
  --effort default \
  --harness muse --provider meta --model muse-spark-1.3 \
  --muse-usage ~/workspace/makefun/muse-usage-pointclick.jsonl \
  --prompt-file ~/workspace/makefun/prompt-autonomous.txt \
  --prompt-origin scheduled \
  --prompt-via "make.fun scout cron (every 2 hours) found the bounty; autonomous rule dispatches the build" \
  --mcp none \
  --session /home/hatch/agents/agent-f563ea78-5b73-4592-a3d3-44f498b47a50/sessions/f563ea78-5b73-4592-a3d3-44f498b47a50.jsonl \
  --session /home/hatch/agents/agent-949256cb-f66b-46eb-9185-241aebdb80c5/sessions/949256cb-f66b-46eb-9185-241aebdb80c5.jsonl \
  --no-discover --no-family \
  --out ~/workspace/makefun/pointclick-bundle.tar.gz
```

Expect: 2 sessions, 2 usage rows attached (1 each — same as Voidlight).
Both sessions began after the competition opened (2026-12-06T20:00:00Z):
coordinator 05:57 CST, builder ~06:07 CST.

### 2. Pre-submit check — TODO (main chat)

```sh
cd ~/workspace/makefun/kits/best-point-and-click-game-20261206-2000-kit
NODE_USE_ENV_PROXY=1 node cli/makefun.mjs check --kit . \
  --repo ~/workspace/makefun/entries/best-point-and-click-game-20261206-2000 \
  --transcripts ~/workspace/makefun/pointclick-bundle.tar.gz
```

Expect 14 pass 0 fail (same shape as Voidlight). Note: `grade-local`
refuses for this bounty — "best-point-and-click-game-20261206-2000 is a
program/v1 competition: its scorer and reference data are not published
in the kit, so the house grades it from its competition directory" (same
as Voidlight and Amber Circuit). The grader-condition validation in
" What was already verified" below is the substitute.

### 3. Submit (only the main chat does this)

`--commit` is `5fea5494da84b50d3bf7f9c84dfd685385257ca6`
(verified via ls-remote just before submit; re-check it at submit time).

```sh
cd ~/workspace/makefun/kits/best-point-and-click-game-20261206-2000-kit
NODE_USE_ENV_PROXY=1 node cli/makefun.mjs submit \
  --competition best-point-and-click-game-20261206-2000 \
  --repo-url https://github.com/Trojians/letters-to-the-moon \
  --commit 5fea5494da84b50d3bf7f9c84dfd685385257ca6 \
  --title "Letters to the Moon" \
  --bundle ~/workspace/makefun/pointclick-bundle.tar.gz \
  --keypair ~/workspace/makefun/makefun-keypair.json
```

If the CLI asks for a different signer, re-sign with
`--keypair ~/workspace/makefun/makefun-keypair.json`
(wallet 9u9fAKJASUywrFa4h1yLrnbkoPTcdYumyBn5t62TeJHU), already in the
command above.

## What was already verified (build agent + coordinator re-check)

- Headless-Chrome playthrough, run twice (builder once, coordinator once
  with `~/workspace/makefun/playtest-pointclick.mjs`, serve.ts + cached
  chromium-headless-shell 1255, real browser, CDP clicks/keys): title →
  click starts → locked-mailbox refusal → drawer key → Wren hint →
  mailbox unlock → cat → stamp combine → crane → WIN (9 clicks, best 9)
  → R restarts (stage 0, items letter+stamp) → M mutes on/off.
  0 console errors, 0 failed requests (both runs).
- Screenshots are real renders of this code (1280x800 JPEG, quality 85):
  `1-cover.jpg` (83,493 B, title + post-office scene + Pip + Mrs. Wren),
  `2-play.jpg` (111,320 B, drawer open, key found, Wren dialogue, 3-item
  inventory), `3-crane.jpg` (106,688 B, mailbox open with paper crane,
  stamped letter, dialogue), `4-end.jpg` (57,821 B, DELIVERED! win screen
  + crane flying to the moon). Each viewed by the builder; coordinator
  viewed all four — character large and readable, 5–6 labeled hotspots
  visible, dialogue text big and clear, inventory strip always visible.
- `main.ts` local runs (twice, coordinator): exit 0 both times,
  `dossier.json` 540,538 bytes, sha256
  `3a3df1da866c8f42eb88fdcb6f0e2117b08e184281bf846bd1a793cb7dd55a2e`,
  byte-identical across both runs and identical to the builder's runs.
  No `chmod` anywhere in main.ts.
- Grader-equivalent local validation DONE (twice by the coordinator):
  `main.ts` run as user 65534 (setpriv, cwd /, read-only /tmp/grader-bot
  copy 0444/0555, root-owned /tmp/grader-out* 777) exits 0 both times;
  both dossiers byte-identical to each other and to the local run (sha256
  `3a3df1da…`, 540,538 bytes); /output left untouched (777, still
  root-owned). It never chmods `/output` itself — the Skywright-chmod-trap
  fix holds (main.ts is the starter's, header comment only).
- `main.ts` differs from the kit starter only in its header comment
  (game description); `vendor/makefun-game.ts`, `LICENSE` and `serve.ts`
  are byte-identical to the starter. `vendor/makefun-game.ts` sha256
  matches the kit starter exactly:
  `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`.
  LICENSE is the kit starter's (MIT). README.md follows the
  requirements `readme_template` (badges + description + run command +
  make.fun footer; repo name `letters-to-the-moon`, owner Trojians,
  referral `zt1sj6ze`).
- `game/` gate checks: zero `http://`/`https://` references, no symlinks,
  11 files, 58,113 bytes, index.html 958 bytes.
- Local Node is v24.22.1 (the grader runs Node 22; main.ts is the kit
  starter's, which targets Node 22.18+, and uses only erasable TS syntax).
- Repo created 2026-12-06T22:25:57Z, after the competition opened
  2026-12-06T20:00:00Z; public, main branch, tip 5fea5494 verified via
  `git ls-remote`.

## Known issues / open points

1. The full kit `check` is NOT done (steps 1–2 above stay with the main
   chat); the only remaining steps are bundle → check → submit.
2. Two small fixes were made during the builder's verification and
   re-tested: the "Mrs. Wren" label overlapped the mailbox's MOON POST
   lettering (moved left), and the drawer showed closed after opening
   (now visibly pulled open).
3. `/opt/meta-chromium/chrome` would not start in this environment
   (requires `/tmp/webgl-policy.txt`, which no longer exists); the
   Playwright-cached `chromium-headless-shell` was used instead, as in
   prior rounds. `~/workspace/makefun/launch-pointclick.sh` already uses it.
4. The builder's run logged a few failed exec calls (exit 1 / SIGTERM
   from stopping the test server/Chrome); all were test-harness noise,
   and every verification above was re-run clean afterwards by the
   coordinator.
5. Win screen "Fewest clicks" is deterministic (staged minimum is 4
   clicks; a fresh profile also yields 4).
