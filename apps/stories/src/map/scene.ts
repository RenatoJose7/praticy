import type { MapPlace, SceneMap } from "@praticy/contracts";
import { playSound } from "@praticy/ui";
import * as Phaser from "phaser";
import cityUrl from "../art/city.png";
import floorUrl from "../art/floor.png";
import peopleUrl from "../art/people.png";
import propsUrl from "../art/props.png";
import wallUrl from "../art/wall.png";
import {
  backAt,
  clampPoint,
  ENTRY,
  type Facing,
  FLOOR_W,
  GUESTS,
  PARTY_SPOTS,
  PERSON,
  PLACES,
  type Point,
  PROPS,
  type Prop,
  placeNear,
  route,
  STAGE,
  scaleAt,
  screenY,
} from "./layout.ts";

/** Combina com a passada do desenho: mais rápido, os pés deslizam no chão. */
const SPEED = { x: 0.082, z: 0.107 };
const COLUMNS = PERSON.idle + PERSON.side + PERSON.back + PERSON.front;
const STRIP = 2;
/** Luzes que tingem quem passa por perto: posição, alcance e cor. */
const LIGHTS = [
  [262, 95, 0xffe2b0],
  [447, 80, 0xffc98a],
  [610, 100, 0xffe8c0],
  [796, 60, 0xa8f0c8],
  [842, 90, 0xffe2b0],
] as const;
const NIGHT = [0x7c, 0x8f, 0xc0] as const;

type Options = { still: boolean; onPlace: (place: MapPlace) => void };
type SceneOptions = Options & { onReady: () => void };
/** Tudo o que tem lugar no saguão: a posição na tela sai da câmera e da profundidade. */
type Placed = { view: Phaser.GameObjects.Components.Transform; x: number; pace: number };
type Actor = Point & {
  row: number;
  body: Phaser.GameObjects.Sprite;
  mirror: Phaser.GameObjects.Sprite;
  shade: Phaser.GameObjects.Image;
  face: Facing;
  left: boolean;
  phase: number;
  alpha: number;
  /** Para onde a pessoa da história está andando ao entrar em cena. */
  to: number;
  cart: boolean;
  /** Quanto a pessoa pula no ritmo da festa. */
  hop: number;
};

class Lobby extends Phaser.Scene {
  private placed: Placed[] = [];
  private player!: Actor;
  private others = new Map<string, Actor>();
  private cart!: Placed & { view: Phaser.GameObjects.Image };
  private box!: Phaser.GameObjects.Image;
  private doors: Phaser.GameObjects.Image[] = [];
  private cabin!: Phaser.GameObjects.Image;
  private openness = 0;
  private markers = new Map<MapPlace, Phaser.GameObjects.Image>();
  private rain!: Phaser.GameObjects.Graphics;
  private drops: { x: number; y: number; v: number }[] = [];
  private dust: { view: Phaser.GameObjects.Rectangle; x: number; y: number; t: number }[] = [];
  private lamp!: Phaser.GameObjects.Image;
  private party = false;
  private glows: Phaser.GameObjects.Image[] = [];
  private eye = ENTRY.x + 60;
  private path: Point[] = [];
  private goal: MapPlace | null = null;
  private near: MapPlace | null = null;
  private open: MapPlace[] = [];
  private held = new Set<Facing>();
  private tapped: Facing | null = null;
  private tapLeft = 0;
  private liftInUse = false;
  private readonly options: SceneOptions;

  constructor(options: SceneOptions) {
    super("lobby");
    this.options = options;
  }

