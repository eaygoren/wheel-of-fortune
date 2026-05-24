import { EVENTS } from "../shared/Constants";
import { Broadcast } from "../utils/Broadcast";
import { Helpers } from "../utils/Helpers";

export class FreeSpin {
    private static _instance: FreeSpin;
    private _broadcast: Broadcast;

    private _totalFreeSpins: number = 0;
    private _remainingSpins: number = 0;
    private _spinsPlayed: number = 0;
    private _totalWin: number = 0;
    private _isRunning: boolean = false;
    private _freeSpinDuration: number = 1000;

    private constructor() {
        this._broadcast = Broadcast.getInstance();

        this.eventListeners();
    }

    public static getInstance(): FreeSpin {
        if (!FreeSpin._instance) {
            FreeSpin._instance = new FreeSpin();
        }
        return FreeSpin._instance;
    }

    private eventListeners(): void { }

    /**
     * @description Start free spins with a specified count.
     * @param count The number of free spins to play.
     */
    public startFreeSpins(count: number): void {
        if (this._isRunning) {
            return;
        }

        this._totalFreeSpins = count;
        this._remainingSpins = count;
        this._spinsPlayed = 0;
        this._totalWin = 0;
        this._isRunning = true;

        this._broadcast.emit(EVENTS.UI_INFO_DISPLAY_CHANGED, {
            message: `${this._remainingSpins} Free Spins left`
        });
        this._broadcast.emit(EVENTS.FREE_SPIN_STARTED, { count });
    }

    /**
     * @description Continue free spins if conditions are met.
     * @returns True if free spins continue, false otherwise.
     */
    public async continueFreeSpins(): Promise<boolean> {
        if (this._isRunning === false || this._remainingSpins <= 0) {
            this.stopFreeSpins();
            return false;
        }

        await Helpers.delay(this._freeSpinDuration);

        this._remainingSpins -= 1;
        this._spinsPlayed += 1;

        console.log("Continuing free spins, remaining:", this._remainingSpins);
        this._broadcast.emit(EVENTS.UI_INFO_DISPLAY_CHANGED, {
            message: `${this._remainingSpins} Free Spins left`
        });

        return this._isRunning;
    }

    /**
     * @description Add extra free spins (retrigger).
     * @param count The number of extra free spins to add.
     */
    public addExtraSpins(count: number): void {
        if (this._isRunning === false) {
            return;
        }

        this._totalFreeSpins += count;
        this._remainingSpins += count;

        this._broadcast.emit(EVENTS.UI_INFO_DISPLAY_CHANGED, {
            message: `${this._remainingSpins} Free Spins left`
        });
    }

    /**
     * @description Add win amount to total free spin winnings.
     * @param amount The win amount to add.
     */
    public addWin(amount: number): void {
        if (this._isRunning === false) {
            return;
        }

        this._totalWin += amount;
    }

    /**
     * @description Stop free spins.
     */
    public stopFreeSpins(): void {
        if (this._isRunning === false) {
            return;
        }

        this._broadcast.emit(EVENTS.FREE_SPIN_COMPLETED, {
            totalWin: this._totalWin,
            spinsPlayed: this._spinsPlayed
        });

        console.log("Free spins completed, total win:", this._totalWin, "in", this._spinsPlayed, "Free Spins");
        this._broadcast.emit(EVENTS.UI_INFO_DISPLAY_CHANGED, {
            message: `Free Spin Total Win: $${Helpers.convertToDecimal(this._totalWin) as string}`
        });

        this._totalFreeSpins = 0;
        this._remainingSpins = 0;
        this._spinsPlayed = 0;
        this._totalWin = 0;
        this._isRunning = false;
    }

    public get isRunning(): boolean {
        return this._isRunning;
    }

    public get totalFreeSpins(): number {
        return this._totalFreeSpins;
    }

    public get remainingSpins(): number {
        return this._remainingSpins;
    }

    public get spinsPlayed(): number {
        return this._spinsPlayed;
    }

    public get totalWin(): number {
        return this._totalWin;
    }
}