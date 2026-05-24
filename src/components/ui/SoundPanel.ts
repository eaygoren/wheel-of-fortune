import { EVENTS } from "../../shared/Constants";
import { Broadcast } from "../../utils/Broadcast";
import { UIComponent } from "./UIComponent";

export class SoundPanel extends UIComponent {
    private static STORAGE_KEY = "game_volume";

    private _button!: HTMLButtonElement;
    private _panel!: HTMLElement;
    private _slider!: HTMLInputElement;
    private _volumeValue!: HTMLElement;
    private _icon!: HTMLImageElement;

    constructor(broadcast: Broadcast) {
        super(broadcast);
        this.init();
    }

    protected render(): void {
        const savedVolume = this.loadVolume();

        this._root.className = "ui-bar__inner";
        this._root.innerHTML = `
            <div class="ui-sound-wrapper">
                <button class="ui-btn ui-btn--icon ui-btn--icon-sm" id="sound-button" data-tooltip="Sound">
                    <img src="assets/ui/${savedVolume === 0 ? "sound_off" : "sound_on"}.svg" alt="Sound" class="ui-btn__icon" />
                </button>
                <div class="ui-sound-panel hidden" id="sound-panel">
                    <div class="ui-sound-panel__display">
                        <span class="ui-panel__label">VOLUME</span>
                        <span class="ui-sound-panel__vol" id="volume-value">${savedVolume}</span>
                    </div>
                    <input type="range" class="ui-popup__slider" id="volume-slider"
                           min="0" max="100" step="1" value="${savedVolume}">
                </div>
            </div>
        `;

        this._button = this._root.querySelector("#sound-button") as HTMLButtonElement;
        this._panel = this._root.querySelector("#sound-panel")!;
        this._slider = this._root.querySelector("#volume-slider") as HTMLInputElement;
        this._volumeValue = this._root.querySelector("#volume-value")!;
        this._icon = this._button.querySelector(".ui-btn__icon") as HTMLImageElement;
    }

    protected bindEvents(): void {
        this._button.addEventListener("click", () => {
            const isHidden = this._panel.classList.toggle("hidden");
            this._button.classList.toggle("ui-btn--popup-open", !isHidden);
        });

        this._slider.addEventListener("input", () => {
            const vol = parseInt(this._slider.value, 10);
            this._volumeValue.textContent = `${vol}`;
            this._icon.src = vol === 0 ? "assets/ui/sound_off.svg" : "assets/ui/sound_on.svg";
            this.saveVolume(vol);
            this._broadcast.emit(EVENTS.UI_VOLUME_CHANGED, { volume: vol });
        });

        this._broadcast.emit(EVENTS.UI_VOLUME_CHANGED, { volume: this.loadVolume() });
    }

    private loadVolume(): number {
        const stored = localStorage.getItem(SoundPanel.STORAGE_KEY);
        return stored !== null ? parseInt(stored, 10) : 100;
    }

    private saveVolume(vol: number): void {
        localStorage.setItem(SoundPanel.STORAGE_KEY, String(vol));
    }

    public close(): void {
        this._panel.classList.add("hidden");
        this._button.classList.remove("ui-btn--popup-open");
    }
}
