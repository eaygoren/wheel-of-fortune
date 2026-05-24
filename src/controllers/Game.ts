import { Application, Container } from "pixi.js";
import { Broadcast } from "../utils/Broadcast";
import { FreeSpin } from "./FreeSpin";
import { AutoPlay } from "./AutoPlay";
import { Session } from "./Session";
import { HtmlUI } from "../components/HtmlUI";
import { ACTION, EVENTS, SLICE_COUNT, SLICE_RADIUS, SLICE_TEXTS } from "../shared/Constants";
import { ResponseData } from "../shared/Interfaces";
import { Action, SpinSpeed } from "../shared/Types";
import { Wheel } from "../components/Wheel";
import { Server } from "./Server";
import { Animator } from "../components/Animator";
import { Sound } from "./Sound";
import { Helpers } from "../utils/Helpers";
import { Splash } from "../components/Splash";
import gsap from "gsap";

export class Game {
    private _app: Application;
    private _broadcast: Broadcast;
    private _server: Server;
    private _freeSpin: FreeSpin;
    private _autoPlay: AutoPlay;
    private _session: Session;
    private _ui!: HtmlUI;
    private _wheel!: Wheel;
    private _animator!: Animator;
    private _sound: Sound;
    private _splash: Splash;

    private _isFeatureEnabled: boolean = false;
    private _isKeyHeld: boolean = false;
    private _isInSplash: boolean = false;

    constructor(app: Application, isFeatureEnabled: boolean, splash: Splash) {
        this._app = app;
        this._isFeatureEnabled = isFeatureEnabled;
        this._splash = splash;

        this._broadcast = Broadcast.getInstance();
        this._server = Server.getInstance();
        this._freeSpin = FreeSpin.getInstance();
        this._autoPlay = AutoPlay.getInstance();
        this._session = Session.getInstance();
        this._sound = Sound.getInstance();

        this.eventListeners();
        this.createWheel();
        this.createControls();
        this.createAnimator();

        this.fadeIn(this._wheel, this._animator);

        this._sound.play("main_theme_music", true, 0.25);
    }

    private fadeIn(...targets: Container[]): Promise<void> {
        return new Promise<void>((resolve) => {
            let remaining = targets.length;
            if (remaining === 0) return resolve();
            targets.forEach((t) => {
                gsap.killTweensOf(t);
                t.alpha = 0;
                gsap.to(t, {
                    alpha: 1, duration: 0.3, ease: "power2.out",
                    onComplete: () => { if (--remaining === 0) resolve(); }
                });
            });
        });
    }

    private fadeOut(...targets: Container[]): Promise<void> {
        return new Promise<void>((resolve) => {
            let remaining = targets.length;
            if (remaining === 0) return resolve();
            targets.forEach((t) => {
                gsap.killTweensOf(t);
                gsap.to(t, {
                    alpha: 0, duration: 0.3, ease: "power2.out",
                    onComplete: () => { if (--remaining === 0) resolve(); }
                });
            });
        });
    }

    private createWheel(): void {
        this._wheel = new Wheel(this._app, {
            count: SLICE_COUNT,
            radius: SLICE_RADIUS,
        });
        this._app.stage.addChild(this._wheel);
    }

    private createControls(): void {
        this._ui = HtmlUI.getInstance(this._isFeatureEnabled);

        this._broadcast.emit(EVENTS.UI_INFO_DISPLAY_CHANGED, {
            message: 'GOOD LUCK!'
        });
    }

    private createAnimator(): void {
        this._animator = new Animator(this._app);
        this._app.stage.addChild(this._animator);
    }

