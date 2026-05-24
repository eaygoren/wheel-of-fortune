import { EVENTS } from "../../shared/Constants";
import { Broadcast } from "../../utils/Broadcast";
import { UIComponent } from "./UIComponent";

export class SpinButton extends UIComponent {
    private _button!: HTMLButtonElement;

    constructor(broadcast: Broadcast) {
        super(broadcast);
        this.init();
    }

    protected render(): void {
        this._root.className = "ui-spin-wrapper";
        this._root.innerHTML = `
            <button class="ui-spin" id="spin-button" data-tooltip="Spin">
                <img src="assets/ui/spin.svg" alt="Spin" class="ui-spin__icon" />
            </button>
        `;

        this._button = this._root.querySelector("#spin-button") as HTMLButtonElement;
    }

    protected bindEvents(): void {
        this._button.addEventListener("click", () => {
            if (this._button.disabled) return;
            this._button.disabled = true;
            this._button.classList.add("ui-spin--disabled");
            this._broadcast.emit(EVENTS.SPIN_BUTTON_CLICKED);
        });
    }

    public setEnabled(enabled: boolean): void {
        this._button.disabled = !enabled;
        this._button.classList.toggle("ui-spin--disabled", !enabled);
    }
}
