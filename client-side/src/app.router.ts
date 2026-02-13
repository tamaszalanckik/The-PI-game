import { Routes } from "@angular/router";
import { GameComponent } from "./game/game.component";
import { GameMenuComponent } from "./game/gamemenu/menu/game.component.menu";
import { BlankComponent } from "./game/gamemenu/blank/game.component.blank";
import { FunfactComponent } from "./game/gamemenu/funfacts/game.component.funfacts";
import { OptionsComponent } from "./game/gamemenu/options/game.component.options";

export const routes: Routes = [
    { 
        path: "",
        component: GameComponent,
        children: [
            {
                path: "",
                component: BlankComponent
            },
            {
                path: "menu",
                component: GameMenuComponent
            },
            {
                path: "funfacts",
                component: FunfactComponent
            },
            {
                path: "options",
                component: OptionsComponent
            }
        ]
    }
];