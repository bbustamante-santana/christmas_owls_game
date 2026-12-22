import Phaser from 'phaser';
import { suggestAim } from '../ai/aimAssist';
import { updateAdaptiveSkill } from '../ai/adaptive';
import { AudioEngine } from '../audio/AudioEngine';
import { drawBiome } from '../art/backgrounds';
import { drawBlockTexture } from '../art/textures';
import {
  GRAB_RADIUS,
  GROUND_Y,
  LAUNCH_POWER,
  MAX_PULL,
  OWL_MASS,
  OWL_RADIUS,
  SETTLE_FRAMES,
  SETTLE_SPEED,
  SHOT_TIMEOUT_MS,
  SLING_X,
  SLING_Y,
} from '../game/config';
import { Session } from '../game/session';
import { OWL_INFO, type LevelDef, type MaterialId, type OwlId } from '../game/types';
import { getCampaignLevel } from '../levels/catalog';
import { loadSave, recordAbility, recordAttempt, recordResult, recordShot } from '../persistence/storage';
import { MATERIALS } from '../physics/materials';
import { launchVelocity, pullPower, simulateTrajectory } from '../physics/trajectory';

type Phase = 'ready' | 'aiming' | 'flying' | 'settling' | 'ended';

interface Actor extends Phaser.Physics.Matter.Image {
  role?: 'owl' | 'block' | 'teacher' | 'ground';
}

export class GameScene extends Phaser.Scene {
  private level!: LevelDef;
  private phase: Phase = 'ready';
  private queue: OwlId[] = [];
  private currentOwl: Actor | null = null;
  private flying: Actor[] = [];
  private blocks: Actor[] = [];
  private teachers: Actor[] = [];
  private score = 0;
  private shots = 0;
  private hits = 0;
  private shotHit = false;
  private settleCount = 0;
  private shotStarted = 0;
  private tutorial = false;
  private hudScore!: Phaser.GameObjects.Text;
  private hudShots!: Phaser.GameObjects.Text;
  private hudHint!: Phaser.GameObjects.Text;
  private trajectory!: Phaser.GameObjects.Graphics;
  private slingGfx!: Phaser.GameObjects.Graphics;
  private queueIcons: Phaser.GameObjects.Image[] = [];
  private aimLine!: Phaser.GameObjects.Graphics;
  private powerBar!: Phaser.GameObjects.Graphics;
  private powerLabel!: Phaser.GameObjects.Text;

  constructor() {
    super('Game');
  }

  init(data: { tutorial?: boolean }): void {
    this.tutorial = data?.tutorial === true;
    this.level = Session.currentLevel ?? getCampaignLevel(1);
    Session.currentLevel = this.level;
    this.phase = 'ready';
    this.queue = [...this.level.owls];
    this.currentOwl = null;
    this.flying = [];
    this.blocks = [];
    this.teachers = [];
    this.score = 0;
    this.shots = 0;
    this.hits = 0;
    this.shotHit = false;
    this.settleCount = 0;
  }

  create(): void {
    recordAttempt(this.level);
    drawBiome(this, this.level.biome);
    this.matter.world.setBounds(0, -200, 1280, GROUND_Y + 220, 64, true, true, false, true);

    const ground = this.matter.add.rectangle(640, GROUND_Y + 36, 1400, 72, {
      isStatic: true,
      friction: 0.9,
      label: 'ground',
    });
    void ground;

    this.drawSlingPosts();
    this.slingGfx = this.add.graphics().setDepth(8);
    this.trajectory = this.add.graphics().setDepth(7);
    this.aimLine = this.add.graphics().setDepth(6);

    this.level.blocks.forEach((block) => this.spawnBlock(block.x, block.y, block.w, block.h, block.material, block.angle ?? 0));
    this.level.teachers.forEach((teacher) => this.spawnTeacher(teacher.x, teacher.y, teacher.variant));

    this.createHud();
    this.spawnNextOwl();
    this.bindInput();

    this.matter.world.on('collisionstart', this.onCollide, this);
    this.matter.world.on('collisionactive', this.onCrush, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.matter?.world?.off('collisionstart', this.onCollide, this);
      this.matter?.world?.off('collisionactive', this.onCrush, this);
    });

