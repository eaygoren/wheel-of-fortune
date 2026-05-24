# Helpers Utility

The `Helpers` class provides static utility functions for formatting, geometry, and timing.

## Methods

### convertToDecimal
Converts a number or array of numbers to a formatted decimal string.

#### Usage
```typescript
Helpers.convertToDecimal(amount, denomination, digit, useThousandsSeparator);
```

- `amount`: number or number[] — The value(s) to convert.
- `denomination`: number (default: 1) — The divisor for conversion (e.g., 100 for cents to dollars).
- `digit`: number (default: 2) — Number of decimal places.
- `useThousandsSeparator`: boolean (default: true) — Whether to use commas for thousands.

#### Example
```typescript
Helpers.convertToDecimal(123456, 100, 2, true); // "1,234.56"
Helpers.convertToDecimal([1000, 2000], 1, 0, false); // ["1000", "2000"]
```

- Throws an error if the input is invalid.

---

### generateArcPath
Generates an array of points representing an arc.

#### Usage
```typescript
Helpers.generateArcPath(radius, degree, segments);
```

- `radius`: number — The radius of the arc.
- `degree`: number — The total angle of the arc in degrees.
- `segments`: number (default: 360) — Number of segments to divide the arc into.

#### Example
```typescript
const points = Helpers.generateArcPath(100, 180, 36);
// Returns an array of PIXI.Point objects representing a half-circle.
```

---

### delay
Returns a promise that resolves after a specified delay (in milliseconds).

#### Usage
```typescript
await Helpers.delay(1000); // Waits 1 second
```

- `ms`: number — Delay duration in milliseconds.
- `signal`: AbortSignal (optional) — Can be used to cancel the delay.

#### Example
```typescript
const controller = new AbortController();
Helpers.delay(5000, controller.signal); // Can be aborted with controller.abort()
```

---

## Typical Use Cases
- Formatting currency or scores for display
- Converting raw values to user-friendly strings
- Generating arc paths for graphics
- Creating async delays in game logic
