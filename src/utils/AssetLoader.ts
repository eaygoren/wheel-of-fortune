import { Assets, Texture } from "pixi.js";
import { BundleFile } from "../shared/Interfaces";
import { Broadcast } from "./Broadcast";
import { EVENTS } from "../shared/Constants";
import { Sound } from "../controllers/Sound";
import { AssetsConfig } from "../configs/AssetConfig";

export class AssetLoader {
    private static instance: AssetLoader;
    private _broadcast: Broadcast;

    private constructor() {
        this._broadcast = Broadcast.getInstance();
    }

    public static getInstance(): AssetLoader {
        if (!AssetLoader.instance) {
            AssetLoader.instance = new AssetLoader();
        }
        return AssetLoader.instance;
    }

    public async loadBundles(manifest: BundleFile): Promise<void> {
        await Assets.init({ manifest });

        const bundles = manifest.bundles ?? [];
        if (!bundles.length) {
            throw new Error("No bundles found in the manifest.");
        }

        for (let bIndex = 0; bIndex < bundles.length; bIndex++) {
            const bundle = bundles[bIndex];

            await Assets.loadBundle(bundle.name);
        }

        const audioAssets = AssetsConfig.getInstance().getAudioAssets();
        await Sound.getInstance().add(audioAssets);

        this._broadcast.emit(EVENTS.ASSETS_LOADED);

    }

    public getAsset(key: string): Texture {
        const asset = Assets.get(key) as Texture;
        if (!asset) {
            throw new Error(`Asset with key "${key}" not found.`);
        }
        return asset;
    }

    public removeAsset(key: string): void {
        const asset = Assets.get(key) as Texture;
        if (!asset) {
            throw new Error(`Asset with key "${key}" not found.`);
        }

        Assets.unload(key);
    }
}