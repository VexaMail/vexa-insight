# Purge the pre-rewrite history from the laptop's clone

## Summary

On 2026-09-10 `main` was rewritten and force-pushed to remove client
screenshots and assistant trailers, and the remote repository was recreated.
The laptop's clone was offline through the whole operation, so it may still
hold the old objects. It answers ping but refuses SSH, so nobody has reached
it. This is an operations runbook, not a code change. The one-line recipe in
the backlog task (fetch, reset, expire reflogs, gc) removes only what hangs
off `main`; it does not touch local branches, tags, stashes, linked
worktrees, other remotes, `refs/original`, `refs/archive`, `ORIG_HEAD`, tool
directories inside `.git`, or copies outside the repository, and it destroys
unpushed work without a warning. This spec gives a complete procedure with a
verification step that proves old objects are gone, a script the owner can run
in a local terminal on that machine, and the interim measures while it stays
unreachable. A read-only check of this Mac's clone found a leftover
pre-rewrite ref, so the "this Mac was cleaned" statement needs re-verifying
too.

## Current state

All facts about the laptop come from the backlog task
`todo/open/t-daf1cf93-e38f-4d16-88b6-617606ce0af3.json`; nothing on the laptop
was inspected (not verified).

- Task state is `blocked`, kind `waiting`. Its blocker text: the rewrite and
  force-push were on 2026-09-10; the remote was recreated; the laptop clone was
  offline throughout, so it may still hold the old objects; this Mac and the
  Mac mini were both cleaned; the laptop answers ping but refuses SSH on port
  22, so Remote Login is off.
- The task's `unblock` field offers: enable Remote Login, or run in a local
  terminal on the laptop:
  `git fetch --prune --prune-tags --force && git reset --hard origin/main &&
  git reflog expire --expire=now --all && git gc --prune=now`.
- No project document records this event: a search for "rewrite", "purge" and
  "force-push" in `docs/UPDATING.md`, `docs/public-website.md` and
  `docs/adr/0009-secret-key-out-of-the-database.md` matched only unrelated
  text (a database file rewrite, a CDN cache purge, an ADR wording note). The
  backlog task is the only record found.
- What the rewrite removed, per the task and project memory: client
  screenshots and assistant trailers. Current `main` still carries product
  screenshots, for example `docs/screenshots/dashboard.png`
  (`git log --all --diff-filter=A --name-only -- '*.png'`), so the screenshot
  file names alone cannot identify the old objects; the runbook therefore
  identifies old objects by comparing object lists, not by name.

Read-only observations of this Mac's clone, re-checked on 2026-12-08 (git
2.56.1; `git count-objects -v` reports about 2650 loose objects, 3 packs,
`garbage: 0`; there is no alternates file):

- Verified: `git for-each-ref refs/original` prints exactly one ref,
  `32e1cc3c75e51a81922ce5fdbe13f89770c227a1 refs/original/refs/heads/main`,
  and `.git/packed-refs:29` holds the same line. `refs/original/` is the
  backup namespace that history-rewriting tools leave behind. `git log -1`
  on it shows `2026-09-10 19:52:26 +0200 docs(backlog): log the open-source
  readiness audit (#32)`. `git merge-base --is-ancestor` of that commit and
  `main` exits 1 (not an ancestor), and `git log --oneline
  main..refs/original/refs/heads/main | wc -l` prints 11, as does
  `git rev-list refs/original/refs/heads/main ^main | wc -l`. The 11 commits
  date from 2026-09-10 (17:58 to 19:52 local time) and every subject also
  exists on `main`, so they are the pre-rewrite versions of commits that
  `main` now carries under new hashes.
- What the rewrite left or removed in commit messages: the repository holds 5
  commits with a `Co-authored-by` trailer, all on `main`, and all name only the
  dependency bot and the repository owner, so no assistant co-author trailer
  survives. A different trailer, a session-link line beginning with the
  assistant vendor's name and `-Session:`, appears in the messages of 50
  commits on `main` and in all 11 commits reachable only through the old ref.
  Whether that trailer was meant to be stripped by the rewrite is not
  established; the acceptance check below covers it. No image file appears in
  the names changed by those 11 commits (`git log --name-only`), so the
  screenshots are not what makes them differ; the cause is not established.
  Conclusion: this Mac is not provably clean until that ref is removed and the
  objects are pruned.
- `git for-each-ref refs/archive` lists 4 refs
  (`refs/archive/2026-11-18/bot/...`), and `git branch` lists 23 local
  branches and 30 remote-tracking refs. These are newer than the
  rewrite (their commits are dated October and November 2026) so they are
  unlikely to carry old objects, but only an object-list comparison can say.
