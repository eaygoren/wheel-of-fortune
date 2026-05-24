import { Application, Container, Graphics, MeshRope, Point, Sprite, Text } from "pixi.js";
import { SliceArgs } from "../shared/Interfaces";
import { Helpers } from "../utils/Helpers";
import { GLOW_COLORS, TEXT_STYLE } from "../shared/Constants";

export class Slice extends Container {
    private _app: Application;
    private _sliceGraphics!: Graphics;
    private _sliceGlow!: Sprite;
    private _sliceText!: MeshRope;
    private _angle: number;
    private _color: number | string;
    private _count: number;
    private _index: number;
    private _radius: number;
    private _text: number | string;
    private _targetAngle: number;

    /**
     * Create Slice by giving angle, color, count, index, radius and text values.
     * @param app Pixi Application instance
     * @param sliceArgs Object containing angle, color, count, index, radius and text values for the slice.
     * @example new Slice(app, { angle: 45, color: 0xFF0000, count: 8, index: 0, radius: 200, text: '100' });
     */
    constructor(app: Application, sliceArgs: SliceArgs) {
        super();

        this._app = app;
        this._angle = sliceArgs.angle;
        this._color = sliceArgs.color;
        this._count = sliceArgs.count;
        this._index = sliceArgs.index;
        this._radius = sliceArgs.radius;
        this._targetAngle = sliceArgs.targetAngle;
        this._text = sliceArgs.text;

        this.createSlice(sliceArgs);
        this.createSliceGlow();
        this.createSliceText(this._text);
    }

    private createSlice(sliceArgs: SliceArgs): void {
        const { angle, color, index, radius } = sliceArgs;
        const angleRad = (angle * Math.PI) / 180;

        this._sliceGraphics = new Graphics();
        this._sliceGraphics.beginPath();
        this._sliceGraphics.moveTo(0, 0);
        this._sliceGraphics.arc(0, 0, radius, -((Math.PI / 2) + (angleRad / 2)), -((Math.PI / 2) - (angleRad / 2)));
        this._sliceGraphics.lineTo(0, 0);
        this._sliceGraphics.fill({ color });
        this._sliceGraphics.closePath();
        this._sliceGraphics.label = "Slice" + index;
        this.addChild(this._sliceGraphics);
    }

    private createSliceGlow(): void {
        this._sliceGlow = Sprite.from('slice_glow');
        this._sliceGlow.anchor.set(0.5, 0.5);
        this._sliceGlow.position.set(0, -160);
        this._sliceGlow.angle = 90;
        this._sliceGlow.tint = GLOW_COLORS[this._index];
        this._sliceGlow.label = "SliceGlow";
        this.addChild(this._sliceGlow);
    }

    private createSliceText(text: number | string): void {
        const points: Point[] = Helpers.generateArcPath(-this._angle * 5.5, this._angle, 360);
        const ropeTexture = this.generateTextTexture(text);

        this._sliceText = new MeshRope({ texture: ropeTexture, points });
        this._sliceText.label = 'SliceText';
        this._sliceText.position.set(0, -30);
        this._sliceText.angle = this._angle * 1.5;
        this.addChild(this._sliceText);
    }

    private generateTextTexture(text: number | string) {
        const labelStyle = TEXT_STYLE.clone();
        labelStyle.fontSize = 45;
        const label = new Text({
            text: typeof text === "number" ? `$${Helpers.convertToDecimal(text)}` : text,
            style: labelStyle
        });

        const texture = this._app.renderer.generateTexture(label);
        label.destroy();
        return texture;
    }

    public updateSliceText(newText: number): void {
        this._text = newText;

        if (!this._sliceText) {
            this.createSliceText(newText);
            return;
        }

        const newTexture = this.generateTextTexture(newText);
        const previousTexture = this._sliceText.texture;
        this._sliceText.texture = newTexture;

        if (previousTexture && previousTexture !== newTexture) {
            previousTexture.destroy(true);
        }
    }

    //#region Getters and Setters
    public get angle(): number {
        return this._angle;
    }

    public get color(): number | string {
        return this._color;
    }

    public get count(): number {
        return this._count;
    }

    public get index(): number {
        return this._index;
    }

    public get radius(): number {
        return this._radius;
    }

    public get targetAngle(): number {
        return this._targetAngle;
    }

    public get text(): number | string {
        return this._text;
    }
    public set text(value: number | string) {
        this._text = value;
        if (typeof value === "number") {
            this.updateSliceText(value);
        }
    }
    //#endregion
}