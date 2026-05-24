import { EVENTS } from "../shared/Constants";
import { Broadcast } from "../utils/Broadcast";
import { Helpers } from "../utils/Helpers";

export class AutoPlay {
    private static _instance: AutoPlay;
    private _broadcast: Broadcast;

    private _autoPlayCount: number = 0;
    private _autoPlayed: number = 0;
    private _isRunning: boolean = false;
    private _skipWins: boolean = false;
    private _skipScreens: boolean = false;
    private _totalWin: number = 0;
    private _autoPlayDuration: number = 1000;

    private constructor() {
        this._broadcast = Broadcast.getInstance();

        this.eventListeners();
    }

    public static getInstance(): AutoPlay {
        if (!AutoPlay._instance) {
            AutoPlay._instance = new AutoPlay();
        }
        return AutoPlay._instance;
    }

    private eventListeners(): void { }

    /**
     * @description Start auto play with a specified count.
     * @param count The number of spins to auto play.
     * @returns A promise that resolves when auto play starts.
     */
    public startAutoPlay(count: number, skipWins?: boolean, skipScreens?: boolean): void {
        if (this._isRunning) {
            return;
        }

        this._autoPlayCount = count;
        this._autoPlayed = 0;
        this._totalWin = 0;
        this._isRunning = true;
        this._skipWins = skipWins ?? false;
        this._skipScreens = skipScreens ?? false;

        this._broadcast.emit(EVENTS.UI_INFO_DISPLAY_CHANGED, {
            message: `${count} Auto Play spins left`
        });
        this._broadcast.emit(EVENTS.AUTO_PLAY_STARTED, { count });
    }

    /**
     * @description Continue auto play if conditions are met.
     * @returns True if auto play continues, false otherwise.
     */
    public async continueAutoPlay(): Promise<boolean> {
        if (this._isRunning === false || this._autoPlayCount <= 0) {
            this.stopAutoPlay();
            return false;
        }

        // Set up the auto play timeout
        await Helpers.delay(this._autoPlayDuration);

        // Re-check after delay — stopAutoPlay() may have been called during the wait
        if (!this._isRunning || this._autoPlayCount <= 0) {
            this.stopAutoPlay();
            return false;
        } else {
            this._autoPlayCount -= 1;
            this._autoPlayed += 1;

            console.log("Continuing auto play, remaining count:", this._autoPlayCount);
            this._broadcast.emit(EVENTS.UI_INFO_DISPLAY_CHANGED, {
                message: `${this._autoPlayCount} Auto Play spins left`
            });

            return true;
        }
    }


    /**
     * @description Add win amount to total auto play winnings.
     * @param amount The win amount to add.
     */
    public addWin(amount: number): void {
        if (this._isRunning === false) {
            return;
        }

        this._totalWin += amount;
    }

    /**
     * @description Stop auto play.
     */
    public stopAutoPlay(): void {
        if (this._isRunning === false) {
            return;
        }

        this._autoPlayCount = 0;
        this._autoPlayed = 0;
        this._isRunning = false;
        this._skipWins = false;
        this._skipScreens = false;

        this._broadcast.emit(EVENTS.AUTO_PLAY_STOPPED);
        this._broadcast.emit(EVENTS.UI_INFO_DISPLAY_CHANGED, {
            message: `Auto Play Total Win: $${Helpers.convertToDecimal(this._totalWin) as string}`
        });

        this._totalWin = 0;

        console.log("Auto play stopped");
    }

    public get isRunning(): boolean {
        return this._isRunning;
    }

    public get autoPlayCount(): number {
        return this._autoPlayCount;
    }

    public get skipWins(): boolean {
        return this._skipWins;
    }

    public get skipScreens(): boolean {
        return this._skipScreens;
    }

    public get autoPlayedCount(): number {
        return this._autoPlayed;
    }

    public get totalWin(): number {
        return this._totalWin;
    }
}