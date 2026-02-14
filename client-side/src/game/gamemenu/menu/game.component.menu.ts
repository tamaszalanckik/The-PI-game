import { Component, AfterViewInit, ElementRef } from "@angular/core";
import { RouterModule } from "@angular/router";
import { animate, stagger } from "animejs";

@Component({
    selector: "game-menu",
    standalone: true,
    imports: [RouterModule],
    templateUrl: "game.component.menu.html",
    styleUrl:  "../../../styles.scss"
})
export class GameMenuComponent implements AfterViewInit {
    constructor(private element: ElementRef) {}

    ngAfterViewInit(): void {
        const menu = this.element.nativeElement.querySelector(".menu");
        const items = this.element.nativeElement.querySelectorAll("li");

        animate(menu, {
            translateX: [-600, 0],
            opacity: [0, 1],
            duration: 900,
            easing: "easeOutExpo"
        });

        animate(items, {
            translateX: [-50, 0],
            opacity: [0, 1],
            delay: stagger(150),
            duration: 800,
            easing: "easeOutQuad"
        });
    }
}