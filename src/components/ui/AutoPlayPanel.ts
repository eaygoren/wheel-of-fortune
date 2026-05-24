import { EVENTS } from "../../shared/Constants";
import { Broadcast } from "../../utils/Broadcast";
import { UIComponent } from "./UIComponent";

export class AutoPlayPanel extends UIComponent {
    private _button!: HTMLButtonElement;
    private _stopButton!: HTMLButtonElement;
    private _popup!: HTMLElement;
    private _slider!: HTMLInputElement;
    private _countLabel!: HTMLElement;
    private _startButton!: HTMLButtonElement;

    constructor(broadcast: Broadcast) {
        super(broadcast);
        this.init();
    }

    protected render(): void {
        this._root.className = "ui-bar__inner";
        this._root.innerHTML = `
            <div class="ui-autoplay-wrapper">
                <button class="ui-btn ui-btn--icon" id="autoplay-button" data-tooltip="Auto">
                    <img src="assets/ui/auto_play.svg" alt="Auto Play" class="ui-btn__icon" />
                </button>
                <button class="ui-btn ui-btn--icon ui-btn--stop hidden" id="autoplay-stop" data-tooltip="Stop">
                    <img src="assets/ui/auto_play.svg" alt="Stop" class="ui-btn__icon" />
                </button>
                <div class="ui-popup hidden" id="autoplay-popup">
                    <span class="ui-popup__title">AUTO PLAY</span>
                    <input type="range" class="ui-popup__slider" id="autoplay-slider"
                           min="5" max="100" step="5" value="5">
                    <span class="ui-popup__count" id="autoplay-count">5 Spins</span>
                    <button class="ui-btn ui-btn--confirm" id="autoplay-start">START</button>
                </div>
            </div>
        `;

        this._button = this._root.querySelector("#autoplay-button") as HTMLButtonElement;
        this._stopButton = this._root.querySelector("#autoplay-stop") as HTMLButtonElement;
        this._popup = this._root.querySelector("#autoplay-popup")!;
        this._slider = this._root.querySelector("#autoplay-slider") as HTMLInputElement;
        this._countLabel = this._root.querySelector("#autoplay-count")!;
        this._startButton = this._root.querySelector("#autoplay-start") as HTMLButtonElement;
    }

    protected bindEvents(): void {
        this._button.addEventListener("click", () => {
            const isHidden = this._popup.classList.toggle("hidden");
            this._button.classList.toggle("ui-btn--popup-open", !isHidden);
            if (!isHidden) {
                this._slider.value = this._slider.min;
                this._countLabel.textContent = `${this._slider.min} Spins`;
            }
        });

        this._slider.addEventListener("input", () => {
            this._countLabel.textContent = `${this._slider.value} Spins`;
        });

        this._startButton.addEventListener("click", () => {
            const count = parseInt(this._slider.value, 10);
            this.close();
            this._broadcast.emit(EVENTS.AUTO_PLAY_STARTED, { count });
        });

        this._stopButton.addEventListener("click", () => {
            this._broadcast.emit(EVENTS.AUTO_PLAY_STOPPED);
        });
    }

    public close(): void {
        this._popup.classList.add("hidden");
        this._button.classList.remove("ui-btn--popup-open");
    }

    public showStopButton(): void {
        this._button.classList.add("hidden");
        this._stopButton.classList.remove("hidden");
    }

    public showPlayButton(): void {
        this._button.classList.remove("hidden");
        this._stopButton.classList.add("hidden");
    }
}
