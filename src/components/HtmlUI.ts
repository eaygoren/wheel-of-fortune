import { Broadcast } from "../utils/Broadcast";
import { Session } from "../controllers/Session";
import { SettingsPanel } from "./ui/SettingsPanel";
import { BalancePanel } from "./ui/BalancePanel";
import { AutoPlayPanel } from "./ui/AutoPlayPanel";
import { SpinButton } from "./ui/SpinButton";
import { SpeedButton } from "./ui/SpeedButton";
import { BetPanel } from "./ui/BetPanel";
import { SoundPanel } from "./ui/SoundPanel";
import { GameTitle } from "./ui/GameTitle";
import { HomeButton } from "./ui/HomeButton";
import { ResponseData } from "../shared/Interfaces";
import { EVENTS } from "../shared/Constants";

export class HtmlUI {
    private static _instance: HtmlUI;
    private _broadcast: Broadcast;
    private _session: Session;

    // Components
    private _root!: HTMLElement;
    private _settings!: SettingsPanel;
    private _balance!: BalancePanel;
    private _autoPlay!: AutoPlayPanel;
    private _spin!: SpinButton;
    private _speed!: SpeedButton;
    private _bet!: BetPanel;
    private _sound!: SoundPanel;
    private _gameTitle!: GameTitle;
    private _home!: HomeButton;

    // Flags for UI state
    private _isAutoMode: boolean = false;
    private _isFreeSpin: boolean = false;
    private _isSpinning: boolean = false;

    private constructor(isFeatureEnabled: boolean) {
        this._broadcast = Broadcast.getInstance();
        this._session = Session.getInstance();

        this.createDOM();
        this.eventListeners();
        this.setFeatureEnabled(isFeatureEnabled);
    }

    public static getInstance(isFeatureEnabled: boolean = true): HtmlUI {
        if (!HtmlUI._instance) {
            HtmlUI._instance = new HtmlUI(isFeatureEnabled);
        }
        return HtmlUI._instance;
    }

    public setFeatureEnabled(enabled: boolean): void {
        this._autoPlay.getElement().style.display = enabled ? "" : "none";
        this._speed.getElement().style.display = enabled ? "" : "none";
        this._bet.setStaticMode(!enabled);
        if (!enabled) {
            this._autoPlay.close();
        }
    }

    private createDOM(): void {
        this._root = document.createElement("div");
        this._root.id = "game-ui";

        const bar = document.createElement("div");
        bar.className = "ui-bar";

        const sidebar = document.createElement("div");
        sidebar.className = "ui-sidebar";

        this._settings = new SettingsPanel(this._broadcast);
        this._balance = new BalancePanel(this._broadcast, this._session);
        this._spin = new SpinButton(this._broadcast);
        this._bet = new BetPanel(this._broadcast, this._session);
        this._sound = new SoundPanel(this._broadcast);
        this._gameTitle = new GameTitle(this._broadcast);
        this._autoPlay = new AutoPlayPanel(this._broadcast);
        this._speed = new SpeedButton(this._broadcast);
        this._home = new HomeButton(this._broadcast);

        // Sidebar: autoplay, spin, speed (mobile landscape → right column)
        sidebar.append(
            this._autoPlay.getElement(),
            this._spin.getElement(),
            this._speed.getElement()
        );

        // Bar: settings, balance, info display, [sidebar embedded on desktop], bet, sound, gameTitle
        const infoDisplay = document.createElement("div");
        infoDisplay.className = "ui-info-display";
        infoDisplay.id = "info-display";

        bar.append(
            this._settings.getElement(),
            this._balance.getElement(),
            infoDisplay,
            sidebar,
            this._bet.getElement(),
            this._sound.getElement(),
            this._gameTitle.getElement()
        );

        this._root.appendChild(bar);
        this._root.appendChild(this._home.getElement());
        document.getElementById("app")!.appendChild(this._root);

        // Prevent focus on buttons (blocks Space/Enter re-trigger)
        this._root.addEventListener("mousedown", (e: Event) => {
            if (e.target instanceof HTMLButtonElement) {
                e.preventDefault();
            }
        });
    }

