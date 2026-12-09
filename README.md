# dsh-send-key

`Ctrl+Enter` sends, `Enter` breaks the line — for the DeepSeek Harness composer.

[中文说明](#中文) · [Install](#install) · [Key map](#key-map) · [Limitations](#limitations)

## What it does

The stock composer sends on `Enter`. If you write long prompts, that is a trap: one accidental keystroke fires a half-written message. This plugin swaps the gestures:

| Key | Behaviour |
|---|---|
| `Enter` | Line break |
| `Ctrl+Enter` (`Cmd+Enter` on macOS) | Send, with the configured Queue / Steer delivery |
| `Shift+Enter` | Send, with the complementary Queue / Steer delivery |

`Shift+Enter` mirrors what the stock `Ctrl+Enter` did, so both delivery modes stay reachable without opening a menu.

## Install

Sidebar → **Plugins → Add plugin**, then either:

```
dsh-send-key
```

```
github:Criss-777/dsh-send-key
```

Then enable **Send with Ctrl+Enter** and reload the page.

## How it works

The composer owns its three gestures. This plugin intercepts `keydown` in the capture phase before the editor sees it, stops that event, and re-dispatches an equivalent `keydown` with the modifiers the composer already understands — so the composer keeps arbitrating, and these still behave:

- `/` command and `@` reference menus keep plain `Enter` for picking the highlighted row
- IME composition confirmation is never mistaken for a send
- busy sessions, empty drafts and uploads are still judged by DSH
- `Alt+Enter` and `Ctrl+Shift+Enter` are untouched

## Limitations

- Web surface only (desktop window or browser); the terminal CLI keeps its own bindings
- No settings page: the mapping is fixed. Disable the plugin and reload to restore the stock keys
- Works by remapping keystrokes, not by changing DSH configuration, so it needs no restart and no Host code

## Token cost

**Zero.** The plugin registers no tool, adds no prompt section and injects nothing into a session; it is a browser-side key listener only.

## Compatibility

Tested with DeepSeek Harness `0.2.2-rc.5` on Windows. It uses only the client module loader and a global key listener.

## License

MIT © Criss-777

---

## 中文

把对话输入框的发送键改成 `Ctrl+Enter`，`Enter` 只负责换行。

| 按键 | 行为 |
|---|---|
| `Enter` | 换行（不再发送） |
| `Ctrl+Enter`（macOS 上 `Cmd+Enter`） | 发送，使用当前配置的 Queue / Steer 模式 |
| `Shift+Enter` | 发送，使用互补的 Queue / Steer 模式 |

安装：侧边栏 **Plugins → Add plugin**，输入 `dsh-send-key` 或 `github:Criss-777/dsh-send-key`，启用后刷新页面。

插件不改动 DSH 本身，而是在按键进入编辑器前拦下、再派发一个修饰键换好的等价按键，因此 `/` 指令菜单、`@` 引用菜单、中文输入法、忙碌状态判断都不受影响。

只在 Web 界面生效，终端 CLI 不受影响；没有设置项，想恢复默认就禁用插件并刷新。

**不消耗任何 token**：插件纯浏览器端，不注册工具、不注入会话内容。