  create() {
    this.cameras.main.setBackgroundColor("#050b1f");
    this.put(this.add.image(0, 0, "city").setOrigin(0).setDepth(-100), 0, 0.3);
    this.rain = this.add.graphics().setDepth(-90);
    this.drops = Array.from({ length: 70 }, () => ({
      x: Math.random() * 340 + 20,
      y: Math.random() * 120 + 10,
      v: 0.22 + Math.random() * 0.16,
    }));
    this.put(this.add.image(0, 0, "wall").setOrigin(0).setDepth(-80), 0, 1);
    for (let y = 0; y < STAGE.h - STAGE.wall; y += STRIP) {
      const texture = this.textures.get("floor");
      texture.add(`f${y}`, 0, 0, y, FLOOR_W, STRIP);
      const pace = scaleAt((y * STAGE.depth) / (STAGE.h - STAGE.wall));
      this.put(
        this.add
          .image(0, STAGE.wall + y, "floor", `f${y}`)
          .setOrigin(0)
          .setDepth(-70),
        0,
        pace,
      );
    }
    let at = 0;
    const pieces = {} as Record<Prop, Phaser.GameObjects.Image>;
    for (const [name, p] of Object.entries(PROPS)) {
      this.textures.get("props").add(name, 0, at, 0, p.w, p.h);
      at += p.w;
      // As portas são duas metades que correm para os lados.
      if (name === "doors") continue;
      const view = this.add.image(0, p.y, "props", name).setOrigin(0.5, 0).setDepth(screenY(p.z));
      pieces[name as Prop] = view;
      this.put(view, p.x + p.w / 2, scaleAt(p.z));
    }
    this.box = pieces.box;
    this.cart = this.placed.find((p) => p.view === pieces.cart) as typeof this.cart;
    pieces.cart.setVisible(false);
    this.cabin = this.glow(680, 122, 1, 120, 90, 0xffd9a0, 0).setDepth(-60);
    const door = PROPS.doors;
    const from = at - door.w;
    for (const side of [0, 1]) {
      const texture = this.textures.get("props");
      texture.add(`door${side}`, 0, from + 4 + side * 26, 0, 26, door.h);
      this.doors.push(this.add.image(0, door.y, "props", `door${side}`).setOrigin(0).setDepth(-65));
    }
    // Luz no ar: feixes do luar e poças das luminárias.
    for (const x of [150, 218, 286]) {
      const beam = this.add.graphics().setDepth(170).setBlendMode(Phaser.BlendModes.ADD);
      for (const [inset, alpha] of [
        [0, 0.035],
        [6, 0.03],
        [13, 0.03],
      ] as const)
        beam.fillStyle(0x6d9cff, alpha).fillPoints(
          [
            { x: -27 + inset, y: 24 },
            { x: 27 - inset, y: 24 },
            { x: 78 - inset, y: 192 },
            { x: 14 + inset, y: 192 },
          ].map((p) => new Phaser.Math.Vector2(p.x, p.y)),
          true,
        );
      this.put(beam, x, 1.06);
    }
    for (const [x, y, w, h, color, alpha] of [
      [262, 92, 120, 150, 0xffc878, 0.13],
      [610, 92, 130, 160, 0xffcf88, 0.17],
      [842, 92, 120, 150, 0xffc878, 0.13],
      [796, 56, 90, 60, 0x2ff09a, 0.14],
      [355, 108, 70, 50, 0x6cb4ff, 0.1],
    ] as const)
      this.glow(x, y, 1.08, w, h, color, alpha);
    this.lamp = this.glow(447, 116, scaleAt(54), 150, 110, 0xffb04a, 0.34);
    for (let i = 0; i < 26; i++) {
      const view = this.add.rectangle(0, 0, 1, 1, 0xdfe9ff, 0.5).setDepth(171);
      const mote = { view, x: 120 + Math.random() * 720, y: 40 + Math.random() * 120, t: i };
      this.dust.push(mote);
      this.put(view, mote.x, 1.1);
    }
    // Bem perto de quem vê, escuro e fora de foco: dá a profundidade da sala.
    for (const [x, flip] of [
      [120, false],
      [905, true],
    ] as const) {
      const leaf = this.add.image(0, 330, "props", "plant").setOrigin(0.5, 1).setScale(2);
      this.put(leaf.setTint(0x05080f).setFlipX(flip).setDepth(400).setAlpha(0.94), x, 1.75);
    }
    this.player = this.actor(0, ENTRY.x, ENTRY.z);
    this.player.alpha = 1;
    this.eye = this.wantedEye();
    this.arrange();
    this.options.onReady();
  }

  private put(view: Phaser.GameObjects.Components.Transform, x: number, pace: number) {
    const item = { view, x, pace };
    this.placed.push(item);
    return item;
  }