    private eventListeners(): void {
        this._broadcast.on(EVENTS.SPIN_BUTTON_CLICKED, async () => {
            await this.onSpinButtonClicked();
        });

        this._broadcast.on(EVENTS.WHEEL_COMPLETED, async (response: ResponseData) => {
            await this.onWheelCompleted(response);
        });

        this._broadcast.on(EVENTS.SPIN_COMPLETED, async (response: ResponseData) => {
            await this.onSpinCompleted(response);
        });

        this._broadcast.on(EVENTS.SPIN_CANCELLED, () => {
            this._isKeyHeld = false;
        });

        this._broadcast.on(EVENTS.AUTO_PLAY_STARTED, async (options: { count: number }) => {
            await this.onAutoPlayStarted(options);
        });

        this._broadcast.on(EVENTS.AUTO_PLAY_STOPPED, () => {
            this.onAutoPlayStopped();
        });

        this._broadcast.on(EVENTS.UI_BET_CHANGED, (options: { bet: number }) => {
            this.onBetChanged(options.bet);
        });

        this._broadcast.on(EVENTS.UI_SPEED_CHANGED, (options: { speed: SpinSpeed }) => {
            this.onSpeedChanged(options.speed);
        });

        this._broadcast.on(EVENTS.UI_VOLUME_CHANGED, (options: { volume: number }) => {
            this.onVolumeChanged(options.volume);
        });

        this._broadcast.on(EVENTS.UI_SFX_TOGGLED, (options: { enabled: boolean }) => {
            this.onSoundFXToggled(options.enabled);
        });

        this._broadcast.on(EVENTS.UI_MUSIC_TOGGLED, (options: { enabled: boolean }) => {
            this.onMusicToggled(options.enabled);
        });

        this._broadcast.on(EVENTS.UI_HOME_CLICKED, async () => {
            if (this._isInSplash) return;
            if (!this.canSpin()) return;

            this._sound.stop("main_theme_music");
            await this.returnToSplash();
        });

        // Keydown listener for initiating game actions
        window.addEventListener("keydown", async (event) => {
            await this.onKeyDown(event);
        });

        // Keyup listener to reset the key held state when the spacebar is released
        window.addEventListener("keyup", (event) => {
            this.onKeyUp(event);
        });
    }

    private canSpin(): boolean {
        return !this._isInSplash && !this._isKeyHeld && !this._wheel.isSpinning && !this._autoPlay.isRunning && !this._freeSpin.isRunning;
    }

    private async tryStartSpin(): Promise<void> {
        if (!this.canSpin()) return;

        this._isKeyHeld = true;

        this._broadcast.emit(EVENTS.UI_INFO_DISPLAY_CHANGED, {
            message: 'GOOD LUCK!'
        });

        if (!this.validateBet()) {
            this._broadcast.emit(EVENTS.SPIN_CANCELLED);
            return;
        }

        await this.startSpin(ACTION.spin);
    }

    private async onKeyDown(event: KeyboardEvent): Promise<void> {
        if (this._isInSplash) return;
        switch (event.code) {
            case "Space":
                await this.tryStartSpin();
                break;
            case "KeyF":
                this._server.forceFreeSpin = !this._server.forceFreeSpin;
                console.log("Force free spin:", this._server.forceFreeSpin);
                break;
            case "Digit1":
            case "Digit2":
            case "Digit3":
            case "Digit4":
            case "Digit5":
            case "Digit6":
            case "Digit7": {
                const index = Number(event.code.slice(-1)) - 1;
                this._server.forceSliceIndex = index;
                console.log("Force slice index:", index, "Value:", `$${Helpers.convertToDecimal(SLICE_TEXTS[index] as number)}`);
                break;
            }
        }
    }

    private onKeyUp(event: KeyboardEvent): void {
        switch (event.code) {
            case "Space":
                this._isKeyHeld = false;
                break;
        }
    }

    private async startSpin(action: Action): Promise<void> {
        const bet = action === ACTION.freeSpin ? 0 : this._session.bet;
        const deductBet = this._isFeatureEnabled;

        try {
            const response: ResponseData = await this._server.spin(bet, action, deductBet);
            console.log("Spin response:", response);

            const optimisticBalance = deductBet ? response.balance.before - bet : response.balance.before;
            this._ui.updateBalance(optimisticBalance);
            this._session.updateFromResponse(response);
            this._wheel.startSpin(response);
            this._sound.playThen("spin_start_sfx", "spin_loop_sfx");
        } catch (error: any) {
            console.error("Spin failed:", error.message);
        }
    }

    private async onSpinButtonClicked(): Promise<void> {
        await this.tryStartSpin();
    }

    private validateBet(): boolean {
        if (this._session.bet <= this._session.balance) return true;

        if (this._ui.reduceBetToAffordable()) {
            this._ui.showBetToast('Bet reduced');
            return false;
        }

        this._ui.showBetToast('Insufficient balance');
        return false;
    }

