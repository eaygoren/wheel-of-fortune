import { Container, Sprite, Texture } from "pixi.js";
import { REFERENCE_RESOLUTION } from "../configs/GameConfig";
import { Broadcast } from "../utils/Broadcast";
import { EVENTS } from "../shared/Constants";

export class Background extends Container {
    private static instance: Background;
    private _broadcast: Broadcast;

    private _background: Sprite;

    private constructor() {
        super();

        this._broadcast = Broadcast.getInstance();

        this.eventListeners();

        this._background = Sprite.from(Texture.EMPTY);
        this._background.label = "Background";
        this._background.anchor.set(0.5, 0.5);
        this._background.position.set(REFERENCE_RESOLUTION.width / 2, 40);
        this.addChild(this._background);
    }

    public static getInstance(): Background {
        if (!Background.instance) {
            Background.instance = new Background();
        }
        return Background.instance;
    }

    private eventListeners(): void {
        this._broadcast.on(EVENTS.FREE_SPIN_STARTED, () => {
            this.setBackgroundTexture(Texture.from("free_spin_background"));
        });
        this._broadcast.on(EVENTS.FREE_SPIN_COMPLETED, () => {
            this.setBackgroundTexture(Texture.from("base_background"));
        });
    }

    public setBackgroundTexture(texture: Texture): void {
        this._background.texture = texture;
    }

    public get backgroundSprite(): Sprite {
        return this._background;
    }
}