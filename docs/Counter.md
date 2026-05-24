# Counter Utility

The `Counter` class animates numerical text changes, typically for updating scores, balances, or win amounts in the UI.

## Usage

### Import
```typescript
import { Counter } from "../utils/Counter";
```

### Creating a Counter
You need a PIXI.Text object to display the animated value:
```typescript
const counter = new Counter({ text: myPixiText });
```

### Animate a Value
```typescript
await counter.playCounterAnimation({
  current: 0,         // Starting value
  target: 1000,       // Ending value
  duration: 1,        // Animation duration (seconds)
  ease: "power1.out",// (Optional) Easing function
  currency: "$",     // (Optional) Currency symbol
  startScale: { x: 1, y: 1 }, // (Optional) Start scale
  endScale: { x: 1, y: 1 }    // (Optional) End scale
});
```

- Returns a Promise that resolves when the animation completes.
- You can customize the animation with the parameters above.

## Typical Use Cases
- Animating win amounts
- Updating balance displays
- Showing score changes
