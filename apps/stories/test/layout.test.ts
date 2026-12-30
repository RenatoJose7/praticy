import { MAP_PLACES } from "@praticy/contracts";
import { expect, test } from "vitest";
import { backAt, clampPoint, ENTRY, PLACES, placeNear, route } from "../src/map/layout.ts";

test("de qualquer lugar se chega a qualquer outro sem atravessar móvel", () => {
  const spots = [ENTRY, ...MAP_PLACES.map((p) => PLACES[p].stand)];
  for (const from of spots)
    for (const to of spots) {
      let at = from;
      for (const next of route(from, to)) {
        for (let i = 0; i <= 50; i++) {
          const x = at.x + ((next.x - at.x) * i) / 50;
          const z = at.z + ((next.z - at.z) * i) / 50;
          expect(z, `${x},${z}`).toBeGreaterThanOrEqual(backAt(x) - 0.01);
        }
        at = next;
      }
      expect(at).toEqual(to);
    }
});

test("parar em um lugar põe só ele ao alcance", () => {
  for (const place of MAP_PLACES)
    expect(placeNear(PLACES[place].stand, [...MAP_PLACES])).toBe(place);
  expect(placeNear(ENTRY, [...MAP_PLACES])).toBeUndefined();
  expect(placeNear(PLACES.desk.stand, ["lift"])).toBeUndefined();
});

test("tocar fora do chão leva ao ponto possível mais perto", () => {
  expect(clampPoint({ x: -50, z: 0 })).toEqual({ x: 34, z: 84 });
  expect(clampPoint({ x: 600, z: 999 })).toEqual({ x: 600, z: 164 });
});
