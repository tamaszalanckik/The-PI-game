import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from "@angular/core";

import { ActivatedRoute, Route, RouterOutlet } from "@angular/router";
import { Router } from "@angular/router";
import { LoadComponent } from "../load/load.component";
import { Render } from "./class/game.class.render";
import { Player } from "./class/game.class.player";

@Component({
    selector: "app-game",
    imports: [LoadComponent, RouterOutlet],
    templateUrl: "game.component.html",
    styleUrl:  "../../styles.scss"
})
export class GameComponent implements AfterViewInit, OnDestroy{
    @ViewChild("canvas", { static: true })
    private canvas!: ElementRef<HTMLCanvasElement>;

    private render!: Render;
    private player!: Player;

    public loadVisible = true;
    public menuVisible = false;
    private readonly lockEvent = this.lock.bind(this);
    private readonly unlockEvent = this.unlock.bind(this);

    constructor(private router: Router){}

    lock(){
        this.router.navigate(["game"]);
        this.menuVisible = false;
    }

    unlock(){
        this.menuVisible = true;
        this.router.navigate(["game/menu"]);
    }

    async ngAfterViewInit(): Promise<void>{
        this.render = new Render(this.canvas.nativeElement);
        
        this.player = await this.render.start();
        this.loadVisible = false;

        this.render.setAnimate();

        this.player.Control.addEventListener("lock", this.lockEvent);
        this.player.Control.addEventListener("unlock", this.unlockEvent);

        this.unlock();
    }

    ngOnDestroy(): void{
        this.player.Control.removeEventListener("lock", this.lockEvent);
        this.player.Control.removeEventListener("unlock", this.unlockEvent);

        this.render.dispose();
    }
}