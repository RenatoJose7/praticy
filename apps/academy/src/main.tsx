import "@praticy/ui/styles.css";
import type { Me } from "@praticy/contracts";
import { AppFrame, mountApp, SessionGate } from "@praticy/ui";
import type { ReactNode } from "react";
import { Route, Switch } from "wouter";
import { Account } from "./account.tsx";
import { ConfirmEmail, Login, NewPassword, Recover, Signup } from "./auth-pages.tsx";
import { LessonPage } from "./lesson.tsx";
import { PlacementPage } from "./placement.tsx";
import { Report } from "./report.tsx";
import {
  AccountSkeleton,
  LessonSkeleton,
  ReportSkeleton,
  TodaySkeleton,
  WardrobeSkeleton,
} from "./skeletons.tsx";
import { Today } from "./today.tsx";
import { Tutorial } from "./tutorial.tsx";
import { Wardrobe } from "./wardrobe.tsx";

const inside = (page: (me: Me) => ReactNode, skeleton: ReactNode, wide = false) => (
  <SessionGate
    loading={
      <AppFrame app="academy" wide={wide}>
        {skeleton}
      </AppFrame>
    }
  >
    {(me) => (
      <AppFrame app="academy" me={me} wide={wide}>
        {page(me)}
      </AppFrame>
    )}
  </SessionGate>
);

mountApp(
  "/academy",
  <Switch>
    <Route path="/entrar" component={Login} />
    <Route path="/criar-conta" component={Signup} />
    <Route path="/confirmar" component={ConfirmEmail} />
    <Route path="/recuperar" component={Recover} />
    <Route path="/nova-senha" component={NewPassword} />
    <Route path="/conta">
      {inside(
        (me) => (
          <Account me={me} />
        ),
        <AccountSkeleton />,
      )}
    </Route>
    <Route path="/guarda-roupa">
      {inside(
        () => (
          <Wardrobe />
        ),
        <WardrobeSkeleton />,
      )}
    </Route>
    <Route path="/tutorial">
      {inside(
        (me) => (
          <Tutorial name={me.displayName} />
        ),
        <LessonSkeleton />,
      )}
    </Route>
    <Route path="/nivel">
      {inside(
        (me) => (
          <PlacementPage userId={me.id} />
        ),
        <LessonSkeleton />,
      )}
    </Route>
    <Route path="/avisar">
      {inside(
        () => (
          <Report />
        ),
        <ReportSkeleton />,
      )}
    </Route>
    <Route path="/aula/:id">
      {({ id }) =>
        inside(
          (me) => <LessonPage id={id} ai={me.ai === "on"} sound={me.preferences.audioEnabled} />,
          <LessonSkeleton />,
        )
      }
    </Route>
    <Route>
      {inside(
        (me) => (
          <Today me={me} />
        ),
        <TodaySkeleton />,
        true,
      )}
    </Route>
  </Switch>,
);
