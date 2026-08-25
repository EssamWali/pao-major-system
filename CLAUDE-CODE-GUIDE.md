# Claude Code: A Complete Reference

> Written against **Claude Code 2.1.241** as installed on this machine (Windows 11, PowerShell).
> Every flag, subcommand, and path below was verified against `claude --help` on this build
> rather than quoted from memory. Other versions may differ — `claude --help` is always the
> authority, and `/help` inside a session lists the slash commands your build actually has.

---

## Table of contents

1. [The mental model](#1-the-mental-model)
2. [Launching and sessions](#2-launching-and-sessions)
3. [The interactive loop](#3-the-interactive-loop)
4. [Permissions](#4-permissions)
5. [Settings](#5-settings)
6. [Context: CLAUDE.md, memory, compaction](#6-context-claudemd-memory-compaction)
7. [Skills and slash commands](#7-skills-and-slash-commands)
8. [Subagents](#8-subagents)
9. [Hooks](#9-hooks)
10. [MCP](#10-mcp)
11. [Plugins](#11-plugins)
12. [Background and recurring work](#12-background-and-recurring-work)
13. [Git and GitHub](#13-git-and-github)
14. [Headless mode and scripting](#14-headless-mode-and-scripting)
15. [Models and effort](#15-models-and-effort)
16. [Beyond the terminal](#16-beyond-the-terminal)
17. [Windows and PowerShell specifics](#17-windows-and-powershell-specifics)
18. [Where everything lives](#18-where-everything-lives)

---

## 1. The mental model

**The short version:** Claude Code is not a chatbot that prints code for you to paste. It is
an *agent* with direct access to your filesystem, shell, and network, running a loop.

The loop is:

```
your prompt
   ↓
Claude thinks
   ↓
Claude calls a tool  ──►  the harness executes it  ──►  result returns to Claude
   ↓                          (permission check here)
Claude thinks again  ──►  calls another tool ──► ... repeat ...
   ↓
Claude stops calling tools and writes you a reply
```

Three consequences follow from this, and most of the rest of this guide is downstream of them:

- **Claude does not "know" your code.** It discovers your code by calling `Read`, `Grep`,
  `Glob`, and `Bash`, exactly the way you would. If it hasn't read a file, it hasn't seen it.
  This is why context (§6) matters so much.
- **The harness, not Claude, decides what runs.** Permissions (§4) and hooks (§9) sit between
  the model's intent and actual execution. Claude can *want* to run `rm -rf /`; the harness is
  what stops it.
- **Everything is stateful within a session and discarded between them.** The conversation
  transcript is the only working memory. When you close the terminal, it's gone unless you
  resume it (§2) or wrote it down (§6).

### The tools

The built-in tool set, roughly grouped:

| Group | Tools | Notes |
|---|---|---|
| Read | `Read`, `Glob`, `Grep` | `Read` handles text, images, PDFs, notebooks. `Grep` is ripgrep. |
| Write | `Write`, `Edit`, `NotebookEdit` | `Edit` does exact string replacement; the file must be read first. |
| Execute | `Bash`, `PowerShell` | On Windows you get both — see §17. |
| Web | `WebSearch`, `WebFetch` | |
| Delegate | `Agent`, `Workflow` | Subagents and multi-agent orchestration (§8). |
| Meta | `Skill`, `ToolSearch`, `TodoWrite` | |
| Interaction | `AskUserQuestion`, `ExitPlanMode` | |

You can constrain the set at launch with `--tools`:

```powershell
claude --tools "Read,Grep,Glob"        # read-only agent
claude --tools ""                       # no tools at all — pure chat
claude --tools default                  # everything (the default)
```

**Deferred tools.** Not every tool schema is loaded up front — rarely-used and MCP tools are
"deferred," visible by name only, and Claude loads their full schema on demand via
`ToolSearch`. This keeps the system prompt small. You'll occasionally see Claude call
`ToolSearch` before using something unusual; that's this mechanism, not confusion.

---

## 2. Launching and sessions

### Starting

```powershell
claude                          # interactive session in the current directory
claude "fix the failing test"   # interactive, but seeded with a first prompt
claude -p "what does app.py do" # print the answer and exit (headless, §14)
```

The working directory matters: it scopes file access, `CLAUDE.md` discovery, project settings,
and where the session is filed for `--continue`.

### Resuming

| Command | Effect |
|---|---|
| `claude -c` / `--continue` | Resume the most recent conversation **in this directory** |
| `claude -r` / `--resume` | Interactive picker of past sessions |
| `claude -r <session-id>` | Resume a specific session |
| `claude -r "search term"` | Picker filtered by a search term |
| `claude --fork-session` | With `-c`/`-r`: branch off into a *new* session ID instead of continuing the original |
| `claude --session-id <uuid>` | Force a specific session ID (must be a valid UUID) |
| `claude --from-pr [n]` | Resume the session linked to a PR, or pick from a list |

`--fork-session` is the underrated one. Use it when you want to try a different approach from
a known-good point without destroying the original thread.

### Naming and finding sessions

```powershell
claude -n "auth refactor"       # display name in the prompt box, /resume picker, terminal title
```

Worth doing habitually once you run more than two sessions.

### Directory access

Claude can only touch the working directory by default. To widen it:

```powershell
claude --add-dir "D:\Projects\shared-lib" "D:\Projects\configs"
```

### Git worktrees

```powershell
claude -w                       # new git worktree for this session, auto-named
claude -w feature-x             # named worktree
```

The session works on an isolated checkout, so parallel sessions don't collide on the same
files. Inside a session, the `EnterWorktree`/`ExitWorktree` tools do the same thing mid-flight.
On macOS with iTerm2 or tmux, `--tmux` adds a pane per worktree.

### Troubleshooting launches

| Command | Purpose |
|---|---|
| `claude doctor` | Health check of the installation (also `/doctor` in-session, which can fix things) |
| `claude --safe-mode` | Start with **all** customizations off — CLAUDE.md, skills, plugins, hooks, MCP, custom agents, output styles, keybindings. Auth, models, built-in tools and permissions still work. Sets `CLAUDE_CODE_SAFE_MODE=1`. |
| `claude --bare` | Even more minimal: skips hooks, LSP, plugin sync, auto-memory, keychain reads, CLAUDE.md auto-discovery. Auth is strictly `ANTHROPIC_API_KEY` or `apiKeyHelper`. For reproducible/scripted runs. |
| `claude -d` / `--debug [filter]` | Debug output, optionally filtered: `--debug "api,hooks"` or `--debug "!1p,!file"` to exclude |
| `claude --debug-file <path>` | Write debug logs to a file (implies debug mode) |
| `claude --verbose` | Override the verbose setting |

`--safe-mode` is the first thing to reach for when a session behaves strangely after you've
added a hook or plugin. If the problem vanishes in safe mode, it's your config.

### Other subcommands

```powershell
claude update                   # check for and install updates (alias: upgrade)
claude install [stable|latest|<version>]   # install the native build
claude auth login | logout | status
claude import codex             # import config from Codex or Gemini CLI (--dry-run available)
claude project purge [path]     # delete all Claude state for a project (transcripts, tasks, history)
claude setup-token              # long-lived auth token (requires a Claude subscription)
```

---

## 3. The interactive loop

### The prompt box

Type a message and hit Enter. Beyond that:

| Prefix | Meaning |
|---|---|
| `!` | Run the rest of the line as a shell command **yourself**, directly. Output lands in the conversation so Claude sees it. Perfect for interactive things Claude can't do — `! gcloud auth login`, `! npm login`. |
| `@` | File/directory mention with autocomplete — `@src/app.py`. Pulls the file into context explicitly. |
| `#` | Write to memory. `# always use pytest, not unittest` appends to a CLAUDE.md. |
| `/` | Slash command / skill (§7). |

### Keyboard

These are the defaults; they're rebindable (see below).

| Key | Action |
|---|---|
| `Esc` | Interrupt Claude mid-turn — stops tool execution, keeps the session |
| `Esc` `Esc` | Rewind: jump back to an earlier point in the conversation |
| `Ctrl+C` | Cancel current input; twice quits |
| `Ctrl+D` | Exit the session |
| `Ctrl+L` | Clear the screen |
| `Ctrl+R` | Reverse-search your prompt history |
| `Shift+Tab` | Cycle permission mode (§4) — the fastest way into plan mode |
| `Up` / `Down` | Prompt history |
| `Ctrl+V` | Paste an image (screenshots work — Claude can see them) |
| `Ctrl+]` | Reopen the most recent Artifact from this session |
| `\` + Enter | Newline without submitting (or `Option+Enter` / `Shift+Enter` depending on terminal) |

**Queued messages:** you can keep typing while Claude works. Messages queue and get delivered
at the next turn boundary. You don't have to wait.

**Rebinding:** `~/.claude/keybindings.json`. Ask Claude to set it up — the `keybindings-help`
skill handles the format.

### Useful built-in slash commands

Run `/help` for your build's full list. The ones worth knowing:

| Command | Purpose |
|---|---|
| `/help` | List commands |
| `/clear` | Wipe the conversation, keep the session |
| `/compact [instructions]` | Summarize the conversation to reclaim context (§6) |
| `/context` | Show what's consuming your context window |
| `/config` | Settings UI — theme, model, notification prefs |
| `/model` | Switch model mid-session |
| `/doctor` | Full health check, can fix problems |
| `/init` | Generate a `CLAUDE.md` for the current project |
| `/memory` | Edit memory files |
| `/permissions` | View and edit permission rules |
| `/mcp` | MCP server status and auth |
| `/agents` | Manage subagent definitions |
| `/hooks` | Manage hooks |
| `/resume` | Session picker |
| `/cost` | Token/cost usage for the session |
| `/export` | Export the conversation |
| `/vim` | Vim keybindings in the prompt box |
| `/fast` | Toggle fast mode (Opus with faster output — not a smaller model) |
| `/artifacts` | List published Artifacts; `o` opens, `c` copies link |
| `/tasks` | Background tasks and watches |
| `/status` | Session status |
| `/bug` | Report a bug to Anthropic |

---

## 4. Permissions

**The short version:** every tool call is checked against rules before it runs. The permission
*mode* sets the default posture; the *rules* carve out exceptions.

### Modes

Cycle with `Shift+Tab`, or set at launch with `--permission-mode`:

| Mode | Behaviour |
|---|---|
| `manual` | Ask before every non-allowlisted action. Safest, most interruptions. |
| `acceptEdits` | File edits auto-approved; commands still prompt. The common working mode. |
| `plan` | **Read-only.** Claude explores and writes a plan but cannot edit, run non-readonly commands, or change config. Exits via `ExitPlanMode`, which asks you to approve the plan. |
| `auto` | Claude decides per-call whether it needs to ask, based on risk. |
| `dontAsk` | Suppress prompts without full bypass. |
| `bypassPermissions` | No checks at all. **Only in sandboxes without network access.** |

Plan mode deserves emphasis: for anything non-trivial, starting in plan mode and reviewing the
plan before approving is the single highest-leverage habit in this tool. You catch a wrong
approach in 30 seconds of reading instead of after 40 tool calls.

`--dangerously-skip-permissions` enables bypass mode as the default;
`--allow-dangerously-skip-permissions` merely makes it *available* to switch into. The
distinction matters.

### Rules

Rules live under `permissions` in any settings file (§5):

```json
{
  "permissions": {
    "allow": ["Bash(git status)", "Bash(git diff:*)", "Read(**)"],
    "ask":   ["Bash(git push:*)"],
    "deny":  ["Read(./.env)", "Read(./secrets/**)", "Bash(curl:*)"],
    "additionalDirectories": ["../shared-lib"],
    "defaultMode": "acceptEdits"
  }
}
```

Evaluation order is **deny → ask → allow**. Deny always wins; it is the right place for
secrets and anything you never want touched.

### Rule syntax

- `ToolName` — the whole tool: `Edit`, `WebFetch`
- `ToolName(specifier)` — scoped. The specifier's meaning depends on the tool.
- `Bash(git status)` — that exact command only
- `Bash(git diff:*)` — `git diff` with any arguments (`:*` is the prefix wildcard)
- `Bash(npm run test:*)` — prefix match
- `Read(./src/**)` / `Edit(**/*.ts)` — gitignore-style path patterns
- `WebFetch(domain:docs.anthropic.com)` — domain scoping
- `mcp__server__tool` — a specific MCP tool; `mcp__server` for a whole server

A caution the local `settings.json` on this machine illustrates well: rules accumulate. When
you approve something at a prompt with "always allow," it's written permanently. Over months
you end up with dead one-shot rules like `Bash(taskkill /F /PID 4064)` — harmless but noise,
and occasionally over-broad. Reviewing `/permissions` periodically is worth the two minutes.

Also note the pattern trap: `Bash(python -c ' *)` looks specific but effectively allows *any*
Python code to run. Prefix wildcards on interpreter invocations are near-equivalent to
allowing arbitrary execution. Be deliberate about those.

### Per-launch overrides

```powershell
claude --allowedTools "Read Grep Glob" --disallowedTools "Bash(git push:*)"
```

Both accept comma- or space-separated lists. Essential for CI (§14).

---

## 5. Settings

Settings are JSON, merged from several sources. Highest precedence first:

1. **Enterprise policy** — managed, can't be overridden. On Windows:
   `C:\ProgramData\ClaudeCode\managed-settings.json`
2. **CLI flags** — `--settings <file-or-json>`, `--model`, etc.
3. **`.claude/settings.local.json`** — project-local, personal. Gitignore this.
4. **`.claude/settings.json`** — project, checked into the repo. Team-shared.
5. **`~/.claude/settings.json`** — user-global, applies everywhere.

Control which sources load at all:

```powershell
claude --setting-sources user,project     # skip local
claude --settings ./ci-settings.json      # extra file
claude --settings '{"permissions":{"defaultMode":"plan"}}'   # inline JSON
```

### Keys worth knowing

```json
{
  "model": "opus",
  "theme": "dark-ansi",
  "permissions": { "allow": [], "ask": [], "deny": [], "defaultMode": "acceptEdits" },
  "env": { "PYTHONUNBUFFERED": "1" },
  "hooks": { },
  "includeCoAuthoredBy": true,
  "cleanupPeriodDays": 30,
  "agentPushNotifEnabled": true,
  "outputStyle": "default",
  "statusLine": { "type": "command", "command": "~/.claude/statusline.sh" },
  "apiKeyHelper": "/path/to/script-that-prints-a-key",
  "autoUpdates": true,
  "worktree": { "baseRef": "fresh" }
}
```

- `env` injects environment variables into every session's shell — the clean fix for things
  like Python's UTF-8 output problems on Windows.
- `includeCoAuthoredBy: false` removes the Claude co-author trailer from commits.
- `statusLine` runs a command to render a custom status bar (the `statusline-setup` agent
  configures this for you).
- `worktree.baseRef`: `fresh` branches from `origin/<default>`, `head` from your local HEAD.

**Don't hand-edit blindly.** `/config` covers the common ones, and the `update-config` skill
exists precisely for settings and hook edits — it knows the schema and validates.

---

## 6. Context: CLAUDE.md, memory, compaction

**The short version:** context is the scarce resource. Everything Claude knows in a turn is
the system prompt + your CLAUDE.md files + the conversation so far + whatever files it has
read. Manage it deliberately.

### CLAUDE.md

The persistent project brief, auto-loaded at session start. Discovery walks up from the
working directory, so all of these load and merge:

```
D:\Projects\Python\PAO Major System\CLAUDE.md   ← project
D:\Projects\Python\CLAUDE.md                     ← parent, if present
C:\Users\Essam\.claude\CLAUDE.md                 ← user-global, all projects
```

Plus `CLAUDE.local.md` for personal, gitignored notes.

Generate a starting point with `/init`. What actually earns its place in one:

- Build, test, lint, and run commands — the exact invocations
- Architecture in a few sentences: what talks to what
- Conventions that aren't inferable from the code (naming, error handling, commit style)
- Landmines: "don't touch `legacy/`", "migrations are manual", "the test suite needs Docker up"

What does *not* belong: anything Claude can read from the code in ten seconds, exhaustive file
listings, or history. Every token in CLAUDE.md is spent on *every* turn of *every* session, so
a bloated one is a permanent tax. Keep it under a page or two.

**Imports:** pull in other files with `@path`:

```markdown
See @README.md for setup and @docs/architecture.md for the system design.
```

Imports are recursive up to five levels deep.

**Quick appends:** typing `# use pytest, not unittest` in the prompt box writes that line to a
CLAUDE.md, with a picker for which one.

### Memory directory

Separate from CLAUDE.md, sessions can keep a file-based memory under
`~/.claude/projects/<project-slug>/memory/`. One fact per file with frontmatter, indexed by a
`MEMORY.md`. It's for durable facts about you and the project — preferences, corrections,
constraints — not for things the repo already records. Claude writes to it; you can read and
prune it.

For this project the slug is `D--Projects-Python-PAO-Major-System`.

### The context window and compaction

Claude Code runs a very large context window (up to 1M tokens on supported models), but you
will still fill it on long sessions — file reads and command output add up fast.

| Tool | What it does |
|---|---|
| `/context` | Breakdown of what's consuming the window right now. Start here. |
| `/compact [instructions]` | Summarize the conversation into a compact form and continue. Optional instructions steer what gets preserved: `/compact keep the API design decisions` |
| `/clear` | Full reset of the conversation, same session |
| `--autocompact <auto\|tokens>` | Set the auto-compaction threshold — `auto`, or a value from 100k to 1M |

Auto-compaction happens on its own when you approach the limit; the summary plus any
unsummarized remainder carries into the next window, so work continues uninterrupted.

**Practical habit:** `/clear` between unrelated tasks. Carrying 200k tokens of a finished
debugging session into a new feature makes Claude slower, more expensive, and more likely to
be confused by stale detail.

---

## 7. Skills and slash commands

**The short version:** a skill is a packaged set of instructions for a recurring task. Invoke
it with `/name`, or Claude invokes it automatically when the task matches its description.

Skills come from three places: built into Claude Code, provided by plugins, or written by you.

### Writing one

Create `.claude/skills/<name>/SKILL.md` (project) or `~/.claude/skills/<name>/SKILL.md` (global):

```markdown
---
name: deploy-staging
description: Deploy the current branch to staging. Use when the user asks to deploy, ship, or push to staging.
---

# Deploy to staging

1. Verify the working tree is clean and tests pass: `pytest -q`
2. Build: `docker build -t app:staging .`
3. Push: `./scripts/deploy.sh staging`
4. Confirm health at https://staging.internal/healthz
5. Report the deployed commit SHA back to the user.

If step 1 fails, stop and report — never deploy a dirty tree.
```

The `description` field is what Claude matches against to decide whether to auto-invoke, so
write it for *recognition*: include the words a user would actually say. The body is the
procedure.

Skills can include supporting files in their directory — reference docs, scripts, templates —
and reference them by relative path. The body only loads when the skill is invoked, so a long
skill costs nothing until used.

### Directory-scoped skills

In a monorepo, a skill under `apps/web/.claude/skills/` is listed with a path prefix
(`apps/web:deploy`) and takes precedence for work inside that directory.

### Legacy custom commands

Older-style commands live at `.claude/commands/<name>.md` — plain markdown prompts, with
`$ARGUMENTS` substitution. Skills are the modern form and can do more, but commands still work.

### Scaffolding

`claude plugin init <name>` scaffolds a plugin at `~/.claude/skills/<name>/` that auto-loads
next session. The `skill-creator` plugin from the official marketplace helps write good ones,
and `/skill-doctor` reports on skill health.

`--disable-slash-commands` turns all of it off for a session.

---

## 8. Subagents

**The short version:** a subagent is a fresh Claude instance with its own context window,
given a task, returning only its conclusion. Use it to keep large intermediate work out of
your main conversation.

### When it pays off

- **Broad search.** "Which files handle auth?" across a large repo would dump dozens of file
  excerpts into your context. A subagent reads them all and returns three paths.
- **Parallel independent work.** Three agents on three unrelated files at once.
- **Isolation.** Risky or messy exploration that you don't want polluting the main thread.

### When it doesn't

Single-fact lookups where you already know the file. The delegation overhead exceeds the cost
of just reading it.

### Built-in types

| Type | Purpose |
|---|---|
| `Explore` | Read-only search across many files. Returns locations, not audits. |
| `Plan` | Designs an implementation strategy, identifies critical files, weighs trade-offs. |
| `general-purpose` | Anything multi-step. |
| `claude` | Catch-all default. |
| `statusline-setup` | Configures your status line. |
| `fork` | Inherits your full conversation context — for continuing your work in the background. |

### Custom subagents

`.claude/agents/<name>.md`:

```markdown
---
name: test-writer
description: Writes pytest tests for a given module. Use when asked to add test coverage.
tools: Read, Write, Edit, Grep, Glob, Bash
model: sonnet
---

You write pytest tests. Match the existing test style in tests/.
Cover happy path, edge cases, and error handling. Do not modify source files.
```

Frontmatter controls the tool set, model, and reasoning effort. Omitting `tools` grants all.
Restricting tools is genuinely useful — a review agent with no `Edit` cannot "helpfully" change
your code.

Or define them inline for one session:

```powershell
claude --agents '{"reviewer":{"description":"Reviews code","prompt":"You are a code reviewer"}}'
```

Manage them interactively with `/agents`.

### Isolation and background

Subagents can run in their own git worktree (`isolation: "worktree"`) so parallel agents don't
fight over files — worth it only when they genuinely write concurrently, since each worktree
costs setup time and disk.

Agents run in the background; you're notified when they finish. You can continue a previously
spawned agent with `SendMessage` rather than starting a fresh one.

### Workflows

For deterministic multi-agent orchestration there's the `Workflow` tool: a JavaScript script
with `agent()`, `parallel()`, and `pipeline()` primitives, fanning out dozens of agents with
real control flow. It's powerful and expensive, and it's opt-in — Claude will not launch one
unless you ask ("use a workflow", "ultracode") or a skill does it for you.

---

## 9. Hooks

**The short version:** hooks are shell commands the *harness* runs at fixed points in the
lifecycle. Unlike instructions in CLAUDE.md, which Claude may or may not follow, hooks always
run. That's the whole point — determinism.

If you find yourself writing "always run X after editing" in CLAUDE.md, you want a hook.

### Events

| Event | Fires |
|---|---|
| `PreToolUse` | Before a tool executes — can block it |
| `PostToolUse` | After a tool succeeds |
| `UserPromptSubmit` | When you submit a prompt — can inject context or block |
| `Notification` | When Claude sends a notification |
| `Stop` | When Claude finishes responding — can force it to continue |
| `SubagentStop` | When a subagent finishes |
| `PreCompact` | Before compaction |
| `SessionStart` | Session start or resume — good for injecting current state |
| `SessionEnd` | Session ends |

### Configuration

In any settings file:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          { "type": "command", "command": "npx prettier --write \"$CLAUDE_FILE_PATHS\"" }
        ]
      }
    ],
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          { "type": "command", "command": "python .claude/guard.py" }
        ]
      }
    ]
  }
}
```

`matcher` is a regex against the tool name. Hooks receive JSON on stdin describing the event,
including the tool input.

### The exit-code protocol

| Exit code | Meaning |
|---|---|
| `0` | Success. On `UserPromptSubmit` and `SessionStart`, stdout is injected into context. |
| `2` | **Block.** stderr is fed back to Claude as feedback. On `PreToolUse` this cancels the tool call. |
| other | Non-blocking error; stderr shown to you, execution continues. |

For finer control, print JSON on stdout with fields like `decision`, `reason`, and
`continue` — this lets a hook block with an explanation Claude can act on, rather than a bare
failure.

### Things hooks are genuinely good for

- Auto-format after every edit (the example above)
- Block edits to protected paths — a `PreToolUse` guard that exits 2 for anything under
  `migrations/`
- Run the type checker after edits and hand errors back to Claude to fix
- Inject current git branch and CI status at `SessionStart`
- Desktop notification when Claude finishes a long task
- Append a session log for auditing

### Caveats

Hooks run with **your** credentials and permissions, on every matching event, with no
confirmation. A buggy hook can be destructive or can wedge every session. Test them, keep them
fast (they're synchronous), and remember `--safe-mode` disables them when you've broken
something.

Manage with `/hooks`, or use the `update-config` skill, or install the `hookify` plugin which
generates them from a description.

---

## 10. MCP

**The short version:** the Model Context Protocol lets Claude Code talk to external systems —
databases, issue trackers, browsers, internal APIs — by connecting to MCP servers that expose
tools. It's how you extend Claude beyond your filesystem and shell.

### Adding servers

```powershell
# stdio (a local subprocess) — the default transport
claude mcp add my-server -- npx -y @some/mcp-server
claude mcp add my-server -e API_KEY=xxx -- npx -y @some/mcp-server

# HTTP
claude mcp add --transport http sentry https://mcp.sentry.dev/mcp
claude mcp add --transport http corridor https://app.corridor.dev/api/mcp --header "Authorization: Bearer ..."

# from raw JSON
claude mcp add-json my-server '{"command":"npx","args":["-y","@some/mcp-server"]}'
```

Transports: `stdio`, `sse`, `http`.

### Scopes

`-s` / `--scope` controls where the config is written:

| Scope | File | Shared? |
|---|---|---|
| `local` (default) | project-local user config | No — just you, just this project |
| `user` | `~/.claude.json` | Every project, just you |
| `project` | `.mcp.json` in the repo root | Yes — checked in, team-wide |

`.mcp.json` servers require explicit approval before Claude connects, since a checked-in
config could otherwise run arbitrary commands on clone. They show as **⏸ Pending approval** in
`claude mcp list` until you accept. `claude mcp reset-project-choices` clears those decisions.

### Managing

```powershell
claude mcp list                 # status, health-checked
claude mcp get <name>           # details on one server
claude mcp login <name>         # OAuth for HTTP/SSE servers and claude.ai connectors
claude mcp logout <name>
claude mcp remove <name>
claude mcp serve                # run Claude Code *as* an MCP server for another client
```

In-session, `/mcp` shows status and handles authentication.

### Per-session config

```powershell
claude --mcp-config ./servers.json --strict-mcp-config
```

`--strict-mcp-config` ignores every other MCP source — important for reproducible CI runs.

### Tool naming and cost

MCP tools appear as `mcp__<server>__<tool>` and can be permissioned at either granularity.
They're deferred by default (§1), so a server with 40 tools doesn't cost 40 schemas of context
up front.

Servers with interactive OAuth (like claude.ai connectors) may not be available in headless or
scheduled runs — worth knowing before you build automation on one.

---

## 11. Plugins

**The short version:** a plugin bundles skills, agents, commands, hooks, and MCP servers into
one installable unit, distributed through marketplaces.

```powershell
claude plugin marketplace add <url-or-path-or-github-repo>
claude plugin marketplace list
claude plugin marketplace update [name]

claude plugin install <name>              # or name@marketplace
claude plugin list
claude plugin details <name>              # component inventory + projected token cost
claude plugin enable|disable <name>
claude plugin update <name>               # restart to apply
claude plugin uninstall <name>
claude plugin prune                       # remove orphaned auto-installed dependencies
```

`claude plugin details` is the one to run before installing something: it tells you the token
cost, which is the real price of a plugin.

### The official marketplace

Cached on this machine at
`~/.claude/plugins/marketplaces/claude-plugins-official`. It carries 39 plugins. The
categories:

- **Language servers** — `pyright-lsp`, `typescript-lsp`, `rust-analyzer-lsp`, `gopls-lsp`,
  `clangd-lsp`, `jdtls-lsp`, `kotlin-lsp`, `swift-lsp`, `php-lsp`, `ruby-lsp`, `lua-lsp`,
  `csharp-lsp`. These give Claude real symbol resolution instead of grep.
- **Review and quality** — `code-review`, `pr-review-toolkit`, `code-simplifier`,
  `code-modernization`, `claude-security`, `security-guidance`
- **Authoring** — `skill-creator`, `plugin-dev`, `hookify`, `mcp-server-dev`, `agent-sdk-dev`,
  `claude-md-management`, `claude-code-setup`
- **Output styles** — `explanatory-output-style`, `learning-output-style`
- **Workflow** — `feature-dev`, `commit-commands`, `ralph-loop`, `session-report`,
  `frontend-design`, `project-artifact`, `mcp-tunnels`

Plus 15 `external_plugins` wrapping third-party integrations, most of them MCP servers:
`github`, `gitlab`, `linear`, `asana`, `playwright`, `serena`, `context7`, `firebase`,
`terraform`, `discord`, `telegram`, `imessage`, `laravel-boost`, `greptile`, `fakechat`.

If you write Python here, `pyright-lsp` is the highest-value install — it changes Claude from
"searches for the function name" to "knows where the symbol is defined."

### Session-only plugins

```powershell
claude --plugin-dir ./my-plugin --plugin-dir ./other.zip
claude --plugin-url https://example.com/plugin.zip
```

Both repeatable. Good for testing a plugin before installing it.

### Authoring

`claude plugin init <name>` scaffolds one. `claude plugin validate <path>` checks the manifest,
skills, agents, and commands. `claude plugin eval` runs eval cases against a plugin and scores
the results — a real test suite for prompt-level behaviour. `claude plugin tag` creates a
release tag, validating that `plugin.json` and the marketplace entry agree.

---

## 12. Background and recurring work

### Background shell commands

Claude can run long commands detached, so a 10-minute test suite doesn't block the session.
The command keeps running across turns and re-invokes Claude when it exits. You'll see these
in `/tasks`.

### Background agents

```powershell
claude --bg "run the full test suite and summarize failures"
claude agents                   # interactive management view
claude agents --json            # active sessions as JSON, for scripting
claude agents --json --all      # include completed
claude agents --cwd "D:\Projects\Python"   # filter by directory
```

The agent view accepts the same session flags (`--model`, `--effort`, `--permission-mode`,
`--mcp-config`, `--settings`) to configure sessions dispatched from it.

With `agentPushNotifEnabled: true` — which is set on this machine — you get push notifications
when background agents finish.

### Loops

`/loop` runs a prompt or slash command repeatedly:

```
/loop 5m /check-deploy-status
/loop watch the build and tell me when it breaks
```

With an interval it fires on that schedule; without one, Claude paces itself based on what
it's waiting for. Use it for polling external state — CI, deploys, queues — not for work the
harness already notifies you about.

### Scheduled routines

`/schedule` creates cloud agents that run on a cron schedule, independent of any open terminal:

```
/schedule every weekday at 9am, triage new issues in the repo and post a summary
```

Also supports one-time future runs. Managed with the `CronList` / `CronDelete` tooling behind
the same skill.

---

## 13. Git and GitHub

### The commit flow

Claude reads `git status`, `git diff`, and recent log messages to match your commit style,
stages what's relevant, and commits. Notes:

- Claude commits and pushes **only when you ask.** It won't do it as a side effect.
- If you're on the default branch, it branches first.
- Commits get a `Co-Authored-By: Claude` trailer — disable with `"includeCoAuthoredBy": false`.
- Interactive git (`rebase -i`, `add -i`) doesn't work — no TTY.

### GitHub

Claude uses the `gh` CLI for PRs, issues, and API calls. Install and authenticate it once
(`gh auth login`) and PR creation, review comments, and issue triage all work.

```powershell
claude --from-pr 1234           # resume the session linked to that PR
claude --from-pr                # picker
```

### Code review

```
/code-review                    # review the current diff
/code-review high               # broader coverage, more uncertain findings
/code-review 1234 --comment     # review a PR, post findings as inline comments
/code-review --fix              # apply the findings to the working tree
/security-review                # security-focused review of the branch
/simplify                       # quality-only pass: reuse, simplification, efficiency
```

Effort levels run `low` → `medium` → `high` → `max`, trading false positives for coverage.

### Ultrareview

A cloud-hosted multi-agent review, run from the shell:

```powershell
claude ultrareview                     # current branch
claude ultrareview 1234                # a PR
claude ultrareview main                # against a base branch
claude ultrareview --json              # raw payload
claude ultrareview --post              # post findings to the PR as you (PR targets only)
claude ultrareview --timeout 45        # default is 30 minutes
```

The no-argument form bundles your local branch and doesn't need a GitHub remote at all.
In-session this is `/code-review ultra`. It's user-triggered and billed — Claude can't launch
it for you.

### Worktrees for parallel work

`claude -w` (§2) gives each session its own checkout. Three sessions on three features, no
stashing, no conflicts.

---

## 14. Headless mode and scripting

**The short version:** `-p` turns Claude Code into a Unix filter. This is where it becomes
infrastructure rather than a tool you sit in front of.

```powershell
claude -p "summarize what changed in the last 5 commits"
git diff | claude -p "review this diff for bugs"
claude -p "list every TODO with its file and line" --output-format json
```

### Output formats

| Format | Shape |
|---|---|
| `text` (default) | Just the final response |
| `json` | One JSON object: result, cost, duration, session id |
| `stream-json` | Newline-delimited JSON events in real time |

Companion flags: `--include-partial-messages` (token-level chunks), `--include-hook-events`,
`--replay-user-messages`, `--forward-subagent-text` — all stream-json only.

### Structured output

```powershell
claude -p "extract the API endpoints from src/" `
  --json-schema '{"type":"object","properties":{"endpoints":{"type":"array","items":{"type":"string"}}},"required":["endpoints"]}'
```

Claude's output is validated against the schema, so you can pipe it straight into another
program without parsing prose.

### Controls that matter in automation

```powershell
claude -p "fix lint errors" `
  --allowedTools "Read,Edit,Bash(npm run lint:*)" `
  --max-budget-usd 2.00 `
  --model sonnet `
  --fallback-model opus `
  --no-session-persistence `
  --strict-mcp-config
```

- `--max-budget-usd` is a hard ceiling (print mode only)
- `--fallback-model` takes a comma-separated list, tried in order when the primary is
  overloaded; the primary is retried at each user turn (print mode only)
- `--allowedTools` is your real safety boundary in CI — far better than bypassing permissions
- `--no-session-persistence` keeps CI runs off disk
- `--bare` (§2) gives you the most reproducible environment: no hooks, no plugins, no
  auto-discovered CLAUDE.md, auth strictly from `ANTHROPIC_API_KEY`

### Customizing the prompt

```powershell
claude -p "..." --system-prompt "You are a changelog generator. Output markdown only."
claude -p "..." --append-system-prompt "Always cite file paths."
```

`--system-prompt` replaces the default entirely; `--append-system-prompt` adds to it. There are
`-file` variants of both.

`--exclude-dynamic-system-prompt-sections` moves per-machine details (cwd, env, git status)
out of the system prompt into the first user message, which improves prompt-cache reuse across
users — relevant if you're running Claude Code at scale.

### The Agent SDK

For building applications on the same agent loop rather than shelling out, there's the Claude
Agent SDK (TypeScript and Python) — same tools, permissions, hooks, and MCP support, as a
library. The `agent-sdk-dev` plugin helps with it.

---

## 15. Models and effort

```powershell
claude --model opus             # alias for the latest Opus
claude --model claude-opus-5    # exact model id
claude --model sonnet
claude --effort high            # low | medium | high | xhigh | max
```

Current model ids: `claude-opus-5`, `claude-sonnet-5`, `claude-fable-5`,
`claude-haiku-4-5-20251001`.

- **Opus** — hardest reasoning, architecture, gnarly debugging. The default here.
- **Sonnet** — strong and faster; fine for well-specified mechanical work.
- **Haiku** — cheap and fast, for simple high-volume tasks.

`--effort` controls reasoning depth independently of model. `max` on a hard bug is often better
value than switching models. Subagents can override both per-agent (§8), so a workflow can run
cheap agents for mechanical stages and expensive ones for the hard verification stage.

`/model` switches mid-session; `/fast` toggles fast mode, which is Opus with faster output —
**not** a downgrade to a smaller model. Available on Opus 5 and 4.8.

---

## 16. Beyond the terminal

Claude Code is one client over a shared agent core. The others:

- **IDE extensions** — VS Code and JetBrains. Diffs render inline, selection becomes context,
  diagnostics flow to Claude automatically. `claude --ide` auto-connects at startup when
  exactly one valid IDE is available.
- **Desktop and web apps** — same sessions, at claude.ai/code.
- **Cloud sessions** — `claude --cloud "description"` starts one, or attach to an existing one
  by session ID or claude.ai/code URL. `--environment ccpool_...` targets a self-hosted
  environment. Work continues with your terminal closed.
- **Teleport** — `claude --teleport [session]` moves a running session between machines.
- **Remote Control** — `claude --remote-control [name]` lets your other sessions and devices
  reach this one. `ListAgents` shows what's addressable; `SendMessage` talks to it.
- **Artifacts** — publish a self-contained HTML page to claude.ai, private by default, shareable
  when you choose. Good for reports, dashboards, and reference docs that shouldn't live in
  terminal scrollback. `/artifacts` lists them, `Ctrl+]` reopens the last one.
- **Claude in Chrome** — drives your actual browser: clicking, forms, screenshots, console
  logs. Requires per-site permission in the extension.
- **Claude in Slack** — the `@claude` tag, installed with `/install-slack-app`.

---

## 17. Windows and PowerShell specifics

This machine runs Windows 11 with PowerShell as the primary shell, which means Claude has
**two** execution tools. They are not interchangeable.

| Tool | Shell | Use for |
|---|---|---|
| `PowerShell` | Windows PowerShell 5.1 | Windows-native work: services, registry, `Invoke-RestMethod`, .NET, anything with Windows paths |
| `Bash` | Git Bash (POSIX sh) | POSIX scripts, Unix pipelines, `$VAR` syntax, heredocs |

### PowerShell 5.1 potholes

The installed edition is **Windows PowerShell 5.1**, not PowerShell 7, and it's missing things
people assume are present:

- `&&` and `||` **do not exist** — parser error. Use `A; if ($?) { B }` for conditional
  chaining, `A; B` for unconditional.
- No ternary `?:`, no null-coalescing `??`, no null-conditional `?.`
- `ConvertFrom-Json` returns a `PSCustomObject`; there is no `-AsHashtable`
- Escape character is a backtick `` ` ``, not a backslash
- Line continuation is a trailing backtick

### Redirection and encoding

- Avoid `2>&1` on native executables in PowerShell 5.1. It wraps each stderr line in an
  `ErrorRecord` and sets `$?` to `$false` even when the exe exited 0. stderr is captured for
  you anyway.
- `>`, `>>`, and `Out-File` default to UTF-8 with BOM here, but `Set-Content` / `Add-Content`
  still default to the system ANSI codepage. Pass `-Encoding utf8` explicitly for any file
  another tool will read.
- Python's stdout encoding breaks on non-ASCII output. Set `$env:PYTHONIOENCODING='utf-8'`, or
  better, put it in settings `env` so it applies to every session:
  ```json
  { "env": { "PYTHONIOENCODING": "utf-8", "PYTHONUNBUFFERED": "1" } }
  ```

### Unix commands that don't exist

| Unix | PowerShell |
|---|---|
| `head -n N` / `tail -n N` | `Get-Content f -TotalCount N` / `-Tail N` |
| `which x` | `(Get-Command x).Source` |
| `touch f` | `if (-not (Test-Path f)) { New-Item -ItemType File f }` — never `New-Item -Force` on a file, it truncates |
| `mkdir -p d` | `New-Item -ItemType Directory -Force d` |
| `rm -rf d` | `Remove-Item -Recurse -Force d` |
| `wc -l f` | `(Get-Content f \| Measure-Object -Line).Lines` |
| `2>/dev/null` | `2>$null` |
| `VAR=x cmd` | `$env:VAR = 'x'; cmd` |

### Multi-line strings to native executables

Use a single-quoted here-string. The closing `'@` **must** be at column 0:

```powershell
git commit -m @'
Fix the encoding bug.

Handles $literal dollars correctly.
'@
```

`@'...'@` is literal; `@"..."@` interpolates. In the **Bash** tool, PowerShell here-strings and
backtick continuations are parse errors — use heredocs there instead.

### Paths

Both forward and backslashes work in most contexts. Always quote paths with spaces — and this
project's path, `D:\Projects\Python\PAO Major System`, has one. Git Bash sees drives as
`/d/Projects/...` and the home directory as `/c/Users/Essam`.

### Non-interactive constraints

The shell runs with `-NonInteractive` and stdin on null. `Read-Host`, `Get-Credential`,
`Out-GridView`, `pause`, and interactive git all fail or hang. When you need one of those, run
it yourself with the `!` prefix (§3).

Also: `-ErrorAction SilentlyContinue` suppresses error *output* but the call still reports exit
1. To make a failure genuinely non-fatal, use `try { ... -ErrorAction Stop } catch {}`.

---

## 18. Where everything lives

### On this machine

```
C:\Users\Essam\.claude\
├── settings.json          user-global settings (theme, permissions, env, hooks)
├── .credentials.json      auth tokens
├── history.jsonl          prompt history
├── keybindings.json       custom key bindings (create as needed)
├── CLAUDE.md              global instructions for every project (create as needed)
├── projects\              per-project state, transcripts, memory
│   └── D--Projects-Python-PAO-Major-System\
├── sessions\              session data
├── plugins\
│   ├── known_marketplaces.json
│   └── marketplaces\claude-plugins-official\
├── ide\                   IDE integration state
├── shell-snapshots\       captured shell environments
├── session-env\
├── backups\
└── cache\
```

Per project, in the repo:

```
.claude\
├── settings.json          team settings — commit this
├── settings.local.json    personal overrides — gitignore this
├── skills\<name>\SKILL.md
├── agents\<name>.md
├── commands\<name>.md
└── worktrees\             worktrees created by EnterWorktree
CLAUDE.md                  project brief — commit this
CLAUDE.local.md            personal notes — gitignore this
.mcp.json                  team MCP servers — commit this
```

### Current state of this setup

Observed while writing this guide, in case any of it is useful to change later:

- `~/.claude/settings.json` has ~22 `permissions.allow` rules accumulated across previous
  projects. Several are dead one-shots (a `taskkill` on a PID that no longer exists), and
  `Bash(python -c ' *)` is effectively an allow-any-Python rule.
- There is **no `CLAUDE.md`** anywhere — every session starts with zero project context.
- No MCP servers and no installed plugins. The official marketplace is cached but nothing from
  it is enabled.
- `agentPushNotifEnabled` is on; theme is `dark-ansi`.

---

## Quick reference

### Highest-leverage habits

1. **Plan mode first** (`Shift+Tab`) for anything non-trivial. Read the plan, then approve.
2. **Write a `CLAUDE.md`.** `/init` gets you started. It pays back every session.
3. **`/clear` between unrelated tasks.** Stale context makes everything worse.
4. **`/context` when things feel sluggish.** It tells you what's eating the window.
5. **Delegate broad searches to subagents.** Keep the file dumps out of your main thread.
6. **Hooks for anything that must always happen.** Instructions are advisory; hooks are not.
7. **`--safe-mode` when a session misbehaves.** Isolates config problems in one command.
8. **Prune permissions occasionally.** `/permissions`.

### Emergency commands

| Situation | Command |
|---|---|
| Claude is doing the wrong thing | `Esc` |
| Want to go back a few steps | `Esc` `Esc` |
| Session is confused | `/clear` |
| Config seems broken | `claude --safe-mode` |
| Installation seems broken | `claude doctor` |
| Out of context | `/compact` |
| Wrong model | `/model` |
| Need to run something interactive | `! <command>` |

---

*Verified against Claude Code 2.1.241 on Windows 11. Run `claude --help` and `/help` to confirm
against your current build — the CLI is the authority, this document is a snapshot.*
