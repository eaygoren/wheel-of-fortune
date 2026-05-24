import { Circle, Container, Sprite, Text } from "pixi.js";
import { TEXT_STYLE } from "../shared/Constants";
import { REFERENCE_RESOLUTION } from "../configs/GameConfig";
import { DEFAULT_BALANCE } from "../configs/ServerConfig";
import { Helpers } from "../utils/Helpers";
import gsap from "gsap";
import { Server } from "../controllers/Server";

export class Splash extends Container {
    private _server: Server;
    private _descriptionText!: Text;
    private _balanceAmount!: Text;
    private _toggleContainer!: Container;
    private _toggleBackground!: Sprite;
    private _toggleText!: Text;
    private _toggleIndicator!: Sprite;
    private _continueContainer!: Container;
    private _continueText!: Text;
    private _continueButton!: Sprite;
    private _isFeatureEnabled: boolean = false;
    private _resolveClose?: (isFeatureEnabled: boolean) => void;
    private _detachedParent: Container | null = null;
    public constructor() {
        super();

        this._server = Server.getInstance();

        this.createSplashContent();
        this.eventListeners();
    }

    private eventListeners() {
        this._toggleContainer.on("pointerdown", () => {
            this._isFeatureEnabled = !this._isFeatureEnabled;
            this.updateToggleState();
        });

        this._continueButton.on("pointerenter", () => {
            gsap.to(this._continueButton.scale, { x: 0.85, y: 0.85, duration: 0.2, ease: "power2.out" });
        });

        this._continueButton.on("pointerleave", () => {
            gsap.to(this._continueButton.scale, { x: 0.75, y: 0.75, duration: 0.2, ease: "power2.out" });
        });

        this._continueButton.on("pointerdown", () => {
            gsap.to(this._continueButton.scale, {
                x: 0.75, y: 0.75, duration: 0.2, ease: "power2.out",
                onComplete: () => {
                    void this.closeFeatureScreen();
                }
            });
        });
    }

    private createSplashContent(): void {
        const descriptionTextStyle = TEXT_STYLE.clone();
        descriptionTextStyle.fontSize = 40;
        descriptionTextStyle.align = "justify";
        descriptionTextStyle.wordWrap = true;
        descriptionTextStyle.wordWrapWidth = 650;
        this._descriptionText = new Text({
            text: "Spin once and get your result instantly, or experience the bonus game as a separate game mode.\n\nUse the toggle below to switch between modes.",
            style: descriptionTextStyle
        });
        this._descriptionText.label = "DescriptionText";
        this._descriptionText.anchor.set(0.5, 0.5);
        this._descriptionText.position.set(REFERENCE_RESOLUTION.width / 2, 360);
        this.addChild(this._descriptionText);

        const balanceLabelStyle = TEXT_STYLE.clone();
        balanceLabelStyle.fontSize = 35;
        balanceLabelStyle.fill = '#7de14f';
        balanceLabelStyle.fontVariant = "small-caps";
        const balanceLabel = new Text({
            text: "Current Balance:",
            style: balanceLabelStyle
        });
        balanceLabel.label = "BalanceLabel";
        balanceLabel.anchor.set(0, 0.5);
        balanceLabel.position.set(650, 565);
        this.addChild(balanceLabel);

        const balanceAmountStyle = TEXT_STYLE.clone();
        balanceAmountStyle.fontSize = 40;
        balanceAmountStyle.fill = '#ff0000';
        this._balanceAmount = new Text({
            text: `$${Helpers.convertToDecimal(this._server.balance || DEFAULT_BALANCE)}`,
            style: balanceAmountStyle
        });
        this._balanceAmount.label = "BalanceAmount";
        this._balanceAmount.anchor.set(1, 0.5);
        this._balanceAmount.position.set(1265, 565);
        this.addChild(this._balanceAmount);

        const infoTextStyle = TEXT_STYLE.clone();
        infoTextStyle.fontSize = 35;
        infoTextStyle.fill = '#7de14f';
        infoTextStyle.fontVariant = "small-caps";
        const infoText = new Text({
            text: "Standalone Bonus Game Mode:",
            style: infoTextStyle
        });
        infoText.label = "InfoText";
        infoText.anchor.set(0, 0.5);
        infoText.position.set(650, 650);
        this.addChild(infoText);

        this._toggleContainer = new Container();
        this._toggleContainer.label = "ToggleContainer";
        this._toggleContainer.position.set(1200, 650);
        this._toggleContainer.interactive = true;
        this._toggleContainer.cursor = "pointer";
        this.addChild(this._toggleContainer);

        this._toggleBackground = Sprite.from("toggle_background");
        this._toggleBackground.label = "ToggleBackground";
        this._toggleBackground.anchor.set(0.5, 0.5);
        this._toggleBackground.tint = '#b0bec5';
        this._toggleContainer.addChild(this._toggleBackground);

        const toogleTextStyle = TEXT_STYLE.clone();
        toogleTextStyle.fill = '#000000';
        toogleTextStyle.fontSize = 24;
        toogleTextStyle.dropShadow = false;
        toogleTextStyle.stroke = {
            width: 0
        }
        this._toggleText = new Text({
            text: "OFF",
            style: toogleTextStyle
        });
        this._toggleText.label = "ToggleText";
        this._toggleText.anchor.set(0.5, 0.5);
        this._toggleText.position.set(30, 0);
        this._toggleContainer.addChild(this._toggleText);

        this._toggleIndicator = Sprite.from("toggle_indicator");
        this._toggleIndicator.label = "ToggleIndicator";
        this._toggleIndicator.anchor.set(0.5, 0.5);
        this._toggleIndicator.position.set(-34, 0);
        this._toggleIndicator.tint = '#ecf0f1';
        this._toggleContainer.addChild(this._toggleIndicator);

        this._continueContainer = new Container();
        this._continueContainer.label = "ContinueContainer";
        this._continueContainer.position.set(REFERENCE_RESOLUTION.width / 2, 800);
        this.addChild(this._continueContainer);

        const continueTextStyle = TEXT_STYLE.clone();
        continueTextStyle.fontSize = 30;
        continueTextStyle.fontStyle = 'italic';
        this._continueText = new Text({
            text: "Click to Continue",
            style: continueTextStyle
        });
        this._continueText.label = "ContinueText";
        this._continueText.anchor.set(0.5, 0.5);
        this._continueText.position.set(-50, 0);
        this._continueContainer.addChild(this._continueText);

        this._continueButton = Sprite.from("continue_button");
        this._continueButton.label = "ContinueButton";
        this._continueButton.anchor.set(0.5, 0.5);
        this._continueButton.scale.set(0.75, 0.75);
        this._continueButton.position.set(130, 0);
        this._continueButton.hitArea = new Circle(0, 0, 60);
        this._continueButton.interactive = true;
        this._continueButton.cursor = "pointer";
        this._continueContainer.addChild(this._continueButton);
    }

