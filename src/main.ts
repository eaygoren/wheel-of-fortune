import { Application, Texture } from "pixi.js";
import { REFERENCE_RESOLUTION } from "./configs/GameConfig";
import { Responsiveness } from "./utils/Responsiveness";
import { AssetLoader } from "./utils/AssetLoader";
import { AssetsConfig } from "./configs/AssetConfig";
import { Background } from "./components/Background";
import { Loading } from "./components/Loading";
import { Game } from "./controllers/Game";
//@ts-ignore
import Stats from "stats.js";
import { Splash } from "./components/Splash";

export class Main {
  private _app: Application;
  private _responsiveness!: Responsiveness;
  private _assetLoader: AssetLoader;
  private _assetsConfig: AssetsConfig;
  private _background: Background;
  private _loading!: Loading;

  constructor() {
    this._app = new Application();
    this._assetLoader = AssetLoader.getInstance();
    this._assetsConfig = AssetsConfig.getInstance();
    this._background = Background.getInstance();
  }

  public async init(): Promise<void> {
    await this.initializePixiApp();

    this.initializeStats();

    await Promise.all([
      this.loadAssets(),
      this.startLoading()
    ]);

    this._background.setBackgroundTexture(Texture.from("base_background"));

    const splash = new Splash();
    this._app.stage.addChild(splash);
    const isFeatureEnabled = await splash.waitForClose();

    new Game(this._app, isFeatureEnabled, splash);

    this._responsiveness.onResize();
  }

  private async initializePixiApp(): Promise<void> {
    await this._app.init({
      width: REFERENCE_RESOLUTION.width,
      height: REFERENCE_RESOLUTION.height,
      backgroundColor: 0x1099bb,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
      antialias: true
    });

    document.getElementById("pixi-container")!.appendChild(this._app.canvas);
  }

  private initializeStats(): void {
    const stats = new Stats();
    stats.showPanel(0);
    stats.dom.style.position = 'absolute';
    stats.dom.style.top = '10px';
    stats.dom.style.right = '10px';
    stats.dom.style.left = 'unset';
    this._app.ticker.add(() => {
      stats.begin();
      stats.end();
    });
    document.body.appendChild(stats.dom);
  }

  private initializeResponsiveness(): void {
    this._responsiveness = Responsiveness.getInstance(this._app);
  }

  private async loadAssets(): Promise<void> {
    await this._assetLoader.loadBundles(this._assetsConfig.getAllAssets());
  }

  private async startLoading(): Promise<void> {
    this._loading = new Loading(this._app, this._background);
    await this._loading.create();
    this.initializeResponsiveness();
    this._loading.mount();
    await Promise.all([
      this._loading.progress
    ]);
  }
}

const main = new Main();
main.init();