import { Howl, Howler } from "howler";

type ActiveMusic = {
    alias: string;
    volume: number;
    loop: boolean;
};

type PendingPlay = {
    alias: string;
    loop: boolean;
    volume: number;
};

export class Sound {
    private static _instance: Sound;
    private _sounds: Record<string, Howl> = {};
    private _channel: Record<string, 'sfx' | 'music'> = {};
    private _isSoundFXEnabled: boolean = true;
    private _isMusicEnabled: boolean = true;
    private _activeMusic: Map<string, ActiveMusic> = new Map();
    private _suspended: boolean = false;
    private _pendingPlays: PendingPlay[] = [];

    private constructor() {
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) {
                this._suspended = true;
            }
        });

        const gestureHandler = () => {
            if (!this._suspended) return;
            this.unlockAndResume();
        };

        document.addEventListener("touchstart", gestureHandler, { passive: true });
        document.addEventListener("touchend", gestureHandler, { passive: true });
        document.addEventListener("click", gestureHandler, { passive: true });
    }

    public static getInstance(): Sound {
        if (!Sound._instance) {
            Sound._instance = new Sound();
        }
        return Sound._instance;
    }

    /**
     * @description Attempt to unlock and resume the audio context when user interacts with the page after it has been suspended.
     */
    private unlockAndResume(): void {
        const ctx = Howler.ctx;
        if (!ctx) {
            this._suspended = false;
            return;
        }

        if (ctx.state === "running") {
            this._suspended = false;
            this.replayActiveMusic();
            this.flushPendingPlays();
            return;
        }

        ctx.resume().then(() => {
            this._suspended = false;
            this.replayActiveMusic();
            this.flushPendingPlays();
        });
    }

    /**
     * @description Replay all active music tracks after resuming from a suspended state, ensuring they continue from the beginning.
     */
    private replayActiveMusic(): void {
        this._activeMusic.forEach(({ alias, volume, loop }) => {
            const sound = this._sounds[alias];
            if (!sound || sound.state() !== 'loaded') return;
            sound.stop();
            sound.play();
            sound.loop(loop);
            sound.volume(volume);
        });
    }

    /**
     * @description Flush any pending play requests that were queued while the audio context was suspended, ensuring they are played immediately after resuming.
     */
    private flushPendingPlays(): void {
        const pending = [...this._pendingPlays];
        this._pendingPlays = [];
        pending.forEach(({ alias, loop, volume }) => {
            this._sounds[alias]?.play();
            this._sounds[alias]?.loop(loop);
            this._sounds[alias]?.volume(volume);
        });
    }

    /**
     * @description Add sound sources to the manager.
     * @param sources Array of sound sources to add.
     * @example
     * soundManager.add([
     *   { alias: 'background_music', src: ['/assets/music.mp3', '/assets/music.ogg'], channel: 'music' },
     *   { alias: 'click_sound', src: '/assets/click.mp3', channel: 'sfx' }
     * ]);
     */
    public async add(sources: { alias: string; src: string | string[]; channel: 'sfx' | 'music' }[]): Promise<void> {
        const loadPromises = sources.map((source) => {
            return new Promise<void>((resolve, reject) => {
                const srcArray = Array.isArray(source.src) ? source.src : [source.src];
                const formats = srcArray.map(s => {
                    const ext = s.split('.').pop()?.split('?')[0]?.toLowerCase();
                    return ext || 'wav';
                });
                const howl = new Howl({
                    src: srcArray,
                    format: formats,
                    preload: true,
                    onload: () => resolve(),
                    onloaderror: (_id, err) => reject(err)
                });
                this._sounds[source.alias] = howl;
                this._channel[source.alias] = source.channel;
            });
        });
        await Promise.all(loadPromises);
    }

    /**
     * @description Play a sound.
     * @param alias The alias of the sound to play.
     * @param loop Whether to loop the sound.
     * @param volume The volume of the sound. (0.0 to 1.0)
     * @example
     * soundManager.play('background_music', true, 0.5);
     */
    public play(alias: string, loop: boolean = false, volume: number = 1, delay: number = 0): void {
        const channel = this._channel[alias];
        if (!((channel === 'sfx' && this._isSoundFXEnabled) || (channel === 'music' && this._isMusicEnabled))) {
            return;
        }

        if (channel === 'music' && loop) {
            this._activeMusic.set(alias, { alias, volume, loop });
        }

        if (this._suspended) {
            this._pendingPlays.push({ alias, loop, volume });
            return;
        }

        const playFn = () => {
            this._sounds[alias].play();
            this._sounds[alias].loop(loop);
            this._sounds[alias].volume(volume);
        };

        if (delay > 0) {
            setTimeout(playFn, delay * 1000);
        } else {
            playFn();
        }
    }

    /**
     * @description Play a sound looping for a specific duration, then fade out and stop.
     * @param alias The alias of the sound to play.
     * @param duration Duration in seconds to play before fading out.
     * @param fadeDuration Fade out duration in seconds.
     * @param volume The volume of the sound. (0.0 to 1.0)
     * @example
     * soundManager.playFor('coin', 5, 0.5, 1); // plays 'coin' for 5 seconds, then fades out over 0.5 seconds
     */
    public playFor(alias: string, duration: number, fadeDuration: number = 0.5, volume: number = 1): void {
        const sound = this._sounds[alias];
        if (!sound) return;

        this.play(alias, true, volume);

        setTimeout(() => {
            if (this.isPlaying(alias)) {
                sound.fade(volume, 0, fadeDuration * 1000);
                sound.once('fade', () => {
                    this.stop(alias);
                    sound.loop(false);
                    sound.volume(volume);
                });
            }
        }, duration * 1000);
    }

    /**
     * @description Play a sound and then play another sound after it finishes.
     * @param alias The alias of the sound to play first.
     * @param nextAlias The alias of the sound to play after.
     * @param options Options for both sounds.
     * @example
     * soundManager.playThen('intro_music', 'main_theme', {
     *   volume: 1,
     *   nextLoop: true,
     *   nextVolume: 0.5
     * });
     */
    public playThen(
        alias: string,
        nextAlias: string,
        options: { loop?: boolean; volume?: number; nextLoop?: boolean; nextVolume?: number } = {}
    ): void {
        const { loop = false, volume = 1, nextLoop = false, nextVolume = 1 } = options;
        this.play(alias, loop, volume);
        this._sounds[alias]?.once('end', () => {
            this.play(nextAlias, nextLoop, nextVolume);
        });
    }

    /**
     * @description Fade a sound's volume.
     * @param alias The alias of the sound to fade.
     * @param from The initial volume (0.0 to 1.0).
     * @param to The target volume (0.0 to 1.0).
     * @param duration The duration of the fade effect (in seconds).
     */
    public fade(alias: string, from: number, to: number, duration: number) {
        if (this._sounds[alias].playing()) {
            this._sounds[alias].fade(from, to, duration * 1000);
        }
    }

    /**
     * @description Register a one-time event listener for a sound.
     * @param event The event to listen for (e.g., 'play', 'end').
     * @param alias The alias of the sound to listen on.
     * @param callback The callback to invoke when the event occurs.
     */
    public once(event: string, alias: string, callback: () => void) {
        this._sounds[alias].once(event, callback);
    }

    /**
     * @description Seek to a specific position in a sound.
     * @param alias The alias of the sound to seek.
     * @param position The position to seek to (in seconds).
     */
    public seek(alias: string, position: number) {
        this._sounds[alias].seek(position);
    }

    /**
     * @description Get the duration of a sound.
     * @param alias The alias of the sound to get duration.
     * @returns The duration of the sound in seconds.
     */
    public getDuration(alias: string): number {
        return this._sounds[alias].duration();
    }

    /**
     * @description Stop playing a sound.
     * @param alias The alias of the sound to stop.
     */
    public stop(alias: string) {
        this._sounds[alias].stop();
        this._activeMusic.delete(alias);

        this._pendingPlays = this._pendingPlays.filter(p => p.alias !== alias);
    }

    /**
     * @description Pause a sound.
     * @param alias The alias of the sound to pause.
     */
    public pause(alias: string) {
        this._sounds[alias].pause();
    }

    /**
     * @description Resume a paused sound.
     * @param alias The alias of the sound to resume.
     */
    public resume(alias: string) {
        const channel = this._channel[alias];
        if ((channel === 'sfx' && this._isSoundFXEnabled) || (channel === 'music' && this._isMusicEnabled)) {
            if (this._sounds[alias].state() === "loaded") {
                this._sounds[alias].play();
            }
        }
    }

    /**
     * @description Check if a sound is currently playing.
     * @param alias The alias of the sound to check.
     * @returns True if the sound is playing, false otherwise.
     */
    public isPlaying(alias: string): boolean {
        return this._sounds[alias].playing();
    }

    /**
     * @description Enable or disable sound effects.
     * @param enabled True to enable sound effects, false to disable.
     */
    public setSoundFXEnabled(enabled: boolean): void {
        this._isSoundFXEnabled = enabled;
        this.updateAllSounds();
    }

    /**
     * @description Enable or disable music.
     * @param enabled True to enable music, false to disable.
     */
    public setMusicEnabled(enabled: boolean): void {
        this._isMusicEnabled = enabled;
        this.updateAllSounds();
    }

    /**
     * @description Check if sound effects are enabled.
     * @returns True if sound effects are enabled, false otherwise.
     */
    public isSoundFXEnabled(): boolean {
        return this._isSoundFXEnabled;
    }

    /**
     * @description Check if music is enabled.
     * @returns True if music is enabled, false otherwise.
     */
    public isMusicEnabled(): boolean {
        return this._isMusicEnabled;
    }

    /**
     * @description Set the volume level.
     * @param volume The volume level to set (0 to 100).
     * @param alias Optional alias to set volume for a specific sound. If not provided, sets master volume.
     */
    public setVolume(volume: number, alias?: string): void {
        if (alias) {
            this._sounds[alias].volume(volume / 100);
        } else {
            Howler.volume(volume / 100);
        }
    }

    /**
     * @description Get the current volume level.
     * @param alias Optional alias to get volume for a specific sound. If not provided, returns master volume.
     * @returns The current volume level (0 to 100).
     */
    public getVolume(alias?: string): number {
        if (alias) {
            return this._sounds[alias].volume() as number;
        } else {
            return Howler.volume() * 100;
        }
    }

    /**
     * @description Internal method to update the mute state of all sounds based on current settings.
     */
    private updateAllSounds() {
        Object.entries(this._sounds).forEach(([alias, sound]) => {
            const channel = this._channel[alias];
            if ((channel === 'sfx' && !this._isSoundFXEnabled) || (channel === 'music' && !this._isMusicEnabled)) {
                sound.mute(true);
            } else {
                sound.mute(false);
            }
        });
    }
}