import { TextStyle } from "pixi.js";
import { Action, SpinSpeed } from "./Types";
import { EmitterConfigV2 } from "@barvynkoa/particle-emitter";

// Orientation types for the game, used to determine layout and scaling based on device orientation
export const ORIENTATION = {
    landscape: "landscape",
    portrait: "portrait",
} as const;

export const ACTION: { [key in Action]: Action } = {
    spin: "spin",
    freeSpin: "freeSpin",
    bonus: "bonus"
} as const;

export const SPIN_SPEEDS: { [key in SpinSpeed]: SpinSpeed } = {
    normal: "normal",
    turbo: "turbo"
} as const;

// Event names for the Broadcaster system, used for emitting and listening to various game events
export const EVENTS = {
    SCREEN_RESIZED: "screen:resized",
    ASSETS_LOADED: "assets:loaded",

    SPIN_BUTTON_CLICKED: "spin:button:clicked",

    SPIN_STARTED: "spin:started",
    SPIN_COMPLETED: "spin:completed",
    SPIN_CANCELLED: "spin:cancelled",

    WHEEL_COMPLETED: "wheel:completed",

    AUTO_PLAY_STARTED: "auto_play:started",
    AUTO_PLAY_STOPPED: "auto_play:stopped",

    FREE_SPIN_STARTED: "free_spin:started",
    FREE_SPIN_COMPLETED: "free_spin:completed",

    UI_SHOW: "ui:show",
    UI_HIDE: "ui:hide",
    UI_BET_CHANGED: "ui:bet:changed",
    UI_SPEED_CHANGED: "ui:speed:changed",
    UI_INFO_DISPLAY_CHANGED: "ui:info_display:changed",
    UI_VOLUME_CHANGED: "ui:volume:changed",
    UI_SFX_TOGGLED: "ui:sfx:toggled",
    UI_MUSIC_TOGGLED: "ui:music:toggled",
    UI_HOME_CLICKED: "ui:home:clicked",
} as const;

export const SLICE_COUNT: number = 8;

export const SLICE_RADIUS: number = 315;

export const SLICE_TEXTS: readonly (number | string)[] = [100, 100, 250, 500, 1000, 2000, 5000, "FREE SPIN"] as const;

export const SLICE_COLORS = ['#c42a89', '#c42a89', '#1e1eff', '#00ac20', '#00c2f9', '#170097', '#c6cd00', '#ff0000'] as const;

export const GLOW_COLORS = ['#871d5e', '#871d5e', '#1717be', '#007b17', '#0086ac', '#0d0058', '#868b00', '#be0000'] as const;

export const LIGHT_POSITIONS = [{ x: -85, y: -328 }, { x: 0, y: -340 }, { x: 85, y: -328 }] as const;

export const STAR_POSITION = { x: 175, y: -292 } as const;

export const TEXT_STYLE: TextStyle = new TextStyle({
    fill: 0xFAFAFA,
    fontFamily: 'QuicksandRegular',
    fontSize: 50,
    stroke: {
        color: 0x000000,
        width: 3,
        join: "round",
    },
    dropShadow: {
        color: 0x000000,
        blur: 2,
        angle: (Math.PI / 180) * 90,
        alpha: 0.3,
        distance: 2,
    }
});

export const PARTICLE_CONFIG: EmitterConfigV2 = {
    lifetime: {
        min: 4,
        max: 9
    },
    frequency: 0.001,
    spawnChance: 1,
    particlesPerWave: 1,
    emitterLifetime: -1,
    maxParticles: 2000,
    pos: {
        x: 0,
        y: 0
    },
    addAtBack: false,
    acceleration: {
        x: 0,
        y: 2
    },
    alpha: {
        list: [
            {
                value: 0,
                time: 0
            },
            {
                value: 1,
                time: 0.2
            },
            {
                value: 0.5,
                time: 1
            }
        ],
    },
    scale: {
        list: [
            {
                value: 0,
                time: 0
            },
            {
                value: 1,
                time: 0.2
            },
            {
                value: 0.3,
                time: 1
            }
        ],
    },
    speed: {
        list: [
            {
                value: 5,
                time: 0
            },
            {
                value: 1,
                time: 1
            }
        ],
        isStepped: false
    },
    startRotation: {
        min: 0,
        max: 360 * Math.random()
    },
    spawnType: "rect",
    spawnRect: {
        x: -1800,
        y: -1800,
        w: 3600,
        h: 3600
    }
};