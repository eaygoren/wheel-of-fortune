import { EVENTS } from "../../shared/Constants";
import { Broadcast } from "../../utils/Broadcast";
import { UIComponent } from "./UIComponent";

export class HomeButton extends UIComponent {
    private _button!: HTMLButtonElement;

    constructor(broadcast: Broadcast) {
        super(broadcast);
        this.init();
    }

    protected render(): void {
        this._root.className = "ui-home";
        this._root.innerHTML = `
            <button class="ui-btn ui-btn--icon" id="home-button" data-tooltip="Home">
                <img src="assets/ui/home.svg" alt="Home" class="ui-btn__icon" />
            </button>
        `;
        this._button = this._root.querySelector("#home-button") as HTMLButtonElement;
    }

    protected bindEvents(): void {
        this._button.addEventListener("click", () => {
            if (this._button.disabled) return;
            this._broadcast.emit(EVENTS.UI_HOME_CLICKED);
        });
    }

    public setEnabled(enabled: boolean): void {
        this._button.disabled = !enabled;
        this._button.classList.toggle("ui-btn--disabled", !enabled);
    }
}
