import { Broadcast } from "../../utils/Broadcast";
import { SpinSpeed } from "../../shared/Types";
import { UIComponent } from "./UIComponent";
import { EVENTS } from "../../shared/Constants";

export class SpeedButton extends UIComponent {
    private static STORAGE_KEY = "game_speed";

    private _button!: HTMLButtonElement;
    private _toast!: HTMLElement;
    private _spinSpeed: SpinSpeed;

    constructor(broadcast: Broadcast) {
        super(broadcast);
        this._spinSpeed = this.loadSpeed();
        this.init();
    }

    protected render(): void {
        const isTurbo = this._spinSpeed === "turbo";

        this._root.className = "ui-bar__inner";
        this._root.innerHTML = `
            <div style="position: relative; display: flex; align-items: center; justify-content: center;">
                <button class="ui-btn ui-btn--icon${isTurbo ? " ui-btn--active" : ""}" id="speed-button" data-tooltip="Speed">
                    <img src="assets/ui/speed.svg" alt="Speed" class="ui-btn__icon" style="${isTurbo ? "" : "transform: scaleX(-1)"}" />
                </button>
                <span class="ui-toast" id="speed-toast"></span>
            </div>
        `;

        this._button = this._root.querySelector("#speed-button") as HTMLButtonElement;
        this._toast = this._root.querySelector("#speed-toast")!;
    }

    protected bindEvents(): void {
        this._button.addEventListener("click", () => {
            this._spinSpeed = this._spinSpeed === "normal" ? "turbo" : "normal";
            const icon = this._button.querySelector(".ui-btn__icon") as HTMLElement;
            icon.style.transform = this._spinSpeed === "turbo" ? "" : "scaleX(-1)";
            this._button.classList.toggle("ui-btn--active", this._spinSpeed === "turbo");

            this._toast.textContent = this._spinSpeed === "turbo" ? "TURBO" : "NORMAL";
            this._toast.classList.remove("ui-toast--show");
            void this._toast.offsetWidth;
            this._toast.classList.add("ui-toast--show");

            this._toast.addEventListener("animationend", () => {
                this._toast.classList.remove("ui-toast--show");
            }, { once: true });

            this.saveSpeed(this._spinSpeed);
            this._broadcast.emit(EVENTS.UI_SPEED_CHANGED, { speed: this._spinSpeed });
        });

        this._broadcast.emit(EVENTS.UI_SPEED_CHANGED, { speed: this._spinSpeed });
    }

    private loadSpeed(): SpinSpeed {
        const stored = localStorage.getItem(SpeedButton.STORAGE_KEY);
        return stored === "turbo" ? "turbo" : "normal";
    }

    private saveSpeed(speed: SpinSpeed): void {
        localStorage.setItem(SpeedButton.STORAGE_KEY, speed);
    }

    public setEnabled(enabled: boolean): void {
        this._button.disabled = !enabled;
        this._button.classList.toggle("ui-btn--disabled", !enabled);
    }
}
