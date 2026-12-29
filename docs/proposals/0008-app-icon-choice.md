# 0008 Choice of app icon

**State:** refused

## Problem

The owner would like people to choose the icon of the installed app: night with amber, red, or others.

## Idea

Three finished icons in Settings, Appearance, shown only in the installed app: night with amber (default), all red with
the letters large and a crease at the left, and paper with red.

| System | How |
|---|---|
| Android app | One `activity-alias` for each icon, one enabled at a time; the launcher may take a moment or close the app |
| Windows, Tauri | The window icon can change while it runs; the shortcut has its own icon and must be rewritten |
| Linux | X11 can change it while it runs; Wayland takes it from the `.desktop` file, which must be rewritten |
| Installed from the browser | Not practical: the icon comes from the manifest, and a change needs the person's approval |

None of this has been tried yet.

## Effect on calm

One row in Appearance, only where it works.

## Effect on data

One field in the look settings.

## Alternatives

- One icon for everyone, and the others as downloads.

## Decision

Refused by the owner on 2026-12-28 after seeing six versions. There is one icon, the red one with the crease, because
it says best what the project is. It replaces the night and amber one of the first draft of the guide.
