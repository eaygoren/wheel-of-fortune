import { Broadcast } from "../../utils/Broadcast";
import { Session } from "../../controllers/Session";
import { UIComponent } from "./UIComponent";
import { Helpers } from "../../utils/Helpers";

export class BalancePanel extends UIComponent {
    private _session: Session;
    private _valueElement!: HTMLElement;

    constructor(broadcast: Broadcast, session: Session) {
        super(broadcast);
        this._session = session;
        this.init();
        this._valueElement.textContent = `$${Helpers.convertToDecimal(this._session.balance) as string}`;
    }

    protected render(): void {
        this._root.className = "ui-bar__panel";
        this._root.innerHTML = `
            <div class="ui-panel" id="panel-balance">
                <div class="ui-panel__label-holder">
                    <span class="ui-panel__label">BALANCE</span>
                </div>
                <div class="ui-panel__value-holder">
                    <span class="ui-panel__value" id="balance-value"></span>
                </div>
            </div>
        `;

        this._valueElement = this._root.querySelector("#balance-value")!;
    }

    protected bindEvents(): void {}

    public updateBalance(newBalance: number): void {
        const fixValue = Math.round(newBalance * 100) / 100;
        this._valueElement.textContent = `$${Helpers.convertToDecimal(fixValue) as string}`;
    }
}
