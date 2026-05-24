import { UIComponent } from "./UIComponent";
import { Broadcast } from "../../utils/Broadcast";

export class GameTitle extends UIComponent {
    constructor(broadcast: Broadcast) {
        super(broadcast);
        this.init();
    }

    protected render(): void {
        this._root.className = "ui-game-title";
        this._root.innerHTML = `
            <span>Wheel of Fortune</span>
            <span class="ui-copyright">© 2026 Black Hope</span>
        `;
    }

    protected bindEvents(): void {}
}
