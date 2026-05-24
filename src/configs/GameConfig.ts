export const REFERENCE_RESOLUTION = {
    width: 1920, // Reference width for the game, used for scaling and positioning
    height: 1080 // Reference height for the game, used for scaling and positioning
}

export const SAFE_AREA = {
    landscape: { // Safe area dimensions for landscape orientation
        width: 1350,
        height: 820
    },
    portrait: { // Safe area dimensions for portrait orientation
        width: 1000,
        height: 1280
    }
}

export const BET_OPTIONS: readonly number[] = [100, 200, 300, 400, 500, 750, 1000] as const;

export const DEFAULT_BET_INDEX = 0;

export const DEFAULT_BALANCE = 10000;