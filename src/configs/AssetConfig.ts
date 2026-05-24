import { AudioBundle, BundleFile } from "../shared/Interfaces";

function getPath(): string {
    if (typeof document !== 'undefined' && document.body?.dataset?.path) {
        return document.body.dataset.path;
    }
    return '';
}

export const PATH = getPath();

export class AssetsConfig {
    private static instance: AssetsConfig;

    private constructor() { }

    public static getInstance(): AssetsConfig {
        if (!AssetsConfig.instance) {
            AssetsConfig.instance = new AssetsConfig();
        }
        return AssetsConfig.instance;
    }

    public static PRELOAD: BundleFile = {
        bundles: [
            {
                name: 'preload',
                assets: [
                    {
                        alias: 'loading_background',
                        src: PATH + 'assets/preload/loading_background.jpg'
                    },
                    {
                        alias: 'game_logo',
                        src: PATH + 'assets/preload/game_logo.png'
                    }
                ]
            }
        ]
    }

    public readonly SPRITESHEETS: BundleFile = {
        bundles: [
            {
                name: "bundle",
                assets: [
                    {
                        alias: ["bundle"],
                        src: PATH + `assets/spritesheets/bundle.json`,
                    },
                ],
            }
        ],
    };

    public readonly IMAGES: BundleFile = {
        bundles: [
            {
                name: 'backgrounds',
                assets: [
                    {
                        alias: ['base_background'],
                        src: PATH + 'assets/nonpacked/base_background.jpg'
                    },
                    {
                        alias: ['free_spin_background'],
                        src: PATH + 'assets/nonpacked/free_spin_background.jpg'
                    }
                ]
            }
        ]
    };

    public readonly AUDIO: BundleFile = {
        bundles: [
            {
                name: "audio",
                assets: [
                    {
                        alias: "main_theme_music",
                        src: [PATH + `assets/sounds/main_theme_music.mp3`],
                        channel: "music",
                    },
                    {
                        alias: "spin_start_sfx",
                        src: [PATH + `assets/sounds/spin_start_sfx.mp3`],
                        channel: "sfx",
                    },
                    {
                        alias: "spin_loop_sfx",
                        src: [PATH + `assets/sounds/spin_loop_sfx.mp3`],
                        channel: "sfx",
                    },
                    {
                        alias: "popup_sfx",
                        src: [PATH + `assets/sounds/popup_sfx.mp3`],
                        channel: "sfx",
                    },
                ]
            }
        ]
    };

    public readonly FONTS: BundleFile = {
        bundles: [
            {
                name: "fonts",
                assets: [
                    {
                        alias: 'QuicksandRegular',
                        src: PATH + 'assets/fonts/QuicksandRegular.ttf'
                    }
                ]
            }
        ]
    };

    public getAllAssets(): BundleFile {
        const allAssets: BundleFile = {
            bundles: [
                ...this.SPRITESHEETS.bundles,
                ...this.IMAGES.bundles,
                ...this.FONTS.bundles
            ],
        };

        return allAssets;
    }

    public getSpritesheetAssets(): BundleFile {
        return this.SPRITESHEETS;
    }

    public getImageAssets(): BundleFile {
        return this.IMAGES;
    }

    public getAudioAssets(): AudioBundle {
        return this.AUDIO.bundles[0].assets as AudioBundle;
    }
}