# Send key: Ctrl+Enter

Swaps the conversation composer keys so `Ctrl+Enter` sends and `Enter` only breaks the line.

## Key map

| Key | Behaviour |
|---|---|
| `Enter` | Line break (no longer sends) |
| `Ctrl+Enter` (`Cmd+Enter` on macOS) | Sends, using the configured Queue / Steer delivery — same as the stock `Enter` |
| `Shift+Enter` | Sends, using the complementary Queue / Steer delivery — same as the stock `Ctrl+Enter` |

## How it works

The DSH composer keeps its three gestures inside the editor. This plugin does not modify DSH; it intercepts the keydown before the editor sees it, then re-dispatches an equivalent keydown carrying the modifiers the composer already understands, so the composer still runs its own arbitration. That keeps the following intact:

- With the `/` command or `@` reference menu open, `Enter` still picks the highlighted row instead of inserting a break
- IME composition confirmation still uses `Enter` and is never treated as a send
- Busy sessions, empty drafts and in-flight uploads are still judged by DSH itself
- `Alt+Enter`, `Ctrl+Shift+Enter` and other combinations stay as they were

## Limitations

- Applies to the Web surface only (desktop window or browser); the terminal CLI keeps its own keys
- There is no setting: the mapping is fixed. To restore the stock keys, disable the plugin on the **Plugins** page and reload the page