  private glow(x: number, y: number, pace: number, w: number, h: number, color: number, a: number) {
    const view = this.add
      .image(0, y, "glow")
      .setDisplaySize(w, h)
      .setTint(color)
      .setAlpha(a)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(172);
    this.put(view, x, pace);
    return view;
  }

  private actor(row: number, x: number, z: number): Actor {
    const sprite = () =>
      this.add.sprite(0, 0, "people", row * COLUMNS).setOrigin(0.5, PERSON.foot / PERSON.h);
    return {
      row,
      x,
      z,
      to: x,
      face: "down",
      left: false,
      phase: Math.random() * 4,
      alpha: 0,
      cart: false,
      hop: 0,
      mirror: sprite()
        .setFlipY(true)
        .setOrigin(0.5, 1 - PERSON.foot / PERSON.h),
      shade: this.add.image(0, 0, "shade"),
      body: sprite(),
    };
  }

  /** Na tela, x do mundo → pixel, conforme a profundidade. */
  private toScreen(x: number, pace: number) {
    return Math.round(this.scale.width / 2 + (x - this.eye) * pace);
  }
  private wantedEye() {
    const half = this.scale.width / 2;
    if (half * 2 >= STAGE.w) return STAGE.w / 2;
    // Olha um pouco à frente do jogador, sem mostrar além das paredes.
    return Math.min(STAGE.w - half, Math.max(half, this.player.x));
  }

  private arrange() {
    for (const { view, x, pace } of this.placed)
      view.x = pace < 1 ? Math.round(-this.eye * pace) + 60 : this.toScreen(x, pace);
    const slide = Math.round(this.openness * 24);
    for (const [side, door] of this.doors.entries()) {
      // A porta some atrás do batente: o recorte encolhe conforme ela corre.
      door.x = this.toScreen(654 + side * 26, 1) + (side ? slide : -slide);
      door.setCrop(side ? 0 : slide, 0, 26 - slide, PROPS.doors.h);
    }
    for (const a of [this.player, ...this.others.values()]) this.dress(a);
    for (const [place, marker] of this.markers) {
      const { top } = PLACES[place];
      const spot = this.spotOf(place);
      marker.x = this.toScreen(spot.x, scaleAt(spot.z));
      marker.y = Math.round(screenY(spot.z) - top + Math.sin(this.time.now / 220) * 1.6);
      if (this.options.still) marker.y = Math.round(screenY(spot.z) - top);
    }
  }

  private dress(a: Actor) {
    const walking = this.isWalking(a);
    const sideways = a.face === "left" || a.face === "right";
    const start = sideways
      ? PERSON.idle
      : a.face === "up"
        ? PERSON.idle + PERSON.side
        : PERSON.idle + PERSON.side + PERSON.back;
    let frame: number;
    if (walking) frame = start + (Math.floor(a.phase) % (sideways ? PERSON.side : PERSON.front));
    else if (a.face === "up") frame = PERSON.idle + PERSON.side;
    else
      frame = this.options.still ? 0 : Math.floor(this.time.now / 260 + a.row * 1.7) % PERSON.idle;
    const x = this.toScreen(a.x, scaleAt(a.z));
    const ground = Math.round(screenY(a.z));
    const beat = this.options.still ? 0 : Math.abs(Math.sin(this.time.now / 268 + a.hop * 9));
    const y = ground - Math.round(a.hop * 5 * beat);
    a.body
      .setFrame(a.row * COLUMNS + frame)
      .setPosition(x, y)
      .setFlipX(a.left)
      .setDepth(ground)
      .setAlpha(a.alpha)
      .setTint(this.lightAt(a.x));
    a.mirror
      .setFrame(a.row * COLUMNS + frame)
      .setPosition(x, 2 * ground - y + 1)
      .setFlipX(a.left)
      .setDepth(-50)
      .setAlpha(a.alpha * 0.16)
      .setTint(0x9fc0ff);
    a.shade
      .setPosition(x, ground)
      .setDepth(-49)
      .setAlpha(a.alpha * 0.55);
  }
  private isWalking(a: Actor) {
    return a === this.player ? this.walking : Math.abs(a.to - a.x) > 0.5;
  }
  private walking = false;

