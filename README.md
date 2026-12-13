# ☕ Coffee Office for Herdr

Watch your coding agents share an isometric office. When an agent needs you, it raises a hand. Click it to jump to the right Herdr pane. When it has time to spare, it can walk to the kitchen for coffee.

[Español](README.es.md) · [Download the mod](https://github.com/eriktaveras/herdr-coffee-office/releases/latest/download/coffee-office.zip) · [Watch the demo](https://github.com/eriktaveras/herdr-coffee-office/releases/latest/download/Coffee-Office-demo.mp4)

![Coffee Office with six fictional agents at sunset](preview.png)

## Try it first

Unzip the release and open **mods/coffee-office/index.html** directly in a WebGL 2 browser. The offline demo shows six fictional agents. Click **Cocina → Pausa para café** to send three of them to the counter. The demo works without Herdr, Node or an internet connection.

## Install

**[▶ Install on macOS · 37-second video in Spanish](https://github.com/eriktaveras/herdr-coffee-office/releases/download/v1.0.0/instalar-coffee-office.mp4)**

Use the [Herdr desktop app](https://herdr.dev/), its `herdr-app` and `hc` commands, Node.js 20+ and a browser. The UI is in Spanish. Tested on macOS with herdr-app 0.1.21 and hc 0.1.23. Other operating systems are unverified.

1. Download and extract **coffee-office.zip**. Review the files as you would any community mod.
2. In the extracted folder, run `node install.mjs`. The installer checks the mod and stops if the destination exists. No npm install, layout changes or new shortcuts.
3. In Herdr’s command palette search for **Coffee Office**. Choose **Oficina** for live agents, **Cocina** for the kitchen or **Demo** for a simulation. The scene opens in your default browser.

**macOS example for step 2** with the ZIP extracted in Downloads. For step 3, open the palette with **⌘⇧P**.

```sh
cd ~/Downloads/coffee-office
node install.mjs
```

For manual installation, copy only the **mods/coffee-office** folder into your Herdr mods directory, usually `~/.config/herdr-app/mods/`. Honor `HERDR_APP_HOME` if set. Validate it with `herdr-app check "$HOME/.config/herdr-app/mods/coffee-office"` for the default path.

## Use the room

| Action | Result |
| --- | --- |
| Click a name or press 1–6 | Follow an agent on this floor |
| Click a character or ↗ | Focus the corresponding live terminal on desktop |
| J or / | Find a pending request or search the team |
| L, F, ? | Cycle labels, expand the room or show shortcuts |
| Drag, pinch, Esc | Orbit, zoom or go back |
| Personajes | Rotate the cast and try their animated gestures |

![Codex, Hermes and Claude Code with original badges](docs/cast.png)

Each floor has six desks. Multiple agents can share one machine. Idle agents may visit the kitchen automatically. Pick an available agent and choose **Invitar a café** to invite just one. Work and requests bring them back. These gestures have no effect on the running tasks.

![Three agents drinking coffee in the kitchen](docs/coffee.png)

## What runs on your computer

- The native dialog runs a local Node launcher. Live mode starts a loopback service at `127.0.0.1:17973`. It stops after roughly an hour without requests. Assets are bundled. The mod has no analytics or external asset requests.
- The service polls `herdr-app ls` and `hc ls --json`. The browser gets machine labels, temporary agent IDs, app names and status. Selecting a pane uses `herdr-app do pane.focus` and checks `herdr-app status`. The mod never sends terminal input or approves prompts.
- **Indicios de actividad** is off by default. Enabling it on desktop lets the service read the visible screen of working or blocked agents using `hc read --lines 0`. This can include private text. Only estimated categories reach the browser. The mod does not save screen text. Other open tabs have their own active settings.
- **Phone view** is optional and off by default. With Tailscale connected on both devices, click the phone icon and **Crear QR temporal**. A read-only service binds to the Tailscale IPv4 address on port 17974 for 30 minutes. Anyone with the link and network access can see machine labels and agent states. Keep the QR private. Choose **Desactivar ahora** to end access. [Mobile preview](docs/mobile.png)

## Troubleshooting and removal

If the view is empty, open an agent in a visible Herdr workspace. A disconnected view usually means the app is closed, a CLI is missing or port 17973 is occupied. Run `node mods/coffee-office/launch.mjs` from the extracted folder to see launcher errors. A static image suggests WebGL 2 is unavailable.

To remove, turn off phone sharing, close the browser tabs and move the installed **coffee-office** directory out of Herdr’s mods folder. The idle service exits automatically. To upgrade, keep the old copy outside the mods directory, let the previous service stop and install the new release.

## Source and attribution

The [source repository](https://github.com/eriktaveras/herdr-coffee-office) includes the Three.js scene, Blender generation scripts, original character models and the [rebuild brief](RECIPE.md). Run `npm ci`, `npm test` and `npm run build` in a source checkout. The Blender scripts are optional and use macOS paths for Blender, zsh and cwebp. The release already contains the rendered assets.

Created by Erik Taveras. [MIT](LICENSE) covers the original code and artwork. Third-party trademarks and product names remain with their owners. This independent community mod is not affiliated with or endorsed by those projects. Bundled libraries retain [their own notices](mods/coffee-office/THIRD_PARTY.txt).