- Non-git tool directories exist inside `.git`: editor and review-tool state
  directories (the largest is 4.6 MB), `gk`, `lfs` (88 KB),
  `sg-reviewed-diffs` and `sg-reviewed-shas`, plus one `sg-hook-once-*` file.
  List them with `ls .git` to see the exact names. Their contents were not
  read. Any of them can hold copies of diffs or file contents that `git gc` never touches.
- `.git/ORIG_HEAD` exists in this clone (listed by `ls .git`). `git reset
  --hard` sets `ORIG_HEAD` to the previous `HEAD`, so the task's own recipe
  writes the old tip into that file. Whether `git gc` treats it as a root was
  not verified; delete it either way.
- `git stash list` and `git worktree list` on this Mac show no stashes and a
  single worktree. The laptop may differ.
- Installed on this Mac: `git-lfs/3.8.1`. Whether the laptop has it, or any
  pointer files, is not verified.

Why the recipe is incomplete (reasoning from git behaviour, each point marked
for verification on the laptop):

1. `git reset --hard` discards uncommitted work and does not warn about local
   commits not on the remote; a clone that was offline for months may hold
   unpushed work.
2. `git gc --prune=now` removes only objects unreachable from every ref and
   every reflog. A local branch, tag, stash, `refs/original/*`, `refs/archive/*`
   or `refs/remotes/<other>/*` that still reaches an old commit keeps all of its
   objects.
3. Linked worktrees keep their own `HEAD`, index and reflog under
   `.git/worktrees/`; a worktree on an old commit also roots it.
4. After the recreate, the laptop's `origin/*` tracking refs point at commits
   that no longer exist remotely. `fetch --prune` deletes them, but only for
   `origin`; other remotes are untouched.
5. Packed objects: unreachable objects inside packs are dropped by a full
   repack; recent git versions use cruft packs, so verification must not rely
   on `git gc` output.
6. Nothing in the recipe proves the result.

## Design

Treat the clone as a place that may contain unique work and old objects at the
same time, so the procedure is: inventory, preserve unique work as plain
files, record a witness list of the old-only objects, remove every ref that is
not the new `main`, repack, then prove the witness objects are gone. Re-cloning
is the simpler alternative when the inventory shows nothing unique; the spec
prefers it because it needs no ref surgery and cannot leave a reachable old
object behind.

Decision tree, run on the machine itself:

- Inventory finds no local-only commits, stashes, linked worktrees or ignored
  files worth keeping: move the old checkout to a quarantine name, clone anew,
  verify, then delete the quarantine (`trash <path>`; see the owner's file
  deletion rule). Backups of the old directory are handled in step 7.
- Inventory finds unique work: preserve it as patches and plain files, then do
  the in-place purge below.

Alternatives rejected:

- `git filter-repo` or any second rewrite on the laptop: the remote already
  has the clean history; fetching it is enough.
- `git gc --aggressive`: slower and no more thorough than an explicit
  `repack -a -d` plus `prune`.
- Waiting for the laptop to come online by itself: the exposure persists as
  long as the old objects exist, and the owner decided to purge.
- Remote-side measures such as deleting objects on the remote: the remote is
  already new; the exposure is only the local copy and its backups.

### Interim while the machine is unreachable

- Record the state on the backlog task: keep it `blocked`, name the smallest
  unblock (a person at the laptop runs the script below, or Remote Login is
  enabled), and set a `check_on` date so it resurfaces. This is a write to the
  backlog, so the owner or an authorised session does it with `tadu set`.
- Keep the old clone from re-publishing the old history. A plain `git push`
  from it is rejected because its `main` is not an ancestor of the new `main`;
  only a forced push would succeed. Confirm the remote's `main` rejects forced
  pushes (branch protection or ruleset). Whether that is configured was not
  verified; check it read-only with the repository host's API. If the laptop
  stays dark for long, ask the owner whether to revoke or rotate its access
  credentials; that is a credential action and needs explicit approval.
- Do not try to reach the machine through other remote-access tools unless the
  owner has already enabled them; Remote Login being off is deliberate or a
  default, and turning it on remotely is not possible without access.
- Treat the screenshots in the old history as exposed to anyone with the
  laptop or its backups until the purge is proven.

## Data model

No change. This runbook edits a local git repository on a workstation; the
application, its schema and its migrations are not involved.

## Steps

All commands run in the clone's top-level directory on the laptop. Use a
scratch directory outside the repository, for example
`$HOME/tmp-history-purge`, for the witness list and patches, and delete it at
the end. Nothing leaves the machine.

