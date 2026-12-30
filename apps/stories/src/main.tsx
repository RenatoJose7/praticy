import "@praticy/ui/styles.css";
import { AppFrame, mountApp, SessionGate } from "@praticy/ui";
import { Route, Switch } from "wouter";
import { Catalog } from "./catalog.tsx";
import { Player } from "./player.tsx";
import { CatalogSkeleton, SceneSkeleton } from "./skeletons.tsx";

mountApp(
  "/stories",
  <SessionGate
    loading={
      <Switch>
        <Route path="/jogar/:id">
          <SceneSkeleton />
        </Route>
        <Route>
          <AppFrame app="stories">
            <div className="mx-auto grid max-w-2xl gap-6">
              <h1 className="text-3xl">Histórias</h1>
              <CatalogSkeleton />
            </div>
          </AppFrame>
        </Route>
      </Switch>
    }
  >
    {(me) => (
      <Switch>
        <Route path="/jogar/:id">
          {({ id }) => (
            <Player
              key={id}
              id={id}
              mode={me.preferences.correctionMode}
              ai={me.ai === "on"}
              sound={me.preferences.audioEnabled}
            />
          )}
        </Route>
        <Route>
          <AppFrame app="stories" me={me}>
            <Catalog />
          </AppFrame>
        </Route>
      </Switch>
    )}
  </SessionGate>,
);
