import { Broadcast } from "../../utils/Broadcast";

export abstract class UIComponent {
    protected _root: HTMLElement;
    protected _broadcast: Broadcast;

    constructor(broadcast: Broadcast) {
        this._broadcast = broadcast;
        this._root = document.createElement("div");
    }

    protected init(): void {
        this.render();
        this.bindEvents();
    }

    protected abstract render(): void;
    protected abstract bindEvents(): void;

    public getElement(): HTMLElement {
        return this._root;
    }
}