    private updateToggleState(): void {
        gsap.killTweensOf(this._toggleIndicator);
        if (this._isFeatureEnabled) {
            this._toggleText.text = "ON";
            this._toggleText.position.set(-30, 0);
            gsap.to(this._toggleIndicator, {
                x: 34, duration: 0.3, ease: "power2.out",
                onStart: () => {
                    gsap.killTweensOf(this._toggleIndicator.scale);
                    gsap.fromTo(this._toggleIndicator.scale, { y: 1 }, { y: 0.8, duration: 0.1, ease: "power2.out", yoyo: true, repeat: 1 });
                }
            });
            this._toggleBackground.tint = '#4caf50';
        } else {
            this._toggleText.text = "OFF";
            this._toggleText.position.set(30, 0);
            gsap.to(this._toggleIndicator, {
                x: -34, duration: 0.3, ease: "power2.out",
                onStart: () => {
                    gsap.killTweensOf(this._toggleIndicator.scale);
                    gsap.fromTo(this._toggleIndicator.scale, { y: 1 }, { y: 0.8, duration: 0.1, ease: "power2.out", yoyo: true, repeat: 1 });
                }
            });
            this._toggleBackground.tint = '#b0bec5';
        }
    }

    private updateBalance(amount: number): void {
        this._balanceAmount.text = `$${Helpers.convertToDecimal(amount)}`;
    }

    private async closeFeatureScreen(): Promise<void> {
        gsap.killTweensOf(this);
        await new Promise<void>((resolve) => {
            gsap.to(this, { alpha: 0, duration: 0.3, ease: "power2.out", onComplete: () => resolve() });
        });

        if (this.parent) {
            this._detachedParent = this.parent as Container;
            this._detachedParent.removeChild(this);
        }

        if (this._resolveClose) {
            this._resolveClose(this._isFeatureEnabled);
            this._resolveClose = undefined;
        }
    }

    public async waitForClose(): Promise<boolean> {
        return new Promise<boolean>((resolve) => {
            this._resolveClose = resolve;
        });
    }

    public reopen(): Promise<boolean> {
        this._isFeatureEnabled = false;
        gsap.killTweensOf(this._continueButton.scale);
        this._continueButton.scale.set(0.75, 0.75);
        this.updateToggleState();
        this.updateBalance(this._server.balance);
        if (!this.parent && this._detachedParent) {
            this._detachedParent.addChild(this);
        }
        gsap.killTweensOf(this);
        this.alpha = 0;
        gsap.to(this, { alpha: 1, duration: 0.3, ease: "power2.out" });
        return this.waitForClose();
    }
}