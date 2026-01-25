import { Routes } from "@angular/router";
import { GameComponent } from "./component/game/game.component";
import { GameMenuComponent } from "./component/game/gamemenu/menu/game.component.menu";
import { BlankComponent } from "./component/game/gamemenu/blank/game.component.blank";

export const routes: Routes = [
    { 
        path: "game",
        component: GameComponent,
        children: [
            {
                path: "",
                component: BlankComponent
            },
            {
                path: "menu",
                component: GameMenuComponent
            }
        ]
    }
];