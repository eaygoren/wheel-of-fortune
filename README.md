# Wheel of Fortune

This project is a modern web-based implementation of the Wheel of Fortune game.

## Technologies Used
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [PixiJS](https://pixijs.com/)
- [GSAP](https://gsap.com/)
- [Howler.js](https://howlerjs.com/)
- [@barvynkoa/particle-emitter](https://www.npmjs.com/package/@barvynkoa/particle-emitter)
- [stats.js](https://github.com/mrdoob/stats.js/)
- HTML5, CSS3

## Project Structure

- **index.html**: Main HTML file
- **src/**: Application source code
  - **components/**: UI and game components
  - **configs/**: Game, asset, and server configurations
  - **controllers/**: Game logic and control layer
  - **shared/**: Shared constants, interfaces, and types
  - **utils/**: Utility functions
- **public/**: Static files (images, sounds, fonts)
- **style.css**: Global stylesheet
- **vite.config.ts**: Vite configuration
- **tsconfig.json**: TypeScript configuration
- **package.json**: Project dependencies and scripts

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Build the project:
   ```bash
   npm run build
   ```

## Game State Flow

The game operates as a state machine with the following main states and transitions:

1. **Splash / Mode Select**: On launch, a splash screen lets the player choose a game mode via an ON/OFF toggle (see [Game Modes](#game-modes)).
2. **Idle**: Waiting for player input (Spin, Auto Play, or Free Spin trigger).
3. **Spinning**: The wheel is spinning after a spin is initiated.
4. **Result**: The wheel stops, and the result (win, free spin, or no win) is determined.
5. **Popup/Animation**: Win or free spin popup/animation is shown.
6. **Free Spin**: If free spins are awarded, the game enters the free spin state and spins automatically until all free spins are used.
7. **Auto Play**: If auto play is enabled (standalone mode only), the game continues spinning automatically for the set number of rounds or until stopped.
8. **Return to Idle / Splash**: After all actions complete, standalone mode returns to Idle; bonus mode fades back to the Splash for a new mode selection.

### State Transitions

- Splash toggle ON → Standalone mode → Idle
- Splash toggle OFF → Bonus mode → Idle (one bonus spin)
- Player presses Spin/Spacebar → Idle → Spinning
- Wheel stops → Spinning → Result
- Show win/free spin popup → Result → Popup/Animation
- If free spins: Popup/Animation → Free Spin → Spinning (repeat until free spins end)
- If auto play: Popup/Animation → Auto Play → Spinning (repeat until auto play ends)
- After all actions (standalone mode): Return to Idle
- After all actions (bonus mode): Fade out → Splash → re-select mode
- Home button (top-left) while Idle: Fade out → Splash → re-select mode

This flow ensures a clear and predictable game loop, supporting both manual and automated play modes, as well as development/test overrides.

## Game Modes

The wheel itself is the **bonus feature**. On launch (and whenever the player returns to the splash) a toggle chooses how it is played:

- **Bonus mode (toggle OFF)** — the native form of the feature: a single bonus spin awarded to the player. The bet is locked (no +/− buttons), it is **not** deducted from the balance, and Auto Play / Speed controls are hidden because they don't apply to a one-shot bonus. Any free spins triggered by that bonus spin are still played out and their winnings added to the balance, then the game fades back to the splash.
- **Standalone mode (toggle ON)** — an expanded, playable-on-its-own version of the same bonus: the bonus wheel becomes a full game with adjustable bet (+/−), Auto Play, Speed controls, balance deduction per spin, and unlimited consecutive spins.

The **Home button** in the top-left corner returns to the splash from either mode, but is disabled while a spin, free-spin sequence, or auto-play session is in progress. Scene transitions between splash and game fade through alpha for a smooth swap.

## Gameplay

### How to Play

1. Set your bet using the bet panel.
2. Press the **Spin** button or the **Spacebar** to spin the wheel.
3. The wheel will spin and stop at a random slice, awarding the corresponding prize or triggering free spins.
4. If you win free spins, they will be played automatically.
5. You can use **Auto Play** to spin the wheel multiple times automatically.

### Keyboard Shortcuts & Force Responses

- **Spacebar**: Start a spin (if possible).
- **F key**: Toggle force free spin mode. When enabled, the next spin will be a free spin regardless of the normal game state.
- **1-7 keys**: Force the wheel to stop at a specific slice index (1 = first slice, 7 = seventh slice). This is useful for testing specific outcomes. The value of the selected slice is shown in the console.

These force options are mainly for development and testing purposes and are handled in the `Game.ts` controller:

- `this._server.forceFreeSpin`: Forces the next spin to be a free spin.
- `this._server.forceSliceIndex`: Forces the wheel to stop at the specified slice index.

All force actions log their state to the console for visibility.

# Note

Assets, HTML, and CSS were created with support from AI tools.

# License

© 2026 Black Hope