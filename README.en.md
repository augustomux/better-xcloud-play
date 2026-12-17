# Better xCloud Play

**Unofficial adaptation of Better xCloud for the current Xbox Cloud Gaming interface at [play.xbox.com](https://play.xbox.com).**

> [!WARNING]
> This is **not the original Better xCloud** and is not affiliated with redphx, Microsoft, or Xbox. It is a temporary community adaptation based on Better xCloud **6.7.13** by [redphx](https://github.com/redphx/better-xcloud), under the MIT license. Once the original project fully supports `play.xbox.com`, prefer the original and remove this adaptation.

## Install with Tampermonkey

1. Install Tampermonkey.
2. Disable the original Better xCloud while testing this fork; running both causes conflicts.
3. Open **[better-xcloud-play.user.js](https://raw.githubusercontent.com/augustomux/better-xcloud-play/main/better-xcloud-play.user.js)** and confirm installation.
4. Open [play.xbox.com](https://play.xbox.com), sign in, and reload.
5. Click the green cloud on the right or press **Alt+K**. Press **Alt+B** for server, region, and resolution settings before starting a game.

## Highlights

- Runs on `play.xbox.com/*` without interfering with `/auth/*` sign-in routes.
- Nuvem X drawer with Play, Shortcuts, Aim, and More tabs.
- Mouse and keyboard as a virtual controller, with per-game profiles and up to four keys per button.
- Alt+B settings, Alt+K shortcuts, Alt+G/F8 mouse capture, Alt+F fullscreen, Alt+P screenshot.
- Local diagnostics through `__BX_PLAY_DIAGNOSTICS()` in the browser console, without tokens or query strings.
- No GitHub downloads inside `play.xbox.com`, where the site's security policy blocks them.

Default controls: WASD to move, mouse for camera, left click RT, right click LT, Space/E for A, C/Backspace/Esc for B, R for X, V for Y, Q/F for LB/RB, Shift/X for L3, Z for R3, Enter for Menu, Tab for View, and arrow keys for the D-Pad.

If you prefer a physical controller as player 1, disable mouse-and-keyboard emulation in Alt+B settings and reload the page.

## Limitations

The original core still handles server/region, target resolution, bitrate, codec, statistics, volume, and emulation. The new layer handles the interface, settings button, stream detection, and virtual controller. Microsoft can change internal page structure or network calls at any time, so signed-in testing is still required for each account, region, and game. Features that downloaded data from GitHub, such as translations and remote lists, may be unavailable on `play.xbox.com`.

Report problems in this repository, not in the original project. Never post passwords, tokens, cookies, account email addresses, or sign-in links.

## Development

```bash
node --check better-xcloud-play.user.js
node tests/smoke.test.js
```

License: [MIT](LICENSE). Xbox and related marks belong to their respective owners. Use at your own risk.