  /** Cor do ambiente em um ponto: azul da noite, puxada para a lâmpada mais próxima. */
  private lightAt(x: number) {
    const c = [...NIGHT] as number[];
    for (const [at, reach, color] of LIGHTS) {
      const k = Math.max(0, 1 - Math.abs(x - at) / reach) ** 0.7;
      for (const [i, shift] of [16, 8, 0].entries()) {
        const target = (color >> shift) & 255;
        c[i] = (c[i] as number) + (target - (c[i] as number)) * k;
      }
    }
    return Phaser.Display.Color.GetColor(c[0] as number, c[1] as number, c[2] as number);
  }

  private spotOf(place: MapPlace): Point {
    return (this.party && PARTY_SPOTS[place]) || PLACES[place].spot;
  }

  /** Outro andar do mesmo prédio: bandeirinhas, luz colorida, bolo e gente. */
  private decorate() {
    const colors = [0xff5fa8, 0xffc53d, 0x51b8ff, 0x5fe0a0];
    const flags = this.add.graphics().setDepth(-55);
    for (let x = 6; x < STAGE.w; x += 14) {
      const y = 18 + Math.round(12 * Math.abs(Math.sin((x / 160) * Math.PI)));
      flags.fillStyle(0xe8eefc, 0.8).fillRect(x - 7, y - 1, 14, 1);
      const color = colors[Math.floor(x / 14) % colors.length] as number;
      for (let i = 0; i < 5; i++) flags.fillStyle(color).fillRect(x - 5 + i, y + i, 10 - i * 2, 1);
    }
    this.put(flags, 0, 1);
    for (const [i, x] of [200, 390, 560, 740].entries()) {
      const color = colors[i] as number;
      this.glows.push(this.glow(x, 118, 1.1, 260, 230, color, 0.24));
    }
    const cake = this.add.graphics().setDepth(screenY(PROPS.desk.z) + 1);
    for (const [x, y, w, h, color] of [
      [-13, 0, 26, 2, 0xdfe7f5],
      [-11, -8, 22, 8, 0x8a4a26],
      [-11, -11, 22, 4, 0xfff0dc],
      [-9, -7, 3, 2, 0xfff0dc],
      [2, -7, 3, 3, 0xfff0dc],
      [-7, -16, 1, 5, 0x51b8ff],
      [0, -16, 1, 5, 0xff5fa8],
      [7, -16, 1, 5, 0x5fe0a0],
      [-7, -18, 1, 2, 0xffd84f],
      [0, -18, 1, 2, 0xffd84f],
      [7, -18, 1, 2, 0xffd84f],
    ] as const)
      cake.fillStyle(color).fillRect(x, y, w, h);
    cake.y = 134;
    this.put(cake, 418, scaleAt(54));
    for (const [i, [row, x, z]] of GUESTS.entries()) {
      const guest = this.actor(row, x, z);
      guest.hop = 0.5 + (i % 3) * 0.35;
      this.others.set(`guest-${i}`, guest);
      this.fade(guest, 1);
    }
  }

  show(map: SceneMap) {
    if (map.party && !this.party) {
      this.party = true;
      this.decorate();
    }
    this.open = [...new Set(Object.values(map.targets).map((t) => t.at))];
    const wanted = new Map(map.people.map((p) => [`${p.look}-${p.at}`, p]));
    for (const [id, a] of this.others)
      if (!wanted.has(id) && !a.hop) {
        this.others.delete(id);
        this.fade(a, 0, () => {
          for (const o of [a.body, a.mirror, a.shade]) o.destroy();
        });
        if (a.cart) this.cart.view.setVisible(false);
      }
    for (const [id, p] of wanted) {
      if (this.others.has(id)) continue;
      const spot = this.spotOf(p.at);
      const a = this.actor(p.look, spot.x, spot.z);
      a.cart = p.at === "hall";
      this.others.set(id, a);
      if (a.cart) {
        this.cart.view.setVisible(true);
        // Entra pela direita, empurrando o carrinho.
        a.left = true;
        a.face = "left";
        if (!this.options.still) a.x = STAGE.w + 20;
      }
      this.fade(a, 1);
    }
    const lift = map.party || map.people.some((p) => p.at === "lift");
    if (lift && !this.liftInUse) playSound("lift");
    this.liftInUse = lift;
    if (this.options.still) this.openness = this.liftInUse ? 1 : 0;
    this.fade(this.box, map.box ? 1 : 0);
    for (const marker of this.markers.values()) marker.destroy();
    this.markers.clear();
    for (const place of this.open)
      this.markers.set(place, this.add.image(0, 0, "marker").setOrigin(0.5, 1).setDepth(500));
    this.mark();
    this.arrange();
  }

