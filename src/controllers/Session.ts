import { BET_OPTIONS, DEFAULT_BALANCE, DEFAULT_BET_INDEX } from "../configs/GameConfig";
import { ResponseData } from "../shared/Interfaces";

export class Session {
    private static _instance: Session;

    private _balance: number;
    private _bet: number;
    private _totalWin: number;
    private _responseData: ResponseData | null;

    private constructor() {
        this._balance = DEFAULT_BALANCE;
        this._bet = BET_OPTIONS[DEFAULT_BET_INDEX];
        this._totalWin = 0;
        this._responseData = null;
    }

    public static getInstance(): Session {
        if (!Session._instance) {
            Session._instance = new Session();
        }
        return Session._instance;
    }

    public get balance(): number {
        return this._balance;
    }

    public get bet(): number {
        return this._bet;
    }

    public set bet(value: number) {
        if (BET_OPTIONS.includes(value)) {
            this._bet = value;
        }
    }

    public get totalWin(): number {
        return this._totalWin;
    }

    public get betOptions(): readonly number[] {
        return BET_OPTIONS;
    }

    public get responseData(): ResponseData | null {
        return this._responseData;
    }

    public updateFromResponse(response: ResponseData): void {
        this._responseData = response;
        this._balance = response.balance.after;
        this._totalWin = Math.round((this._totalWin + response.winAmount) * 100) / 100;
    }
}
