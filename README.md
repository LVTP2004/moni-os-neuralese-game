# MONI OS: Neuralese — The Awakening

An original, family-friendly platform adventure. MONI, a golden neuron, wakes up inside a digital neural network. Connect six neural signals and activate the core.

## Play the first level

Open `index.html` in a modern browser (no server, package installation, accounts, or network access required). The project can also be hosted as static files. Desktop: arrows / A D to move, space to jump, P to pause. Mobile: multi-touch direction and jump buttons. Missed jumps return MONI to a checkpoint without erasing collected signals.

## Development

- `engine.js`: deterministic platform physics and level state.
- `game.js`: canvas renderer, keyboard/touch controls, pause and restart.
- `assets/moni-neuron.webp`: original golden neuron concept, optimized for web.
- `node --test tests/engine.test.cjs`: dependency-free gameplay tests.

The first level is an experimental gameplay interpretation of neural connections, not an actual Neuralese AI implementation. It contains no analytics, advertising, purchases, child accounts, or integration with LVTransport or private MONI Core systems. No license has been selected yet.