  private fade(target: { alpha: number }, alpha: number, onComplete = () => {}) {
    this.tweens.add({ targets: target, alpha, duration: this.options.still ? 1 : 400, onComplete });
  }

  /** O marcador do lugar ao alcance vira a tecla E. */
  private mark() {
    for (const [place, marker] of this.markers)
      marker.setTexture(place === this.near ? "key" : "marker");
  }

  goTo(place: MapPlace) {
    if (this.goal === place && this.path.length) return;
    // Quem chegou andando fica onde parou.
    if (this.near === place && !this.path.length) return;
    this.goal = place;
    this.walk(PLACES[place].stand);
  }

  /** Lugar ao alcance da tecla E. */
  reachable() {
    return this.near;
  }

  tap(x: number, y: number) {
    const place = this.open.find((p) => {
      const { top } = PLACES[p];
      const spot = this.spotOf(p);
      const [sx, sy] = [this.toScreen(spot.x, scaleAt(spot.z)), screenY(spot.z)];
      return Math.abs(x - sx) < 26 && y > sy - top - 16 && y < sy + 10;
    });
    if (place) {
      this.goTo(place);
      this.options.onPlace(place);
      return;
    }
    this.goal = null;
    const z = ((Math.max(y, STAGE.wall) - STAGE.wall) * STAGE.depth) / (STAGE.h - STAGE.wall);
    this.walk({ x: this.eye + (x - this.scale.width / 2) / scaleAt(z), z });
  }

  hold(face: Facing, down: boolean) {
    if (!down) return void this.held.delete(face);
    this.held.add(face);
    this.tapped = face;
    this.tapLeft = 110;
  }
  release() {
    this.held.clear();
  }

  private walk(to: Point) {
    this.path = route(this.player, to);
    if (!this.options.still) return;
    Object.assign(this.player, clampPoint(this.path.at(-1) ?? this.player));
    this.path = [];
    this.settle();
  }

  private settle() {
    if (this.goal) this.look(PLACES[this.goal].face);
    this.reach();
  }
  private look(face: Facing) {
    this.player.face = face;
    if (face === "left" || face === "right") this.player.left = face === "left";
  }
  private reach() {
    const near = placeNear(this.player, this.open) ?? null;
    if (near === this.near) return;
    this.near = near;
    this.mark();
    if (near) playSound("near");
    // Pelo teclado, as opções acompanham quem anda.
    if (near && this.held.size) this.options.onPlace(near);
  }

  private step(delta: number) {
    const p = this.player;
    const keys = new Set(this.held);
    // Um toque rápido vale um passo curto, mesmo solto antes do próximo quadro.
    if (this.tapped && this.tapLeft > 0) {
      keys.add(this.tapped);
      this.tapLeft -= delta;
    }
    const dx = Number(keys.has("right")) - Number(keys.has("left"));
    const dz = Number(keys.has("down")) - Number(keys.has("up"));
    this.walking = false;
    if (dx || dz) {
      this.path = [];
      this.goal = null;
      const slow = dx && dz ? 0.75 : 1;
      const x = clampPoint({ x: p.x + dx * SPEED.x * delta * slow, z: p.z }).x;
      const before = { x: p.x, z: p.z };
      if (p.z >= backAt(x) - 0.01) p.x = x;
      p.z = clampPoint({ x: p.x, z: p.z + dz * SPEED.z * delta * slow }).z;
      this.look(dx ? (dx > 0 ? "right" : "left") : dz > 0 ? "down" : "up");
      this.walking = p.x !== before.x || p.z !== before.z;
    } else if (this.path[0]) {
      const to = this.path[0];
      const [ax, az] = [to.x - p.x, to.z - p.z];
      const time = Math.max(Math.abs(ax) / SPEED.x, Math.abs(az) / SPEED.z);
      this.walking = true;
      if (Math.abs(ax) > 2) this.look(ax > 0 ? "right" : "left");
      else this.look(az > 0 ? "down" : "up");
      if (time <= delta) {
        Object.assign(p, to);
        this.path.shift();
        if (!this.path.length) {
          this.walking = false;
          this.settle();
        }
      } else {
        p.x += (ax / time) * delta;
        p.z += (az / time) * delta;
      }
    }
    if (this.walking) {
      const before = Math.floor(p.phase / 4);
      p.phase += delta * 0.018;
      // Um pé toca o chão a cada meia volta da passada.
      const foot = Math.floor(p.phase / 4);
      if (foot !== before) playSound(foot % 2 ? "stepLeft" : "stepRight");
    }
    this.reach();
  }

