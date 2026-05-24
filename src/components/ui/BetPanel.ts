import { Broadcast } from "../../utils/Broadcast";
import { Session } from "../../controllers/Session";
import { UIComponent } from "./UIComponent";
import { EVENTS } from "../../shared/Constants";
import { Helpers } from "../../utils/Helpers";

export class BetPanel extends UIComponent {
    private _session: Session;
    private _valueElement!: HTMLElement;
    private _minusButton!: HTMLButtonElement;
    private _plusButton!: HTMLButtonElement;
    private _toast!: HTMLElement;
    private _staticMode: boolean = false;

    constructor(broadcast: Broadcast, session: Session) {
        super(broadcast);
        this._session = session;
        this.init();
        this._valueElement.textContent = `$${Helpers.convertToDecimal(this._session.bet) as string}`;
        this.updateButtons();
    }

    public setStaticMode(staticMode: boolean): void {
        this._staticMode = staticMode;
        this._minusButton.style.display = staticMode ? "none" : "";
        this._plusButton.style.display = staticMode ? "none" : "";
        if (!staticMode) {
            this.updateButtons();
        }
    }

    protected render(): void {
        this._root.className = "ui-bar__panel";
        this._root.innerHTML = `
            <div style="position: relative; display: flex; align-items: center;">
                <div class="ui-panel" id="panel-bet">
                    <div class="ui-panel__label-holder">
                        <span class="ui-panel__label">BET</span>
                    </div>
                    <div class="ui-panel__value-holder">
                        <div class="ui-panel__bet-row">
                            <button class="ui-btn-small" id="bet-minus">−</button>
                            <span class="ui-panel__value" id="bet-value"></span>
                            <button class="ui-btn-small" id="bet-plus">+</button>
                        </div>
                    </div>
                </div>
                <span class="ui-toast" id="bet-toast"></span>
            </div>
        `;

        this._valueElement = this._root.querySelector("#bet-value")!;
        this._minusButton = this._root.querySelector("#bet-minus") as HTMLButtonElement;
        this._plusButton = this._root.querySelector("#bet-plus") as HTMLButtonElement;
        this._toast = this._root.querySelector("#bet-toast")!;
    }

    protected bindEvents(): void {
        this._minusButton.addEventListener("click", () => this.changeBet(-1));
        this._plusButton.addEventListener("click", () => this.changeBet(1));
    }

    private changeBet(direction: number): void {
        if (this._staticMode) return;
        const options = this._session.betOptions;
        const currentIndex = options.indexOf(this._session.bet);
        const nextIndex = currentIndex + direction;

        if (nextIndex < 0 || nextIndex >= options.length) return;

        this._session.bet = options[nextIndex];
        this._valueElement.textContent = `$${Helpers.convertToDecimal(this._session.bet) as string}`;
        this.updateButtons();
        this._broadcast.emit(EVENTS.UI_BET_CHANGED, { bet: this._session.bet });
    }

    private updateButtons(): void {
        const options = this._session.betOptions;
        const currentIndex = options.indexOf(this._session.bet);
        this._minusButton.disabled = currentIndex <= 0;
        this._plusButton.disabled = currentIndex >= options.length - 1;
    }

    public setEnabled(enabled: boolean): void {
        if (this._staticMode) return;
        this._minusButton.disabled = !enabled;
        this._plusButton.disabled = !enabled;
        if (enabled) {
            this.updateButtons();
        }
    }

    public showToast(message: string): void {
        this._toast.textContent = message;
        this._toast.classList.remove("ui-toast--show");
        void this._toast.offsetWidth;
        this._toast.classList.add("ui-toast--show");

        this._toast.addEventListener("animationend", () => {
            this._toast.classList.remove("ui-toast--show");
        }, { once: true });
    }

    public reduceBetToAffordable(): boolean {
        const balance = this._session.balance;
        const options = this._session.betOptions;
        const affordable = options.filter(b => b <= balance);

        if (affordable.length === 0) return false;

        const maxAffordable = affordable[affordable.length - 1];
        this._session.bet = maxAffordable;
        this._valueElement.textContent = `$${Helpers.convertToDecimal(maxAffordable) as string}`;
        this.updateButtons();
        this._broadcast.emit(EVENTS.UI_BET_CHANGED, { bet: maxAffordable });
        return true;
    }
}