### 1. Inventory (read-only)

```sh
git --version
git remote -v
git status --porcelain=v1 --ignored
git stash list
git worktree list
git branch -vv
git log --branches --not --remotes=origin --oneline
git for-each-ref --format='%(refname)' | grep -v '^refs/remotes/origin/'
git config --get-regexp '^(remote|branch|gc|core\.hooksPath|core\.alternate)'
test -e .git/objects/info/alternates && cat .git/objects/info/alternates
git lfs ls-files 2>/dev/null | head
ls -A .git
```

What each answer decides: dirty or ignored files and unpushed commits are
unique work (step 2); every ref that is not `refs/remotes/origin/*` is a
candidate for removal (step 5); a non-empty `alternates` file means objects
are borrowed from another repository, which must be purged or dissociated
first (`git repack -a -d` after removing the file once nothing else needs it).

### 2. Preserve unique work as plain files

Do not use `git bundle` or `git clone --mirror` as the backup: they carry the
old objects along. Instead:

- For each unpushed local commit that is real work: `git format-patch
  --stdout origin/main..<branch> > $HOME/tmp-history-purge/<name>.patch`, then
  read the patch and keep it only if it contains no screenshot or other
  removed content. A binary patch of an image is a copy of the object.
- Copy dirty tracked files and ignored files that matter (for example local
  environment files or database files) with `cp -p` into the scratch
  directory; exclude `.git`.
- Record stash contents the same way: `git stash show -p stash@{N}` to a patch.

Stop here and ask the owner if anything unique is large or ambiguous.

### 3. Record the witness list of old-only objects

Before changing anything, list every object reachable from any ref or reflog
and subtract the objects of the new `main`:

```sh
W=$HOME/tmp-history-purge
git fetch origin --prune --prune-tags --force
git rev-list --objects --all --reflog | cut -d' ' -f1 | sort -u > $W/all.txt
git rev-list --objects origin/main | cut -d' ' -f1 | sort -u > $W/new.txt
comm -23 $W/all.txt $W/new.txt > $W/witness.txt
wc -l $W/all.txt $W/new.txt $W/witness.txt
```

`witness.txt` holds the ids of everything that is not part of the new `main`.
It includes legitimate unmerged work from step 2 (already preserved) as well as
the old history. If `witness.txt` is empty after the fetch, the clone holds
nothing beyond the new `main` and the later steps are only confirmation. Keep
`witness.txt` out of any shared place: it lists object ids, which are not
sensitive by themselves, but pair them with paths if you inspect further.

### 4. Make the new `main` the only history

```sh
git checkout --detach origin/main        # leave any old local branch
git branch -f main origin/main
git checkout main
git reset --hard origin/main
git clean -ndx                           # review; add -f only after reading it
```

`git clean -ndx` is a dry run: it lists ignored files, which step 2 should have
copied out. Run `git clean -fdx` only when the list holds nothing wanted.

### 5. Remove every other ref and reflog

```sh
git for-each-ref --format='%(refname)' \
  | grep -v -E '^refs/(heads/main|remotes/origin/)' \
  | xargs -n1 git update-ref -d
git remote | grep -v '^origin$' | xargs -n1 git remote remove
git worktree list --porcelain          # remove each extra worktree
git worktree prune
git stash clear
rm -f .git/ORIG_HEAD .git/FETCH_HEAD .git/MERGE_HEAD
git reflog expire --expire=now --expire-unreachable=now --all
```

`update-ref -d` also deletes `refs/stash`, `refs/original/*`, `refs/archive/*`,
`refs/replace/*` and local tags; `fetch --prune-tags` in step 3 already removed
tags that the remote lacks. For each linked worktree, run `git worktree remove
--force <path>` only after checking that the directory has nothing unique, and
delete it with `trash`. Because step 5 deletes refs wholesale, it relies on
step 2 having saved everything.

### 6. Remove non-object copies and repack

```sh
ls -A .git                      # compare with step 1; inspect tool directories
git lfs prune 2>/dev/null || true
rm -rf .git/lfs/objects         # only if `git lfs ls-files` showed no pointers
git repack -a -d -f --cruft --cruft-expiration=now
git prune --expire=now
git gc --prune=now
git count-objects -v
```

Tool state inside `.git` that is not git data (for example directories named
after editors or review tools, which exist on this Mac) can hold copies of
diffs. Open them, decide per directory, and delete what is only a cache. The
`rm` of the LFS store is skipped when any pointer is present.

### 7. Verify, and only then declare done

