import { Application, Assets, Container, Sprite } from "pixi.js";
import { gsap } from "gsap";
import { EVENTS } from "../shared/Constants";
import { Broadcast } from "../utils/Broadcast";
import { AssetsConfig } from "../configs/AssetConfig";
import { Background } from "./Background";
import { REFERENCE_RESOLUTION } from "../configs/GameConfig";

export class Loading extends Container {
    private _app: Application;
    private _broadcast: Broadcast;
    private _background: Background;
    private _logo!: Sprite;

    private _startedAt: number = 0;
    private _minDisplayTime = 500;
    private _holdAfter100 = 1500;
    private _fadeOut = 200;

    private _completionPromise: Promise<void>;
    private _resolveCompletion!: () => void;
    private _onAssetsLoaded: () => Promise<void>;

    public constructor(app: Application, background: Container) {
        super();

        this._app = app;
        this._broadcast = Broadcast.getInstance();

        this._background = background as Background;
        this._app?.stage.addChildAt(this._background, 0);

        this._completionPromise = new Promise<void>((resolve) => (this._resolveCompletion = resolve));
        this._onAssetsLoaded = this.completeProgress.bind(this);
        this._broadcast.on(EVENTS.ASSETS_LOADED, this._onAssetsLoaded);

        app.stage.addChild(this);
        app.stage.sortableChildren = true;
        this.zIndex = 9999;
    }

    public async create(): Promise<void> {
        const manifest = AssetsConfig.PRELOAD;
        Assets.addBundle(manifest.bundles[0].name, manifest.bundles[0].assets);

        const backgroundTexture = await Assets.load("loading_background");
        this._background.setBackgroundTexture(backgroundTexture);

        const logoTexture = await Assets.load("game_logo");
        this._logo = Sprite.from(logoTexture);
        this._logo.label = "LoaderLogo";
        this._logo.anchor.set(0.5, 0.5);
        this._logo.position.set(REFERENCE_RESOLUTION.width / 2, REFERENCE_RESOLUTION.height / 2);
        this.addChild(this._logo);
    }

    public mount() {
        // pulse effect
        gsap.to(this._logo, {
            alpha: 0.5,
            duration: 0.25,
            ease: "none",
            yoyo: true,
            repeat: -1
        });

        this._startedAt = performance.now();
    }

    public unmount() {
        gsap.killTweensOf(this._logo);
        this._broadcast.off(EVENTS.ASSETS_LOADED, this._onAssetsLoaded);

        this._app.stage.removeChild(this);

        this.destroy({
            children: true,
            texture: false,
            textureSource: false
        });
    }

    public async completeProgress(): Promise<void> {
        const elapsed = performance.now() - this._startedAt;
        const waitMs = Math.max(0, this._minDisplayTime - elapsed);
        if (waitMs > 0) await new Promise((resolve) => setTimeout(resolve, waitMs));

        // wait a bit after reaching 100%
        if (this._holdAfter100 > 0) {
            await new Promise((resolve) => setTimeout(resolve, this._holdAfter100));
        }

        // fade-out + close
        await new Promise<void>((resolve) => {
            gsap.to(this, {
                alpha: 0,
                duration: this._fadeOut / 1000,
                ease: "none",
                onComplete: () => {
                    this.unmount();
                    resolve();
                }
            });
        });

        this._resolveCompletion?.();
    }

    public get progress(): Promise<void> {
        return this._completionPromise;
    }
}