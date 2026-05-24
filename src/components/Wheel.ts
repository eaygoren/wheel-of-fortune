import { Application, Container, Sprite } from "pixi.js";
import { Slice } from "./Slice";
import { ResponseData, ResponsiveConfig, SliceSpec } from "../shared/Interfaces";
import { SLICE_COLORS, STAR_POSITION, LIGHT_POSITIONS, EVENTS, ORIENTATION, SLICE_TEXTS, SPIN_SPEEDS } from "../shared/Constants";
import gsap from "gsap";
import { Broadcast } from "../utils/Broadcast";
import { Helpers } from "../utils/Helpers";
import { REFERENCE_RESOLUTION } from "../configs/GameConfig";
import { SpinSpeed } from "../shared/Types";

export class Wheel extends Container {
    private _app: Application;
    private _broadcast: Broadcast;
    private _sliceData: SliceSpec;
    private _slices: Slice[] = [];

    private _wheel!: Container;
    private _lightContainers: Container[] = [];
    private _lights: Sprite[][] = [];
    private _stars: Sprite[] = [];
    private _disc!: Sprite;
    private _pick!: Sprite;

    private _isSpinning: boolean = false;
    private _spinSpeed: SpinSpeed = SPIN_SPEEDS.normal;
    private _spinCount: number = 6;

    // Visual position on the wheel for each logical slice index. Randomized at init,
    // so response.targetSliceIndex (logical) still maps to the right slice via lookup.
    private _slicePositions: number[] = [];

    constructor(app: Application, sliceData: SliceSpec) {
        super();

        this._app = app;
        this._broadcast = Broadcast.getInstance();
        this._sliceData = sliceData;

        this.createWheel();
        this.createLights();
        this.createWheelSlices();
        this.eventListeners();
    }

    private eventListeners() {
        this._broadcast.on(EVENTS.SPIN_COMPLETED, (response: ResponseData) => {
            this.onSpinCompleted(response);
        });

        this._broadcast.on(EVENTS.SCREEN_RESIZED, (config: ResponsiveConfig) => {
            this.onScreenResized(config);
        });
    }

    private createWheel() {
        this._disc = Sprite.from('disc');
        this._disc.anchor.set(0.5, 0.5);
        this._disc.label = "Disc";
        this.addChild(this._disc);

        this._wheel = new Container();
        this._wheel.label = "WheelContainer";
        this.addChild(this._wheel);

        let circle = Sprite.from('circle');
        circle.anchor.set(0.5, 0.5);
        circle.label = "Circle";
        this.addChild(circle);
    }

    private createLights() {
        for (let cIndex = 0; cIndex < 6; cIndex++) {
            const container = new Container();
            container.label = `LightContainer${cIndex}`;
            container.angle = cIndex * 60;
            this.addChild(container);
            this._lightContainers[cIndex] = container;
            this._lights[cIndex] = [];

            for (let i = 0; i < LIGHT_POSITIONS.length; i++) {
                const lamb = Sprite.from('lamb');
                lamb.anchor.set(0.5);
                lamb.position.set(LIGHT_POSITIONS[i].x, LIGHT_POSITIONS[i].y);
                container.addChild(lamb);

                const light = Sprite.from('light');
                light.anchor.set(0.5);
                light.position.set(LIGHT_POSITIONS[i].x, LIGHT_POSITIONS[i].y);
                container.addChild(light);
                this._lights[cIndex].push(light);
            }

            const star = Sprite.from('star_light');
            star.anchor.set(0.5, 0.48);
            star.scale.set(0.75);
            star.position.set(STAR_POSITION.x, STAR_POSITION.y);
            container.addChild(star);
            this._stars[cIndex] = star;
        }

        this.playLightAnimations();
    }

    private playLightAnimations(): void {
        this._lights.forEach((lights, cIndex) => {
            const delay = 0.33 * cIndex;
            lights.forEach(light => this.blinkLight(light, delay));
            this.spinStar(this._stars[cIndex]);
        });
    }

    private resetLightAnimations(restartAfter = 0.2, duration = 0.25): void {
        this._lights.flat().forEach(light => {
            gsap.killTweensOf(light);
            gsap.to(light, { alpha: 0, duration: 0.2, ease: "none" });
        });

        if (restartAfter > 0) {
            this._lights.forEach(lights => {
                lights.forEach(light => this.blinkLight(light, restartAfter, duration));
            });
        }
    }

    private blinkLight(light: Sprite, delay = 0, duration = 0.5): void {
        gsap.killTweensOf(light);
        gsap.fromTo(light,
            { alpha: 0 },
            { alpha: 1, duration, delay, ease: "none", repeat: -1, yoyo: true }
        );
    }

    private spinStar(star: Sprite): void {
        gsap.killTweensOf(star);
        gsap.fromTo(star,
            { angle: 0 },
            { angle: 360, duration: 3, ease: "none", repeat: -1 }
        );
    }

