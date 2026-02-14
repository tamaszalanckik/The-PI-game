import { Component, AfterViewInit, ElementRef } from "@angular/core";
import { RouterModule } from "@angular/router";
import { animate, stagger } from "animejs";

@Component({
  selector: "game-funfact",
  standalone: true,
  imports: [RouterModule],
  templateUrl: "./game.component.funfacts.html",
  styleUrl: "../../../styles.scss"
})
export class FunfactComponent implements AfterViewInit {
  constructor(private element: ElementRef) {}

  ngAfterViewInit(): void {
    const menu = this.element.nativeElement.querySelector("ul");
    const items = this.element.nativeElement.querySelectorAll("li");

    animate(menu, {
      translateX: ['100vw', 0],
      opacity: [0, 1],
      scale: [0.9, 1],
      duration: 900,
      easing: "easeOutExpo"
    });

    animate(items, {
      translateY: [30, 0],
      opacity: [0, 1],
      delay: stagger(150),
      duration: 700,
      easing: "easeOutQuad"
    });
  }
}