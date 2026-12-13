# Coffee Office

Open an isometric office from Herdr’s command palette. See which agents are working, which need a reply and which have gone for coffee. Pick a character to find its terminal. A demo lets you try the whole room with six fictional agents.

![Coffee Office](preview.png)

## What you see

A 450 × 362 dialog uses the current Herdr theme. A wide picture of the coffee counter sits above three buttons labeled Oficina, Cocina and Demo. The scene opens in the system browser. Its controls are in Spanish.

A dark navy canvas (#0a101a), mint highlights (#65ead0) and slate cards (#141d2a) frame the room. Use a system sans at 13–14 px with a larger bold heading. The top bar holds office, character and activity tabs, a connection indicator and preferences. The office has six desks in two rows, a lounge in the center and a tiled kitchen with a glowing CAFÉ sign on the right. An espresso machine, hanging lamps, plants and a city window set the scene. There are three stools at the counter.

On the right, put requests first, then a searchable roster and time in state. Each card pairs a portrait with a machine, seat number, app and status. Below 811 px the roster moves below the room. Keep camera presets along the bottom. Offer day, sunset, night and local clock lighting, plus three interface themes.

## How it behaves

- **Working** uses a mint indicator and typing gestures at a desk. **Blocked** raises a hand, shows an amber request and increments the tab count. The oldest request appears first. Optional sound plays on a new request.
- **Done** uses a blue dot and allows a manual coffee invitation. **Idle** uses a gray dot. After 17–29 seconds idle agents try the counter. Those without a seat can relax on the sofa. Wait eight seconds to retry a full counter.
- Kitchen invitations reserve one place per available agent, three per floor. Animate the walk, seated sip and steam. A visit lasts up to 46 seconds including travel. Working or blocked agents return immediately. Coffee only changes the local visualization.
- Agents present on load appear at their desks. New arrivals walk in. Keep each agent’s desk and appearance stable through turns, including multiple agents on the same machine. Respect reduced motion.
- Hovering a card emphasizes its counterpart. Click the name to follow. In live desktop mode clicking the character, name tag, request or arrow focuses that pane. In demo or phone mode follow it locally. Drag to orbit, pinch or scroll to zoom. The character gallery can rotate the models and preview four poses.
- Keys 1–6 follow a desk on this floor. Arrows cycle agents. J finds a request, / opens search, L cycles label density, F expands the scene and ? shows shortcuts. Escape backs out. Activity keeps up to 60 changes in this tab.

## Built from

The standalone mod lives in `mods/coffee-office/`. Its `mod.json` uses `place: none` and a palette entry for `mod.open` with the name `coffee-office`. No keys or layout files are required. Render a GPUI vertical stack with an image and a horizontal row of three actions. Use `theme`, `checking`, `appHome`, `home`, `props().overlay`, `closeOverlay` and `exec`. Launch Node with an argument vector only on a click. Never launch helpers during a check.

The Node launcher opens a local file for demo or runs a loopback HTTP service on port 17973. Use the platform's browser opener. Poll `herdr-app ls` and `hc ls --json` every two seconds while visible. Join pane terminals to live addresses and group by machine. Return opaque per-process IDs, status, app and machine. Resolve a fresh ID before `herdr-app do pane.focus` and confirm with `herdr-app status`. On macOS bring Herdr forward with `open -a Herdr`. Optional desktop hints classify visible rows from `hc read --lines 0` in memory. Keep hints and mobile access off by default. Optional read-only mobile uses `tailscale ip -4`, port 17974 and a 30-minute QR link.

Bundle the Three.js room, CSS, procedural animation, three Blender lighting passes, GLB rigs, portraits and original insignias into `index.html`. Render the meshes in real time while orbiting. Ship the QR renderer locally. The standalone preview uses a clock-driven set of sample agents.

## Watch out

Herdr mods render native controls. The WebGL scene needs the browser. Palette commands sent directly to a hidden mod have no listener, so open the dialog through the built-in command. Do not hard-code a home folder, remote machines, terminal IDs or a default agent. Unknown apps have a neutral avatar. Keep raw screen text out of the browser. A WebGL failure leaves a static scene. The live view needs Herdr and both CLIs, and it shows only agents in the open window. Tabs have independent visual breaks.

## Done when

1. `herdr-app check mods/coffee-office` passes without opening anything. Installing adds the palette dialog and preserves layouts and keys.
2. Opening the bundled HTML directly produces six fictional agents and zero HTTP requests.
3. Cocina and Pausa para café fill the three available seats in demo. When Nova needs help she heads back. Other agents retain their avatars.
4. With Herdr running, compare the roster to the actual agent panes. View an empty window and a window with multiple agents on one machine.
5. Try a phone-sized viewport, search, the gallery, lighting, alerts and the return to the general camera. Run `npm test` in the source checkout.
