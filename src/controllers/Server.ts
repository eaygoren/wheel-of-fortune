import { BET_OPTIONS, DEFAULT_BALANCE } from "../configs/GameConfig";
import { FREE_SPIN_AWARD, SLICE_COUNT, SLICE_WEIGHTS } from "../configs/ServerConfig";
import { ACTION, SLICE_TEXTS } from "../shared/Constants";
import { ResponseData } from "../shared/Interfaces";
import { Action } from "../shared/Types";

export class Server {
    private static _instance: Server;

    private static readonly FREE_SPIN_SLICE_INDEX = SLICE_COUNT - 1;
    private static readonly FREE_SPIN_AWARD = FREE_SPIN_AWARD;

    private _balance: number = DEFAULT_BALANCE;
    private _freeSpinRemaining: number = 0;
    private _freeSpinTotal: number = 0;
    private _freeSpinTotalWin: number = 0;
    private _freeSpinBet: number = 0;

    public forceFreeSpin: boolean = false;
    // Test-only: when set, the next base-game spin lands on this slice index then clears.
    public forceSliceIndex: number | null = null;

    private constructor() { }

    public static getInstance(): Server {
        if (!Server._instance) {
            Server._instance = new Server();
        }
        return Server._instance;
    }

    public async spin(bet: number, action: Action = ACTION.spin, deductBet: boolean = true): Promise<ResponseData> {
        const isFreeSpin = action === ACTION.freeSpin;

        if (!isFreeSpin) {
            if (BET_OPTIONS.includes(bet) === false) {
                throw new Error(`Invalid bet value: ${bet}`);
            }
            if (deductBet && this._balance < bet) {
                throw new Error("Insufficient balance");
            }
            this._freeSpinBet = bet;
        }

        const effectiveBet = isFreeSpin ? this._freeSpinBet : bet;
        const balanceBefore = this._balance;

        if (!isFreeSpin && deductBet) {
            this._balance = Math.round((this._balance - effectiveBet) * 100) / 100;
        }

        // Pick where the wheel will stop using the configured slice weights.
        let targetSliceIndex = this.pickTargetSliceIndex();

        // Force a specific slice from the base game for testing.
        if (this.forceSliceIndex !== null && !isFreeSpin) {
            if (this.forceSliceIndex >= 0 && this.forceSliceIndex < SLICE_COUNT) {
                targetSliceIndex = this.forceSliceIndex;
            }
            this.forceSliceIndex = null;
        }

        // Force a free spin trigger from the base game for testing.
        if (this.forceFreeSpin && !isFreeSpin) {
            targetSliceIndex = Server.FREE_SPIN_SLICE_INDEX;
            this.forceFreeSpin = false;
        }

        const isFreeSpinTrigger = targetSliceIndex === Server.FREE_SPIN_SLICE_INDEX;

        const winAmount = isFreeSpinTrigger
            ? 0
            : this.getSliceWinAmount(targetSliceIndex, effectiveBet);

        this._balance = Math.round((this._balance + winAmount) * 100) / 100;

        // Free spin bookkeeping.
        let extraRounds = 0;

        if (isFreeSpinTrigger) {
            if (isFreeSpin) {
                // Retrigger during free spins.
                extraRounds = Server.FREE_SPIN_AWARD;
                this._freeSpinRemaining += extraRounds;
                this._freeSpinTotal += extraRounds;
            } else {
                // New free spin trigger from the base game.
                this._freeSpinTotal = Server.FREE_SPIN_AWARD;
                this._freeSpinRemaining = Server.FREE_SPIN_AWARD;
                this._freeSpinTotalWin = 0;
            }
        }

        if (isFreeSpin) {
            this._freeSpinTotalWin = Math.round((this._freeSpinTotalWin + winAmount) * 100) / 100;
            this._freeSpinRemaining -= 1;
        }

        const nextAction: Action = this._freeSpinRemaining > 0 ? ACTION.freeSpin : ACTION.spin;

        const freeSpinsData = (isFreeSpin || isFreeSpinTrigger) ? {
            extraRounds,
            remainingRounds: this._freeSpinRemaining,
            totalRounds: this._freeSpinTotal,
            totalWin: this._freeSpinTotalWin
        } : undefined;

        // Reset free spin state when the round is finished.
        if (isFreeSpin && this._freeSpinRemaining <= 0) {
            this._freeSpinTotalWin = 0;
            this._freeSpinTotal = 0;
        }

        const response: ResponseData = {
            balance: {
                before: balanceBefore,
                after: this._balance
            },
            ...(freeSpinsData ? { freeSpins: freeSpinsData } : {}),
            clientAction: action,
            nextAction,
            targetSliceIndex,
            winAmount
        };

        await new Promise(res => setTimeout(res, 200));
        return response;
    }

    private pickTargetSliceIndex(): number {
        const weights = SLICE_WEIGHTS;
        const totalWeight = weights.reduce((sum, w) => sum + w, 0);
        if (totalWeight <= 0) return 0;

        let roll = Math.random() * totalWeight;
        for (let i = 0; i < weights.length; i++) {
            roll -= weights[i];
            if (roll < 0) return i;
        }
        return weights.length - 1;
    }

    private getSliceWinAmount(sliceIndex: number, bet: number): number {
        const value = SLICE_TEXTS[sliceIndex];
        if (typeof value !== "number") return 0;
        // Slice text is treated as a multiplier expressed per 100 units of bet.
        return Math.round(((value * bet) / 100) * 100) / 100;
    }

    public get betOptions(): readonly number[] {
        return BET_OPTIONS;
    }

    public get balance(): number {
        return this._balance;
    }
}