  override update(now: number, elapsed: number) {
    // Aba parada em segundo plano não vira um salto pelo mapa.
    const delta = Math.min(elapsed, 50);
    this.step(delta);
    for (const a of this.others.values()) {
      if (Math.abs(a.to - a.x) > 0.5) {
        a.x += Math.sign(a.to - a.x) * Math.min(Math.abs(a.to - a.x), 0.1 * delta);
        a.phase += delta * 0.012;
        a.face = "left";
      } else {
        // Parada, a pessoa se vira para o jogador.
        a.face = "down";
        a.left = this.player.x < a.x;
      }
      if (a.cart) this.cart.x = a.x + 42;
    }
    const target = this.liftInUse ? 1 : 0;
    this.openness += (target - this.openness) * (this.options.still ? 1 : delta * 0.004);
    this.cabin.setAlpha(this.openness * 0.4);
    const ease = this.options.still ? 1 : 1 - Math.exp(-delta * 0.005);
    this.eye += (this.wantedEye() - this.eye) * ease;
    if (!this.options.still) {
      this.lamp.setAlpha(0.33 + 0.02 * Math.sin(now / 90) * Math.sin(now / 370));
      this.weather(now, delta);
      for (const [i, view] of this.glows.entries())
        view.setAlpha(0.12 + 0.16 * Math.max(0, Math.sin(now / 536 + i * 1.57)));
    }
    this.arrange();
  }

  private weather(now: number, delta: number) {
    this.rain.clear().lineStyle(1, 0x9db9ee, 0.42);
    for (const d of this.drops) {
      d.y += d.v * delta;
      if (d.y > 150) d.y = 10;
      const x = this.toScreen(d.x, 0.92);
      this.rain.lineBetween(x, d.y, x - 1, d.y + 6);
    }
    for (const mote of this.dust) {
      mote.view.y = Math.round(mote.y + Math.sin(now / 2600 + mote.t) * 14);
      mote.view.setAlpha(0.22 + 0.22 * Math.sin(now / 1100 + mote.t * 2));
    }
  }
}

