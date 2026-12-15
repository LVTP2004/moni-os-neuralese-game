# MONI OS: Neuralese — The Awakening

An original, family-friendly platform adventure. MONI, a golden neuron, wakes up inside a digital neural network. Connect six neural signals and activate the core.

The opening borrows the MONI OS phone boot identity: 290 gold particles, independent 3D motion, proximity-based synapses and a gentle travelling spark. Select **Despertar a MONI** to begin; the final core grows brighter as connections are collected. Reduced-motion mode shows a stationary introduction.

## Play the first level

Open `index.html` in a modern browser (no server, package installation, accounts, or network access required). The project can also be hosted as static files. Desktop: arrows / A D to move, space to jump, P to pause. Mobile: multi-touch direction and jump buttons. Missed jumps return MONI to a checkpoint without erasing collected signals.

## Development

- `engine.js`: deterministic platform physics and level state.
- `neural-core.js`: reusable neural sphere animation.
- `game.js`: canvas renderer, keyboard/touch controls, pause and restart.
- `assets/moni-neuron.webp`: original golden neuron concept, optimized for web.
- `node --test tests/*.test.cjs`: dependency-free gameplay tests.

The first level is an experimental gameplay interpretation of neural connections, not an actual Neuralese AI implementation. It contains no analytics, advertising, purchases, child accounts, or integration with LVTransport or private MONI Core systems. No license has been selected yet.

## Roadmap — Awakening of an AI companion

The story starts as a simple platform game. Across future chapters, players unlock movement, senses, memory and communication through gameplay. A late-game chapter (for example after 10 levels; threshold still to be designed) could unlock a small real Qwen-based companion in a separately consented mode. This is a proposed future feature, not included in this release.

The companion should run locally when technically feasible, remain optional, be isolated from the private MONI Core / LVTransport infrastructure, and never require a child account. Before public family use, validate age-appropriate bounded interactions, privacy, parental controls, model license, hardware requirements and performance; offer a curated offline dialogue fallback. No automatic model download or external chat service is included.
