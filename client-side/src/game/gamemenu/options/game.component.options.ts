import { Component, AfterViewInit, ElementRef } from "@angular/core";
import { RouterModule } from "@angular/router";
import { animate } from "animejs";

@Component({
  selector: "game-options",
  imports: [RouterModule],
  templateUrl: "./game.component.options.html",
  styleUrl:  "../../../styles.scss"
})
export class OptionsComponent implements AfterViewInit {
  constructor(private element: ElementRef) {}

  ngAfterViewInit(): void {
    const menu = this.element.nativeElement.querySelector("ul");

    animate(menu, {
      translateY: ['100vh', 0],
      opacity: [0, 1],
      duration: 900,
      easing: "easeOutExpo"
    });
  }
}