    if (this.tutorial) {
      this.hudHint.setText('Tutorial: arrastra el búho, suelta y toca en vuelo para la habilidad.');
    }

    if (loadSave().settings.aimAssist) this.drawAimAssist();
    AudioEngine.playLevelMusic(this.level, this.tutorial);
    this.showCarolName();
  }

  update(): void {
    this.drawSlingBands();
    if (this.phase === 'flying' || this.phase === 'settling') {
      this.flying = this.flying.filter((owl) => owl.active);
      const moving = [...this.flying, ...this.blocks, ...this.teachers].some((body) => {
        if (!body.active || !body.body) return false;
        const v = body.body.velocity;
        return Math.hypot(v.x, v.y) > SETTLE_SPEED;
      });
      if (!moving) this.settleCount += 1;
      else this.settleCount = 0;

      const timedOut = this.time.now - this.shotStarted > SHOT_TIMEOUT_MS;
      if (this.phase === 'flying' && (this.settleCount > 12 || timedOut)) this.phase = 'settling';
      if (this.phase === 'settling' && (this.settleCount > SETTLE_FRAMES || timedOut)) this.finishShot();
    }

    this.teachers.forEach((teacher) => {
      if (teacher.active && teacher.y > GROUND_Y + 80) this.defeatTeacher(teacher);
    });
  }

  private createHud(): void {
    this.add.rectangle(640, 34, 1280, 68, 0x0d2238, 0.62).setDepth(20);
    this.hudScore = this.add
      .text(24, 18, 'Puntos: 0', { fontFamily: 'Trebuchet MS, Segoe UI, sans-serif', fontSize: '26px', color: '#fff6d8', fontStyle: 'bold' })
      .setDepth(21);
    this.hudShots = this.add
      .text(250, 18, '', { fontFamily: 'Trebuchet MS, Segoe UI, sans-serif', fontSize: '26px', color: '#fff6d8', fontStyle: 'bold' })
      .setDepth(21);
    this.hudHint = this.add
      .text(640, 688, this.level.name, {
        fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
        fontSize: '20px',
        color: '#16324c',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(21);

    this.powerBar = this.add.graphics().setDepth(21);
    this.powerLabel = this.add
      .text(24, 156, 'Fuerza: 0%', {
        fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
        fontSize: '18px',
        color: '#16324c',
        fontStyle: 'bold',
      })
      .setDepth(21);
    this.drawPowerBar(0);

    this.makeHudButton(860, 34, 'Pausa', () => {
      this.scene.pause();
      this.scene.launch('Pause');
    });
    this.makeHudButton(1004, 34, 'Reiniciar', () => this.scene.restart());
    this.makeHudButton(1148, 34, 'Salir', () => this.scene.start('LevelSelect'));
    this.refreshHud();
  }

  private makeHudButton(x: number, y: number, label: string, onClick: () => void): void {
    const width = 124;
    const height = 42;
    const gfx = this.add.graphics().setDepth(21);
    const paint = (fill: number) => {
      gfx.clear();
      gfx.fillStyle(0x000000, 0.18);
      gfx.fillRoundedRect(x - width / 2, y - height / 2 + 3, width, height, height / 2);
      gfx.fillStyle(fill, 1);
      gfx.fillRoundedRect(x - width / 2, y - height / 2, width, height, height / 2);
      gfx.lineStyle(2, 0xffffff, 0.5);
      gfx.strokeRoundedRect(x - width / 2, y - height / 2, width, height, height / 2);
    };
    paint(0xf0b429);
    this.add
      .text(x, y, label, { fontFamily: 'Trebuchet MS, Segoe UI, sans-serif', fontSize: '18px', color: '#3a2508', fontStyle: 'bold' })
      .setOrigin(0.5)
      .setDepth(22);
    gfx.setInteractive(new Phaser.Geom.Rectangle(x - width / 2, y - height / 2, width, height), Phaser.Geom.Rectangle.Contains);
    gfx.input!.cursor = 'pointer';
    gfx.on('pointerover', () => paint(0xffe08a));
    gfx.on('pointerout', () => paint(0xf0b429));
    gfx.on('pointerup', onClick);
  }

  private drawPowerBar(power: number): void {
    this.powerBar.clear();
    this.powerBar.fillStyle(0x16324c, 0.55);
    this.powerBar.fillRoundedRect(24, 184, 220, 18, 8);
    this.powerBar.fillStyle(power > 0.75 ? 0xff4d4d : 0xf0b429, 1);
    this.powerBar.fillRoundedRect(24, 184, Math.max(8, 220 * power), 18, 8);
    this.powerLabel.setText(`Fuerza: ${Math.round(power * 100)}%`);
  }

  private showCarolName(): void {
    const name = AudioEngine.getMusicState().name;
    if (!name) return;
    this.add
      .text(1256, 78, `♪ ${name}`, {
        fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
        fontSize: '16px',
        color: '#16324c',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0)
      .setDepth(21);
  }

  private refreshHud(): void {
    this.hudScore.setText(`Puntos: ${this.score}`);
    this.hudShots.setText(`Búhos: ${this.queue.length + (this.currentOwl ? 1 : 0)}`);
    this.queueIcons.forEach((icon) => icon.destroy());
    this.queueIcons = this.queue.map((id, i) =>
      this.add.image(42 + i * 52, 122, OWL_INFO[id].texture).setScale(0.2).setDepth(21),
    );
  }

  private drawSlingPosts(): void {
    const g = this.add.graphics().setDepth(5);
    g.fillStyle(0x6b3e22, 1);
    g.fillRoundedRect(SLING_X - 28, SLING_Y - 10, 16, 120, 6);
    g.fillRoundedRect(SLING_X + 14, SLING_Y - 18, 16, 128, 6);
    g.fillStyle(0x8a5420, 1);
    g.fillCircle(SLING_X - 20, SLING_Y - 8, 8);
    g.fillCircle(SLING_X + 22, SLING_Y - 16, 8);
  }

  private drawSlingBands(): void {
    this.slingGfx.clear();
    if (!this.currentOwl || (this.phase !== 'ready' && this.phase !== 'aiming')) return;
    this.slingGfx.lineStyle(6, 0x5a2d16, 1);
    this.slingGfx.beginPath();
    this.slingGfx.moveTo(SLING_X - 20, SLING_Y - 8);
    this.slingGfx.lineTo(this.currentOwl.x, this.currentOwl.y);
    this.slingGfx.lineTo(SLING_X + 22, SLING_Y - 16);
    this.slingGfx.strokePath();
  }

  private spawnBlock(x: number, y: number, w: number, h: number, material: MaterialId, angle: number): void {
    const key = `block-${material}-${Math.round(w)}x${Math.round(h)}`;
    drawBlockTexture(this, key, w, h, material);
    const stats = MATERIALS[material];
    const block = this.matter.add.image(x, y, key) as Actor;
    block.setRectangle(w, h);
    block.setAngle(angle);
    block.setBounce(stats.restitution);
    block.setFriction(stats.friction);
    block.setDensity(stats.density);
    block.role = 'block';
    block.setData('hp', stats.hp);
    block.setData('maxHp', stats.hp);
    block.setData('material', material);
    block.setData('frozen', false);
    block.setDepth(4);
    this.blocks.push(block);
  }

  private spawnTeacher(x: number, y: number, variant: string): void {
    const teacher = this.matter.add.image(x, y, `teacher-${variant}`) as Actor;
    teacher.setCircle(26);
    teacher.setScale(0.28);
    teacher.setBounce(0.2);
    teacher.setFriction(0.4);
    teacher.setDensity(0.0018);
    teacher.role = 'teacher';
    teacher.setData('hp', 52);
    teacher.setData('variant', variant);
    teacher.setDepth(5);
    this.teachers.push(teacher);
  }

  private spawnNextOwl(): void {
    if (this.teachers.every((t) => !t.active)) {
      this.endGame(true);
      return;
    }
    const next = this.queue.shift();
    if (!next) {
      this.endGame(this.teachers.every((t) => !t.active));
      return;
    }
    const owl = this.matter.add.image(SLING_X, SLING_Y, OWL_INFO[next].texture) as Actor;
    owl.setCircle(OWL_RADIUS);
    owl.setScale(0.26);
    owl.setBounce(0.38);
    owl.setFriction(0.08);
    owl.setDensity(next === 'scarf' ? 0.0032 : 0.0021);
    owl.setFrictionAir(0.003);
    owl.setStatic(true);
    owl.role = 'owl';
    owl.setData('owlId', next);
    owl.setData('abilityUsed', false);
    owl.setData('damageMul', next === 'scarf' ? 1.25 : 1);
    owl.setDepth(9);
    this.currentOwl = owl;
    this.phase = 'ready';
    this.hudHint.setText(`${OWL_INFO[next].name}: ${OWL_INFO[next].hint}`);
    this.refreshHud();
  }

  private bindInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      AudioEngine.unlock();
      if (this.phase === 'flying') {
        this.activateAbility();
        return;
      }
      if (this.phase !== 'ready' || !this.currentOwl) return;
      const dist = Phaser.Math.Distance.Between(pointer.worldX, pointer.worldY, this.currentOwl.x, this.currentOwl.y);
      if (dist < GRAB_RADIUS) {
        this.phase = 'aiming';
        AudioEngine.stretch();
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.phase !== 'aiming' || !this.currentOwl || !pointer.isDown) return;
      const dx = pointer.worldX - SLING_X;
      const dy = pointer.worldY - SLING_Y;
      const len = Math.hypot(dx, dy) || 1;
      const clamped = Math.min(MAX_PULL, len);
      const nx = SLING_X + (dx / len) * clamped;
      const ny = SLING_Y + (dy / len) * clamped;
      this.currentOwl.setPosition(nx, ny);
      const pullX = SLING_X - nx;
      const pullY = SLING_Y - ny;
      this.drawTrajectory(pullX, pullY);
      this.drawPowerBar(pullPower(pullX, pullY, MAX_PULL));
    });

    this.input.on('pointerup', () => {
      if (this.phase !== 'aiming' || !this.currentOwl) return;
      const pullX = SLING_X - this.currentOwl.x;
      const pullY = SLING_Y - this.currentOwl.y;
      this.trajectory.clear();
      this.drawPowerBar(0);
      if (Math.hypot(pullX, pullY) < 16) {
        this.currentOwl.setPosition(SLING_X, SLING_Y);
        this.phase = 'ready';
        return;
      }
      this.launchOwl(pullX, pullY);
    });
  }

  private drawTrajectory(pullX: number, pullY: number): void {
    const owlId = (this.currentOwl?.getData('owlId') as OwlId | undefined) ?? 'blue';
    const vel = launchVelocity(pullX, pullY, LAUNCH_POWER, OWL_MASS[owlId]);
    const points = simulateTrajectory({ x: this.currentOwl?.x ?? SLING_X, y: this.currentOwl?.y ?? SLING_Y }, vel, 42);
    this.trajectory.clear();
    this.trajectory.fillStyle(0xffffff, 0.9);
    points.forEach((p, i) => {
      if (i % 2 === 0) this.trajectory.fillCircle(p.x, p.y, 3.2);
    });
  }

  private drawAimAssist(): void {
    const suggestion = suggestAim(this.level);
    if (!suggestion) return;
    this.aimLine.clear();
    this.aimLine.lineStyle(2, 0xffd24a, 0.7);
    this.aimLine.beginPath();
    suggestion.path.forEach((p, i) => {
      if (i === 0) this.aimLine.moveTo(p.x, p.y);
      else this.aimLine.lineTo(p.x, p.y);
    });
    this.aimLine.strokePath();
    this.add
      .text(24, 96, `Sugerencia: ${suggestion.angleDeg}°  fuerza ${Math.round(suggestion.power * 100)}%`, {
        fontFamily: 'Trebuchet MS, Segoe UI, sans-serif',
        fontSize: '16px',
        color: '#7a4e10',
      })
      .setDepth(21);
  }

  private launchOwl(pullX: number, pullY: number): void {
    if (!this.currentOwl) return;
    const owlId = this.currentOwl.getData('owlId') as OwlId;
    const vel = launchVelocity(pullX, pullY, LAUNCH_POWER, OWL_MASS[owlId]);
    this.currentOwl.setStatic(false);
    this.currentOwl.setVelocity(vel.x, vel.y);
    this.currentOwl.setAngularVelocity(vel.x * 0.012);
    this.flying = [this.currentOwl];
    this.currentOwl = null;
    this.phase = 'flying';
    this.shots += 1;
    this.shotHit = false;
    this.settleCount = 0;
    this.shotStarted = this.time.now;
    AudioEngine.launch();
    this.refreshHud();
  }

  private activateAbility(): void {
    const owl = this.flying.find((item) => item.active && !item.getData('abilityUsed'));
    if (!owl) return;
    const id = owl.getData('owlId') as OwlId;
    owl.setData('abilityUsed', true);
    recordAbility();
    AudioEngine.ability(id);
    if (id === 'scarf') {
      owl.setDensity(0.008);
      owl.setData('damageMul', 2.4);
      owl.setScale(0.32);
      this.burst(owl.x, owl.y, 'spark');
    } else if (id === 'blue') {
      this.blocks.forEach((block) => {
        if (!block.active) return;
        if (Phaser.Math.Distance.Between(block.x, block.y, owl.x, owl.y) < 180) {
          block.setData('frozen', true);
          block.setStatic(true);
          block.setTint(0x9fe4ff);
          this.time.delayedCall(2600, () => {
            if (!block.active) return;
            block.setStatic(false);
            block.clearTint();
            block.setData('frozen', false);
          });
        }
      });
      this.burst(owl.x, owl.y, 'shard-ice');
    } else if (id === 'elf') {
      const vx = owl.body?.velocity.x ?? 4;
      const vy = owl.body?.velocity.y ?? -2;
      [-0.28, 0.28].forEach((spread) => {
        const child = this.matter.add.image(owl.x, owl.y, OWL_INFO.elf.texture) as Actor;
        child.setCircle(18);
        child.setScale(0.16);
        child.setBounce(0.4);
        child.setDensity(0.0014);
        child.role = 'owl';
        child.setData('owlId', 'elf');
        child.setData('abilityUsed', true);
        child.setData('damageMul', 0.7);
        child.setVelocity(vx + spread * 8, vy - 1.5);
        child.setDepth(9);
        this.flying.push(child);
      });
      owl.setScale(0.18);
      owl.setCircle(18);
    } else if (id === 'reindeer') {
      const vx = owl.body?.velocity.x ?? 0;
      const vy = owl.body?.velocity.y ?? 0;
      const len = Math.hypot(vx, vy) || 1;
      owl.setVelocity(vx + (vx / len) * 8, vy + (vy / len) * 8 - 2);
      this.burst(owl.x, owl.y, 'spark');
    }
  }

  private onCollide(event: Phaser.Physics.Matter.Events.CollisionStartEvent): void {
    event.pairs.forEach((pair) => {
      const a = pair.bodyA.gameObject as Actor | undefined;
      const b = pair.bodyB.gameObject as Actor | undefined;
      if (!a || !b) return;
      const speed = Math.hypot(
        (pair.bodyA.velocity.x - pair.bodyB.velocity.x),
        (pair.bodyA.velocity.y - pair.bodyB.velocity.y),
      );
      if (speed < 1.1) return;
      this.applyImpact(a, b, speed);
      this.applyImpact(b, a, speed);
    });
  }

  private onCrush(event: Phaser.Physics.Matter.Events.CollisionStartEvent): void {
    event.pairs.forEach((pair) => {
      const a = pair.bodyA.gameObject as Actor | undefined;
      const b = pair.bodyB.gameObject as Actor | undefined;
      if (!a || !b) return;
      const teacher = a.role === 'teacher' ? a : b.role === 'teacher' ? b : null;
      const other = teacher === a ? b : a;
      if (!teacher || !teacher.active || !other) return;
      if (other.role !== 'block' && other.role !== 'owl') return;
      if (this.shots === 0) return;
      const speed = Math.hypot(other.body?.velocity.x ?? 0, other.body?.velocity.y ?? 0);
      if (speed < 0.55) return;
      const hp = Number(teacher.getData('hp')) - speed * (other.role === 'block' ? 3.4 : 2.2);
      teacher.setData('hp', hp);
      this.shotHit = true;
      if (hp <= 0) this.defeatTeacher(teacher);
    });
  }

  private applyImpact(target: Actor, other: Actor, speed: number): void {
    if (!target.active) return;
    if (this.shots === 0 && target.role === 'teacher') return;
    if (target.role === 'block') {
      const material = target.getData('material') as MaterialId;
      const mul = other.role === 'owl' ? Number(other.getData('damageMul') ?? 1) : 0.85;
      const damage = speed * 7.5 * mul;
      const hp = Number(target.getData('hp')) - damage;
      target.setData('hp', hp);
      if (other.role === 'owl') this.shotHit = true;
      AudioEngine.impact(material);
      this.cameras.main.shake(70, 0.0035);
      if (hp <= 0) this.breakBlock(target);
      else target.setAlpha(0.55 + 0.45 * (hp / Number(target.getData('maxHp'))));
    } else if (target.role === 'teacher') {
      const mul = other.role === 'owl' ? Number(other.getData('damageMul') ?? 1) : other.role === 'block' ? 1.8 : 0.4;
      const hp = Number(target.getData('hp')) - speed * 11 * mul;
      target.setData('hp', hp);
      if (other.role === 'owl' || other.role === 'block') this.shotHit = true;
      AudioEngine.impact('teacher');
      this.cameras.main.shake(90, 0.005);
      target.setTint(0xffb0b0);
      this.time.delayedCall(120, () => target.active && target.clearTint());
      if (hp <= 0) this.defeatTeacher(target);
    }
  }

  private breakBlock(block: Actor): void {
    if (!block.active) return;
    const material = block.getData('material') as MaterialId;
    this.burst(block.x, block.y, `shard-${material}`);
    this.score += material === 'stone' ? 500 : material === 'wood' ? 300 : 250;
    block.destroy();
    this.blocks = this.blocks.filter((item) => item !== block);
    this.refreshHud();
  }

  private defeatTeacher(teacher: Actor): void {
    if (!teacher.active) return;
    this.burst(teacher.x, teacher.y, 'spark');
    this.score += 1500;
    teacher.destroy();
    this.teachers = this.teachers.filter((item) => item !== teacher);
    this.refreshHud();
    if (this.teachers.length === 0 && this.phase !== 'ended') {
      this.time.delayedCall(400, () => this.endGame(true));
    }
  }

  private burst(x: number, y: number, key: string): void {
    const emitter = this.add.particles(x, y, key, {
      speed: { min: 40, max: 160 },
      lifespan: 420,
      quantity: 10,
      scale: { start: 0.8, end: 0 },
      emitting: false,
    });
    emitter.explode(10, x, y);
    this.time.delayedCall(500, () => emitter.destroy());
  }

  private finishShot(): void {
    if (this.phase === 'ended') return;
    recordShot(this.shotHit);
    if (this.shotHit) this.hits += 1;
    this.flying.forEach((owl) => owl.active && owl.destroy());
    this.flying = [];
    if (this.teachers.every((t) => !t.active) || this.teachers.length === 0) {
      this.endGame(true);
      return;
    }
    if (this.queue.length === 0) {
      this.endGame(false);
      return;
    }
    this.spawnNextOwl();
  }

  private endGame(won: boolean): void {
    if (this.phase === 'ended') return;
    this.phase = 'ended';
    const remaining = this.queue.length + (this.currentOwl ? 1 : 0);
    if (won) this.score += remaining * 1000;
    let stars = 0;
    if (won) {
      stars = 1;
      if (this.score >= this.level.starScores[1] || remaining >= 1) stars = 2;
      if (this.score >= this.level.starScores[2] || remaining >= 2) stars = 3;
    }
    const accuracy = this.shots ? this.hits / this.shots : 0;
    recordResult(this.level, won, this.score, stars, accuracy);
    updateAdaptiveSkill();
    Session.lastResult = {
      won,
      score: this.score,
      stars,
      remainingOwls: remaining,
      shots: this.shots,
      hits: this.hits,
      levelId: this.level.id,
    };
    this.time.delayedCall(500, () => this.scene.start('Result'));
  }
}
