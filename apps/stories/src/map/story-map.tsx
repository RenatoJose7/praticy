import type { MapPlace, SceneMap } from "@praticy/contracts";
import { type RefObject, useEffect, useRef, useState } from "react";
import wallUrl from "../art/wall.png";
import type { Facing } from "./layout.ts";
import type { StoryMapHandle } from "./scene.ts";

const KEYS: Record<string, Facing> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyW: "up",
  KeyS: "down",
  KeyA: "left",
  KeyD: "right",
};

type Props = {
  map: SceneMap;
  place: MapPlace | undefined;
  /** Muda a cada pedido de ir a um lugar, inclusive ao mesmo de antes. */
  trip: unknown;
  onPlace: (place: MapPlace) => void;
  /** Onde estão as ações do lugar: E entra nelas, e as setas passam de uma para outra. */
  options: RefObject<HTMLElement | null>;
};

/** O mapa é um atalho: tudo o que ele faz também está nos botões da história. */
export function StoryMap({ map, place, trip, onPlace, options }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [handle, setHandle] = useState<StoryMapHandle | null>(null);
  const arrived = useRef(onPlace);
  arrived.current = onPlace;

  useEffect(() => {
    let gone = false;
    let opened: StoryMapHandle | null = null;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("./scene.ts")
      .then(({ openMap }) =>
        openMap(host.current as HTMLElement, { still, onPlace: (p) => arrived.current(p) }),
      )
      .then((created) => {
        if (gone) return created.destroy();
        opened = created;
        setHandle(created);
      })
      // Sem o mapa, a imagem parada e os botões continuam contando a história.
      .catch((cause) => console.warn("O mapa não abriu", cause));
    return () => {
      gone = true;
      opened?.destroy();
    };
  }, []);
  useEffect(() => handle?.show(map), [handle, map]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `trip` e `map` refazem o caminho
  useEffect(() => {
    if (place) handle?.goTo(place);
  }, [handle, place, trip, map]);

  useEffect(() => {
    if (!handle) return;
    const choices = () => [
      ...(options.current?.querySelectorAll<HTMLElement>("[data-option]") ?? []),
    ];
    const onDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.altKey || event.metaKey || event.defaultPrevented) return;
      const focused = document.activeElement as HTMLElement | null;
      if (focused?.matches("input, textarea, select")) {
        if (event.key === "Escape") focused.blur();
        return;
      }
      const list = choices();
      const at = focused ? list.indexOf(focused) : -1;
      const face = KEYS[event.code];
      if (event.code === "KeyE" && !event.repeat) {
        event.preventDefault();
        if (at >= 0) return focused?.click();
        const near = handle.reachable();
        if (!near) return;
        arrived.current(near);
        // As ações do lugar podem acabar de entrar na tela.
        requestAnimationFrame(() => {
          const first = choices()[0];
          first?.focus();
          first?.scrollIntoView({ block: "nearest" });
        });
        return;
      }
      if (!face) return;
      if (at >= 0 && (face === "up" || face === "down")) {
        event.preventDefault();
        list[(at + (face === "down" ? 1 : -1) + list.length) % list.length]?.focus();
        return;
      }
      const box = host.current?.getBoundingClientRect();
      // Com o mapa fora da tela, as setas voltam a rolar a página.
      if (!box || box.bottom < 40 || box.top > innerHeight - 40) return;
      event.preventDefault();
      if (at >= 0) focused?.blur();
      if (!event.repeat) handle.hold(face, true);
    };
    const onUp = (event: KeyboardEvent) => {
      const face = KEYS[event.code];
      if (face) handle.hold(face, false);
    };
    const release = () => handle.release();
    addEventListener("keydown", onDown);
    addEventListener("keyup", onUp);
    addEventListener("blur", release);
    return () => {
      removeEventListener("keydown", onDown);
      removeEventListener("keyup", onUp);
      removeEventListener("blur", release);
    };
  }, [handle, options]);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: os botões ao lado fazem o mesmo, e o teclado é tratado na página inteira
    <div
      data-map
      data-ready={Boolean(handle)}
      onClick={(event) => handle?.tap(event.clientX, event.clientY)}
      className="cursor-pointer overflow-hidden rounded-panel"
    >
      <div
        ref={host}
        aria-hidden="true"
        className="relative h-[38dvh] max-h-136 min-h-52 lg:h-[48dvh]"
      >
        {!handle && (
          <img
            src={wallUrl}
            alt=""
            className="absolute inset-0 size-full object-cover [image-rendering:pixelated]"
          />
        )}
      </div>
    </div>
  );
}