    private createWheelSlices() {
        const sliceAngle = this._sliceData.count > 0 ? 360 / this._sliceData.count : 0;
        this._slicePositions = this.shuffledPositions(this._sliceData.count);

        for (let index = 0; index < this._sliceData.count; index++) {
            const position = this._slicePositions[index];

            this._slices[index] = new Slice(this._app,
                {
                    angle: sliceAngle,
                    color: SLICE_COLORS[index],
                    count: this._sliceData.count,
                    index: index,
                    radius: this._sliceData.radius,
                    targetAngle: (360 - (sliceAngle * position)),
                    text: SLICE_TEXTS[index]
                }
            );

            this._slices[index].rotation = position * sliceAngle * (Math.PI / 180);
            this._wheel.addChild(this._slices[index]);
        }

        for (let index = 0; index < this._sliceData.count; index++) {
            let line = Sprite.from('line');
            line.anchor.set(0, 1);
            line.angle = ((360 / this._sliceData.count) * index) + (180 / this._sliceData.count) - 1;
            line.label = "Line" + index;
            this._wheel.addChild(line);
        }

        this._pick = Sprite.from('pick');
        this._pick.anchor.set(0.5, 0.5);
        this._pick.scale.set(0.75, -0.75);
        this._pick.position.set(0, -30);
        this._pick.label = "Pick";
        this.addChild(this._pick);
    }

    public startSpin(response: ResponseData) {
        if (this._isSpinning) {
            return;
        }

        this._isSpinning = true;

        this._broadcast.emit(EVENTS.SPIN_STARTED);

        const normalizeAngle = (value: number): number => ((value % 360) + 360) % 360;
        const targetAngle = normalizeAngle(this.getSliceTargetAngle(response.targetSliceIndex));
        const currentAngle = normalizeAngle(this._wheel.angle);

        this.resetLightAnimations(0.2, 0.25);

        gsap.killTweensOf(this._wheel);
        this._wheel.angle = currentAngle;

        const startDelta = (360 - currentAngle) % 360;
        const loopTurns = Math.max(0, this._spinCount);
        const endDelta = 360 + targetAngle;
        const loopTurnDuration = this._spinSpeed === SPIN_SPEEDS.normal ? 0.3 : 0.18;

        const timeline = gsap.timeline({
            onComplete: () => {
                this._wheel.angle = targetAngle;
                this.onWheelStopped(response);
            }
        });

        if (startDelta > 0.001) {
            timeline.to(this._wheel, {
                duration: 0.5 + (startDelta / 360) * 0.4,
                angle: `+=${startDelta}`,
                ease: 'power3.in'
            });
        }

        if (loopTurns > 0) {
            timeline.to(this._wheel, {
                duration: loopTurns * loopTurnDuration,
                angle: `+=${loopTurns * 360}`,
                ease: 'none'
            });
        }

        timeline.to(this._wheel, {
            duration: this._spinSpeed === SPIN_SPEEDS.normal ? 1.4 : 0.9,
            angle: `+=${endDelta}`,
            ease: 'power3.out'
        });
    }

    private onWheelStopped(response: ResponseData): void {
        this._broadcast.emit(EVENTS.WHEEL_COMPLETED, response);

        this._broadcast.emit(EVENTS.UI_INFO_DISPLAY_CHANGED, {
            message: `Total Win: $${Helpers.convertToDecimal(response.winAmount) as string}`
        });
    }

    private onSpinCompleted(response: ResponseData) {
        this._isSpinning = false;

        gsap.killTweensOf(this._wheel);
        this._wheel.angle = this.getSliceTargetAngle(response.targetSliceIndex);

        this.playLightAnimations();
    }

    private getSliceTargetAngle(index: number): number {
        const sliceAngle = this._sliceData.count > 0 ? 360 / this._sliceData.count : 0;
        const position = this._slicePositions[index] ?? index;
        return 360 - (sliceAngle * position);
    }

    private shuffledPositions(count: number): number[] {
        const positions = Array.from({ length: count }, (_, i) => i);
        for (let i = positions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [positions[i], positions[j]] = [positions[j], positions[i]];
        }
        return positions;
    }

    public updateSliceValues(newValues: Array<number>): void {
        newValues.forEach((value, index) => {
            if (index < this._slices.length) {
                this._slices[index].updateSliceText(value);
            }
        });
    }

    private onScreenResized(config: ResponsiveConfig): void {
        switch (config.orientation) {
            case ORIENTATION.landscape:
                this.scale.set(0.9, 0.9);
                this.position.set(REFERENCE_RESOLUTION.width / 2, 490);
                break;
            case ORIENTATION.portrait:
                this.scale.set(1.3, 1.3);
                this.position.set(REFERENCE_RESOLUTION.width / 2, 350);
                break;
        }
    }

    public get isSpinning(): boolean {
        return this._isSpinning;
    }

    public get spinSpeed(): SpinSpeed {
        return this._spinSpeed;
    }

    public set spinSpeed(speed: SpinSpeed) {
        this._spinSpeed = speed;

        this._spinCount = speed === SPIN_SPEEDS.normal ? 6 : 3;
    }
}