    private eventListeners(): void {
        // Show/Hide UI events
        this._broadcast.on(EVENTS.UI_SHOW, () => {
            this._root.classList.remove("ui-hidden");
        });

        this._broadcast.on(EVENTS.UI_HIDE, () => {
            this._root.classList.add("ui-hidden");
        });

        // Info display event
        const infoDisplay = document.getElementById("info-display")!;
        this._broadcast.on(EVENTS.UI_INFO_DISPLAY_CHANGED, (options: { message: string, duration?: number }) => {
            infoDisplay.textContent = options.message;
            infoDisplay.classList.remove("ui-info-display--show");
            void infoDisplay.offsetWidth;
            infoDisplay.classList.add("ui-info-display--show");

            if (options.duration) {
                setTimeout(() => {
                    infoDisplay.classList.remove("ui-info-display--show");
                }, options.duration);
            }
        });

        this._broadcast.on(EVENTS.SPIN_STARTED, () => {
            this._isSpinning = true;
            this.setSpinEnabled(false);
            this._home.setEnabled(false);
            this._autoPlay.close();
            this._settings.close();
            this._sound.close();
        });

        this._broadcast.on(EVENTS.SPIN_COMPLETED, (responseData: ResponseData) => {
            this._isSpinning = false;
            this._balance.updateBalance(responseData.balance.after);

            if (this._isAutoMode || this._isFreeSpin) {
                this._speed.setEnabled(true);
            } else {
                this.setSpinEnabled(true);
                this._home.setEnabled(true);
            }
        });

        this._broadcast.on(EVENTS.SPIN_CANCELLED, () => {
            this._isSpinning = false;

            if (this._isAutoMode || this._isFreeSpin) {
                this._speed.setEnabled(true);
            } else {
                this.setSpinEnabled(true);
                this._home.setEnabled(true);
            }
        });

        this._broadcast.on(EVENTS.AUTO_PLAY_STARTED, () => {
            this._isAutoMode = true;
            this._autoPlay.showStopButton();
            this._autoPlay.close();
            this.setSpinEnabled(false);
            this._home.setEnabled(false);
        });

        this._broadcast.on(EVENTS.AUTO_PLAY_STOPPED, () => {
            this._isAutoMode = false;
            this._autoPlay.showPlayButton();
            if (!this._isSpinning && !this._isFreeSpin) {
                this.setSpinEnabled(true);
                this._home.setEnabled(true);
            }
        });

        this._broadcast.on(EVENTS.FREE_SPIN_STARTED, () => {
            this._isFreeSpin = true;
            this.setSpinEnabled(false);
            this._home.setEnabled(false);
        });

        this._broadcast.on(EVENTS.FREE_SPIN_COMPLETED, () => {
            this._isFreeSpin = false;
            if (!this._isAutoMode) {
                this.setSpinEnabled(true);
                this._home.setEnabled(true);
            }
        });

        // Close popups when clicking outside
        document.addEventListener("click", (e) => {
            const target = e.target as HTMLElement;
            if (!target.closest(".ui-autoplay-wrapper")) {
                this._autoPlay.close();
            }
            if (!target.closest(".ui-settings-wrapper")) {
                this._settings.close();
            }
            if (!target.closest(".ui-sound-wrapper")) {
                this._sound.close();
            }
        });
    }

    private setSpinEnabled(enabled: boolean): void {
        this._spin.setEnabled(enabled);
        this._speed.setEnabled(enabled);
        this._bet.setEnabled(enabled);
    }

    public updateBalance(newBalance: number): void {
        this._balance.updateBalance(newBalance);
    }

    public showBetToast(message: string): void {
        this._bet.showToast(message);
    }

    public reduceBetToAffordable(): boolean {
        return this._bet.reduceBetToAffordable();
    }
}