import { EVENTS } from "../../shared/Constants";
import { Broadcast } from "../../utils/Broadcast";
import { UIComponent } from "./UIComponent";

export class SettingsPanel extends UIComponent {
    private static SFX_KEY = "game_sfx";
    private static MUSIC_KEY = "game_music";

    private _button!: HTMLButtonElement;
    private _popup!: HTMLElement;
    private _toggleSfx!: HTMLInputElement;
    private _toggleMusic!: HTMLInputElement;

    constructor(broadcast: Broadcast) {
        super(broadcast);
        this.init();
    }

    protected render(): void {
        const sfxEnabled = this.loadToggle(SettingsPanel.SFX_KEY, true);
        const musicEnabled = this.loadToggle(SettingsPanel.MUSIC_KEY, true);

        this._root.className = "ui-bar__inner";
        this._root.innerHTML = `
            <div class="ui-settings-wrapper">
                <button class="ui-btn ui-btn--icon ui-btn--icon-sm" id="settings-button" data-tooltip="Settings">
                    <img src="assets/ui/settings.svg" alt="Settings" class="ui-btn__icon" />
                </button>
                <div class="ui-popup hidden" id="settings-popup">
                    <span class="ui-popup__title">SETTINGS</span>
                    <div class="ui-toggle-row">
                        <span class="ui-toggle-label">Sound FX</span>
                        <label class="ui-toggle">
                            <input type="checkbox" id="toggle-sfx" ${sfxEnabled ? "checked" : ""}>
                            <span class="ui-toggle__track"></span>
                        </label>
                    </div>
                    <div class="ui-toggle-row">
                        <span class="ui-toggle-label">Music</span>
                        <label class="ui-toggle">
                            <input type="checkbox" id="toggle-music" ${musicEnabled ? "checked" : ""}>
                            <span class="ui-toggle__track"></span>
                        </label>
                    </div>
                </div>
            </div>
        `;

        this._button = this._root.querySelector("#settings-button") as HTMLButtonElement;
        this._popup = this._root.querySelector("#settings-popup")!;
        this._toggleSfx = this._root.querySelector("#toggle-sfx") as HTMLInputElement;
        this._toggleMusic = this._root.querySelector("#toggle-music") as HTMLInputElement;
    }

    protected bindEvents(): void {
        this._button.addEventListener("click", () => {
            const isHidden = this._popup.classList.toggle("hidden");
            this._button.classList.toggle("ui-btn--popup-open", !isHidden);
        });

        this._toggleSfx.addEventListener("change", () => {
            this.saveToggle(SettingsPanel.SFX_KEY, this._toggleSfx.checked);
            this._broadcast.emit(EVENTS.UI_SFX_TOGGLED, { enabled: this._toggleSfx.checked });
        });

        this._toggleMusic.addEventListener("change", () => {
            this.saveToggle(SettingsPanel.MUSIC_KEY, this._toggleMusic.checked);
            this._broadcast.emit(EVENTS.UI_MUSIC_TOGGLED, { enabled: this._toggleMusic.checked });
        });

        this._broadcast.emit(EVENTS.UI_SFX_TOGGLED, { enabled: this._toggleSfx.checked });
        this._broadcast.emit(EVENTS.UI_MUSIC_TOGGLED, { enabled: this._toggleMusic.checked });
    }

    private loadToggle(key: string, defaultValue: boolean): boolean {
        const stored = localStorage.getItem(key);
        return stored !== null ? stored === "true" : defaultValue;
    }

    private saveToggle(key: string, value: boolean): void {
        localStorage.setItem(key, String(value));
    }

    public close(): void {
        this._popup.classList.add("hidden");
        this._button.classList.remove("ui-btn--popup-open");
    }
}
