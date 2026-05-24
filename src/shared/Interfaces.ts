import { Action, Channel, DeviceType } from "./Types";

export interface ResponsiveConfig {
    isMobile: boolean;
    deviceType: DeviceType;
    viewportWidth: number;
    viewportHeight: number;
    safeWidth: number;
    safeHeight: number;
    orientation: string;
    scale: number;
}

export type AudioBundle = Array<{
    alias: string;
    src: string | string[];
    channel: Channel;
}>;

export type AssetBundle = Array<{
    alias: string | string[];
    src: string;
}>;

export interface Bundle {
    name: string;
    assets: AssetBundle | AudioBundle;
};

export interface BundleFile {
    bundles: Bundle[];
};

export interface ResponseData {
    balance: {
        before: number;
        after: number;
    },
    freeSpins?: {
        extraRounds: number;
        remainingRounds: number;
        totalRounds: number;
        totalWin: number;
    },
    clientAction: Action;
    nextAction: Action;
    targetSliceIndex: number;
    winAmount: number;
}

export interface SliceArgs extends SliceSpec {
    color: number | string;
    index: number;
    angle: number;
    targetAngle: number;
    text: number | string;
}

export interface SliceSpec {
    count: number;
    radius: number;
}