async function picture(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

/** Manchas de luz e sombra em degraus, no mesmo jeito do resto do desenho. */
function softSpot(size: number, color: string) {
  const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
  const g = canvas.getContext("2d") as CanvasRenderingContext2D;
  const steps = 10;
  for (let i = 0; i < steps; i++) {
    g.globalAlpha = 0.03 + (0.34 * i) / steps;
    g.fillStyle = color;
    g.beginPath();
    g.arc(size / 2, size / 2, (size / 2) * (1 - i / steps), 0, 7);
    g.fill();
  }
  return canvas;
}
/** Avisos sobre os lugares: seta amarela e, de perto, a tecla E. */
function sign(key: boolean) {
  const canvas = Object.assign(document.createElement("canvas"), { width: 15, height: 17 });
  const g = canvas.getContext("2d") as CanvasRenderingContext2D;
  const r = (x: number, y: number, w: number, h: number, c: string) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  if (key) {
    r(1, 1, 13, 14, "#0b1730");
    r(0, 2, 15, 12, "#0b1730");
    r(1, 2, 13, 10, "#ffffff");
    r(1, 12, 13, 2, "#a9bbd8");
    r(5, 4, 5, 6, "#0b1730");
    r(7, 5, 3, 1, "#ffffff");
    r(7, 8, 3, 1, "#ffffff");
    r(9, 6, 1, 2, "#ffffff");
  } else {
    r(4, 6, 7, 5, "#0b1730");
    r(5, 11, 5, 2, "#0b1730");
    r(6, 13, 3, 2, "#0b1730");
    r(5, 7, 5, 3, "#ffcf3f");
    r(6, 10, 3, 2, "#ffcf3f");
    r(7, 12, 1, 2, "#ffcf3f");
  }
  return canvas;
}

/** Cada pixel do desenho ocupa um número inteiro de pixels da tela; a altura se ajusta a isso. */
function fit(host: HTMLElement) {
  const share = innerWidth >= 1024 ? 0.48 : 0.38;
  const wanted = Math.min(544, Math.max(208, innerHeight * share));
  const steps = (height: number) => (height * devicePixelRatio) / STAGE.h;
  // Arredonda para o mais perto, sem passar do teto: acima dele a página cortaria o chão.
  const zoom =
    Math.max(1, Math.min(Math.round(steps(wanted)), Math.floor(steps(544)))) / devicePixelRatio;
  host.style.height = `${STAGE.h * zoom}px`;
  return { zoom, width: Math.ceil(host.clientWidth / zoom), height: STAGE.h };
}

export type StoryMapHandle = {
  show(map: SceneMap): void;
  goTo(place: MapPlace): void;
  reachable(): MapPlace | null;
  tap(x: number, y: number): void;
  hold(face: Facing, down: boolean): void;
  release(): void;
  destroy(): void;
};

function loadPictures() {
  const urls = { city: cityUrl, wall: wallUrl, floor: floorUrl, props: propsUrl };
  return Promise.all([
    picture(peopleUrl),
    ...Object.entries(urls).map(async ([key, url]) => [key, await picture(url)] as const),
  ]);
}

let prepared: ReturnType<typeof loadPictures> | undefined;

export function prepareMap() {
  prepared ??= loadPictures().catch((error) => {
    prepared = undefined;
    throw error;
  });
  return prepared;
}

export async function openMap(host: HTMLElement, options: Options): Promise<StoryMapHandle> {
  const [people, ...pictures] = await prepareMap();
  prepared = undefined;
  const size = fit(host);
  const [game, scene] = await new Promise<[Phaser.Game, Lobby]>((ready) => {
    new Phaser.Game({
      type: Phaser.AUTO,
      parent: host,
      width: size.width,
      height: size.height,
      scale: { mode: Phaser.Scale.NONE, zoom: size.zoom },
      pixelArt: true,
      banner: false,
      audio: { noAudio: true },
      // Toque e teclado chegam pelo React: o mapa não prende a rolagem nem as teclas.
      input: { keyboard: false, mouse: false, touch: false, gamepad: false },
      callbacks: {
        postBoot: (g) => {
          for (const [key, image] of pictures) g.textures.addImage(key, image);
          g.textures.addSpriteSheet("people", people, {
            frameWidth: PERSON.w,
            frameHeight: PERSON.h,
          });
          g.textures.addCanvas("glow", softSpot(96, "#ffffff"));
          const shade = Object.assign(document.createElement("canvas"), { width: 34, height: 11 });
          shade.getContext("2d")?.drawImage(softSpot(34, "#01040c"), 0, 0, 34, 11);
          g.textures.addCanvas("shade", shade);
          g.textures.addCanvas("marker", sign(false));
          g.textures.addCanvas("key", sign(true));
          const lobby: Lobby = new Lobby({ ...options, onReady: () => ready([g, lobby]) });
          g.scene.add("lobby", lobby, true);
        },
      },
    });
  });
  const refit = () => {
    const { width, height, zoom } = fit(host);
    game.scale.setZoom(zoom);
    game.scale.resize(width, height);
  };
  addEventListener("resize", refit);
  return {
    show: (m) => scene.show(m),
    goTo: (p) => scene.goTo(p),
    reachable: () => scene.reachable(),
    tap: (x, y) => {
      const box = game.canvas.getBoundingClientRect();
      const scale = game.scale.width / box.width;
      scene.tap((x - box.left) * scale, (y - box.top) * scale);
    },
    hold: (face, down) => scene.hold(face, down),
    release: () => scene.release(),
    destroy: () => {
      removeEventListener("resize", refit);
      game.destroy(true);
    },
  };
}
