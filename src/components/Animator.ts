import { Application, Container, MeshRope, Point, Sprite, Text, Texture, Ticker } from "pixi.js";
import { REFERENCE_RESOLUTION } from "../configs/GameConfig";
import { EVENTS, GLOW_COLORS, ORIENTATION, PARTICLE_CONFIG, SLICE_COLORS, TEXT_STYLE } from "../shared/Constants";
import { Emitter, upgradeConfig } from "@barvynkoa/particle-emitter";
import gsap from "gsap";
import { Helpers } from "../utils/Helpers";
import { Counter } from "../utils/Counter";
import { Broadcast } from "../utils/Broadcast";
import { ResponsiveConfig } from "../shared/Interfaces";

export class Animator extends Container {
    private _app: Application;
    private _broadcast: Broadcast;
    private _counter!: Counter;
    private _particleContainer!: Container;
    private _emitter!: Emitter;
    private _popupContainer!: Container;
    private _popupBackground!: Sprite;
    private _popupGlow!: Sprite;
    private _popupContentText!: Text;
    private _scaleFactor: number = 0.875;

    public constructor(app: Application) {
        super();

        this._app = app;
        this._broadcast = Broadcast.getInstance();

        this.eventListeners();
        this.createParticleContainer();
        this.createEmitter();
        this.createPopupContainer();
        this.createCounter();
        this.setTicker();
    }

    private eventListeners() {
        this._broadcast.on(EVENTS.SCREEN_RESIZED, (config: ResponsiveConfig) => {
            this.onScreenResized(config);
        });
    }

    private createParticleContainer(): void {
        this._particleContainer = new Container();
        this._particleContainer.label = "ParticleContainer";
        this._particleContainer.position.set(REFERENCE_RESOLUTION.width / 2, REFERENCE_RESOLUTION.height / 2);
        this.addChild(this._particleContainer);
    }

    private createEmitter(): void {
        this._emitter = new Emitter(this._particleContainer, upgradeConfig(PARTICLE_CONFIG, [
            Texture.from('confetti'),
            Texture.from('star'),
            Texture.from('point')
        ]));
        this._emitter.emit = false;
    }

    private createPopupContainer(): void {
        this._popupContainer = new Container();
        this._popupContainer.label = "PopupContainer";
        this._popupContainer.position.set(REFERENCE_RESOLUTION.width / 2, 490);
        this._popupContainer.scale.set(this._scaleFactor, this._scaleFactor);
        this._popupContainer.visible = false;
        this.addChild(this._popupContainer);

        this._popupBackground = Sprite.from('popup_background');
        this._popupBackground.label = "PopupBackground";
        this._popupBackground.anchor.set(0.5, 0.5);
        this._popupContainer.addChild(this._popupBackground);

        this._popupGlow = Sprite.from('popup_glow');
        this._popupGlow.label = "PopupGlow";
        this._popupGlow.anchor.set(0.5, 0.5);
        this._popupContainer.addChild(this._popupGlow);

        const popupHeaderStyle = TEXT_STYLE.clone();
        popupHeaderStyle.fontSize = 70;
        const popupHeaderText = new Text({
            text: "CONGRATULATIONS!",
            style: popupHeaderStyle
        });
        const points: Point[] = Helpers.generateArcPath((popupHeaderText.width / 2) - 60, 130, 360);
        const texture = this._app.renderer.generateTexture(popupHeaderText);
        const popupHeaderRope = new MeshRope({ texture, points });
        popupHeaderRope.label = 'PopupHeaderRope';
        popupHeaderRope.position.set(0, 15);
        popupHeaderRope.angle = 205;
        this._popupContainer.addChild(popupHeaderRope);

        const popupYouWonStyle = TEXT_STYLE.clone();
        popupYouWonStyle.fontSize = 70;
        const popupYouWonText = new Text({
            text: "You Won",
            style: popupYouWonStyle
        });
        popupYouWonText.label = "PopupYouWonText";
        popupYouWonText.anchor.set(0.5, 0.5);
        this._popupContainer.addChild(popupYouWonText);

        const popupTextStyle = TEXT_STYLE.clone();
        popupTextStyle.fontSize = 80;
        this._popupContentText = new Text({
            text: '',
            style: popupTextStyle
        });
        this._popupContentText.label = "PopupContentText";
        this._popupContentText.anchor.set(0.5, 0.5);
        this._popupContentText.position.set(0, 140);
        this._popupContainer.addChild(this._popupContentText);
    }

    private createCounter(): void {
        this._counter = new Counter({
            text: this._popupContentText
        });
    }

    private setTicker(): void {
        let ticker = Ticker.shared;
        ticker.add((ticker: Ticker) => {
            this._particleContainer.children.forEach(element => {
                if ((element as Sprite).tint === 0xffffff) {
                    (element as Sprite).tint = SLICE_COLORS[Math.floor(Math.random() * (SLICE_COLORS.length - 0.01))];
                }
            });
            this._emitter.update(ticker.deltaTime * 0.1);
        }, this);
    }

    public showPopup(amount: number | string, index: number, duration: number = 1000): Promise<void> {
        return new Promise((resolve) => {
            gsap.fromTo(this._popupContainer.scale, {
                x: 0,
                y: 0
            }, {
                x: this._scaleFactor,
                y: this._scaleFactor,
                duration: 0.25,
                ease: "back.out(1.7)",
                onStart: () => {
                    this._popupContainer.visible = true;
                    this._popupBackground.tint = SLICE_COLORS[index];
                    this._popupGlow.tint = GLOW_COLORS[index];
                    this.triggerParticles();
                },
                onComplete: async () => {
                    if (typeof amount === "number") {
                        await this._counter.playCounterAnimation({ current: 0, target: amount, duration: duration / 1000 });
                    } else {
                        this._popupContentText.text = amount;
                    }

                    gsap.to(this._popupContainer.scale, {
                        x: 0,
                        y: 0,
                        duration: 0.25,
                        ease: "back.in(1.7)",
                        delay: 1.5,
                        onComplete: () => {
                            this._popupContainer.visible = false;
                            this._popupContentText.text = '';
                            this.stopParticles();
                            resolve();
                        }
                    });
                }
            });
        });
    }

    public triggerParticles(): void {
        this._emitter.emit = true;
    }

    public stopParticles(): void {
        this._emitter.emit = false;
    }

    private onScreenResized(config: ResponsiveConfig): void {
        switch (config.orientation) {
            case ORIENTATION.landscape:
                this._scaleFactor = 0.875;
                this._popupContainer.position.set(REFERENCE_RESOLUTION.width / 2, 490);
                break;
            case ORIENTATION.portrait:
                this._scaleFactor = 1.265;
                this._popupContainer.position.set(REFERENCE_RESOLUTION.width / 2, 350);
                break;
        }

        this._popupContainer.scale.set(this._scaleFactor, this._scaleFactor);
    }
}