```sh
git for-each-ref                       # only refs/heads/main and origin/*
git rev-list --objects --all --reflog | cut -d' ' -f1 | sort -u > $W/after.txt
comm -12 $W/after.txt $W/witness.txt | wc -l      # expect 0
git cat-file --batch-check < $W/witness.txt | grep -vc missing   # expect 0
git fsck --unreachable --no-reflogs --no-dangling | wc -l        # expect 0
git count-objects -v                   # garbage: 0, size-garbage: 0
git log --all --oneline | wc -l        # equals the origin/main count
git rev-parse HEAD origin/main         # identical
```

The authoritative result is the second command: every id in the witness list
must report `missing`. If any id is still present, find the root with `git
rev-list --all --reflog` or search the object directories (`find
.git/objects -name '<rest-of-id>'`), remove it and repeat. Preserved unique work
from step 2 appears in the witness list by design; those ids may legitimately
remain only if the work was kept as commits on purpose, in which case they must
be on a branch the owner chose to keep, and the verification expectation is
adjusted by hand.

### 8. Outside the repository

- Time Machine or other backup snapshots of the clone and its parent folder:
  exclude the folder from future backups; old snapshots can only be removed by
  deleting them from the backup volume, which is the owner's decision (on an
  external volume, space returns only when its Trash is emptied).
- Cloud-synced folders: check whether the clone lives under a synced path; if
  so, the host's version history may keep deleted objects.
- Other copies: archives, `git bundle` files, build or container contexts,
  editor local history and any second clone of the project on the machine
  (`find ~ -name '*.pack' -path '*vexa*'` is a starting point; adjust to the
  directory layout).
- Delete the scratch directory with the witness list and patches when the work
  is finished, and, if a quarantine copy of the old checkout was made in the
  re-clone path, delete it with `trash` after the owner confirms.

### 9. Apply the same verification to the other machines

This Mac's clone shows `refs/original/refs/heads/main` in
`.git/packed-refs:29` (see Current state). Run steps 3 to 7 here and on the
Mac mini as well, even though both were reported cleaned. Deleting that ref on
this Mac is a destructive local change: do it only with the owner's
confirmation, after running step 3 so the witness list proves the result.

### 10. Close out

Record the outcome with `tadu close` and the evidence (the verification
numbers, never object ids or paths from the old history), then remove the
scratch directory.

## Acceptance checks

- On each of the laptop, this Mac and the Mac mini: `git for-each-ref` shows
  only `refs/heads/main` and `refs/remotes/origin/*` (plus deliberately kept
  work).
- The witness comparison from step 7 reports 0 present objects.
- `git fsck --unreachable --no-reflogs --no-dangling` prints nothing and
  `git count-objects -v` shows `garbage: 0`.
- `git rev-parse HEAD` equals `git rev-parse origin/main`, and
  `git status --porcelain` is empty.
- `ls -A .git` contains no directory whose content was not reviewed in step 6,
  and no `ORIG_HEAD`.
- A search of the clone's reachable history for assistant co-author trailers
  and for session-link trailers returns nothing, for example `git log --all -i
  -E --grep='^(co-authored-by|<vendor>-session):.*(<assistant name pattern>)'
  --oneline | wc -l` prints 0 (use the real vendor and name pattern on the
  machine; this document does not spell them). On `main` itself this check
  currently fails for the session-link trailer (50 commits, see Current
  state), so decide first whether that trailer is in scope for the purge.
- The backlog task is closed with that evidence, or stays blocked with the
  exact unblocking action and a `check_on` date.
- Remote side, read-only: `git ls-remote origin` lists only the expected
  branches and tags, and `main` rejects forced pushes (not verified here).

## Risks and open questions

- Unique work on the laptop may be lost if step 2 is skipped; the script stops
  before destructive steps when it finds any. The owner decides what to keep.
- Backups and synced folders may keep old objects after a successful purge;
  that part cannot be verified from inside the repository.
- It is not known whether the laptop has the old objects at all; it may have
  fetched nothing since August. Step 3 answers that cheaply and read-only
  before anything is deleted.
- The remaining Time Machine and cloud-version-history copies are the owner's
  call; this spec only names them.
- Whether `main` on the remote rejects forced pushes, and whether the laptop's
  credentials should be rotated while it stays dark, are open questions for the
  owner; neither was verified.
- `git cat-file --batch-check` and `comm` assume a POSIX shell; the laptop runs
  macOS, where both are available.
- The clone on this Mac still has `refs/original/refs/heads/main` and, until it
  is purged, the claim that this Mac was cleaned should be treated as
  unverified.