    private async onWheelCompleted(response: ResponseData): Promise<void> {
        if (this._sound.isPlaying('spin_loop_sfx')) {
            this._sound.fade('spin_loop_sfx', 1, 0, 0.25);
        }

        this._broadcast.emit(EVENTS.UI_HIDE);
        this._sound.fade("main_theme_music", 0.25, 0, 0.25);
        this._sound.play("popup_sfx");
        const message = (response.freeSpins && response.freeSpins.remainingRounds === response.freeSpins.totalRounds)
            ? `${response.freeSpins.totalRounds} Free Spins!`
            : response.winAmount;
        await this._animator.showPopup(message, response.targetSliceIndex);
        this._sound.fade("main_theme_music", 0, 0.25, 0.25);
        this._broadcast.emit(EVENTS.UI_SHOW);

        this._broadcast.emit(EVENTS.SPIN_COMPLETED, response);
    }

    private async onSpinCompleted(response: ResponseData): Promise<void> {
        if (response.freeSpins && response.nextAction === ACTION.freeSpin) {
            if (this._freeSpin.isRunning === false) {
                this._freeSpin.startFreeSpins(response.freeSpins.totalRounds);
            }

            if (response.freeSpins.extraRounds > 0) {
                this._freeSpin.addExtraSpins(response.freeSpins.extraRounds);
            }

            if (await this._freeSpin.continueFreeSpins() === true) {
                this._freeSpin.addWin(response.winAmount);
                await this.startSpin(ACTION.freeSpin);
                return;
            }
        } else if (this._freeSpin.isRunning) {
            this._freeSpin.stopFreeSpins();
        }

        if (await this._autoPlay.continueAutoPlay() === true) {
            this._autoPlay.addWin(response.winAmount);
            await this.startSpin(ACTION.spin);
            return;
        }

        this._isKeyHeld = false;

        if (!this._isFeatureEnabled) {
            this._sound.stop("main_theme_music");
            await this.returnToSplash();
        }
    }

    private async returnToSplash(): Promise<void> {
        this._isInSplash = true;
        this._broadcast.emit(EVENTS.UI_HIDE);
        await this.fadeOut(this._wheel, this._animator);
        this._app.stage.removeChild(this._wheel);
        this._app.stage.removeChild(this._animator);
        const nextMode = await this._splash.reopen();
        this._app.stage.addChild(this._wheel);
        this._app.stage.addChild(this._animator);
        this._isFeatureEnabled = nextMode;
        this._ui.setFeatureEnabled(nextMode);
        this._broadcast.emit(EVENTS.UI_SHOW);
        this._broadcast.emit(EVENTS.UI_INFO_DISPLAY_CHANGED, { message: 'GOOD LUCK!' });
        await this.fadeIn(this._wheel, this._animator);
        this._sound.play("main_theme_music", true, 0.25);
        this._isInSplash = false;
    }

    private async onAutoPlayStarted(options: { count: number, skipWins?: boolean, skipScreens?: boolean }): Promise<void> {
        if (this._autoPlay.isRunning === false) {
            this._autoPlay.startAutoPlay(options.count, options.skipWins, options.skipScreens);

            if (this._freeSpin.isRunning === false) {
                if (await this._autoPlay.continueAutoPlay() === true) {
                    await this.startSpin(ACTION.spin);
                }
            }
        }
    }

    private onAutoPlayStopped(): void {
        if (this._autoPlay.isRunning === true) {
            this._autoPlay.stopAutoPlay();
        }
    }

    private onBetChanged(newBet: number): void {
        if (!Number.isFinite(newBet)) {
            return;
        }

        this._wheel.updateSliceValues(
            SLICE_TEXTS.filter((text): text is number => typeof text === "number").map((text) => (text * newBet) / 100)
        );
    }

    private onSpeedChanged(speed: SpinSpeed): void {
        this._wheel.spinSpeed = speed;
    }

    private onVolumeChanged(volume: number): void {
        this._sound.setVolume(volume);
    }

    private onSoundFXToggled(enabled: boolean): void {
        this._sound.setSoundFXEnabled(enabled);
    }

    private onMusicToggled(enabled: boolean): void {
        this._sound.setMusicEnabled(enabled);
    }
}