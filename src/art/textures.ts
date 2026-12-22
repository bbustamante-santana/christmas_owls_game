import Phaser from 'phaser';

function canvasTexture(scene: Phaser.Scene, key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void): void {
  if (scene.textures.exists(key)) return;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  draw(ctx);
  scene.textures.addCanvas(key, canvas);
}

export function createGameTextures(scene: Phaser.Scene): void {
  canvasTexture(scene, 'snowflake', 16, 16, (ctx) => {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.arc(8, 8, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  canvasTexture(scene, 'spark', 12, 12, (ctx) => {
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.arc(6, 6, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  canvasTexture(scene, 'shard-wood', 14, 10, (ctx) => {
    ctx.fillStyle = '#c9843a';
    ctx.fillRect(0, 0, 14, 10);
  });
  canvasTexture(scene, 'shard-ice', 12, 12, (ctx) => {
    ctx.fillStyle = '#c9f3ff';
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(12, 12);
    ctx.lineTo(0, 12);
    ctx.fill();
  });
  canvasTexture(scene, 'shard-gift', 12, 12, (ctx) => {
    ctx.fillStyle = '#e24b4b';
    ctx.fillRect(0, 0, 12, 12);
    ctx.fillStyle = '#f0c14a';
    ctx.fillRect(5, 0, 2, 12);
  });
  canvasTexture(scene, 'shard-stone', 12, 10, (ctx) => {
    ctx.fillStyle = '#8b9099';
    ctx.fillRect(0, 0, 12, 10);
  });

  canvasTexture(scene, 'star', 48, 48, (ctx) => {
    ctx.fillStyle = '#ffd24a';
    ctx.strokeStyle = '#c98412';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      const b = a + Math.PI / 5;
      const x1 = 24 + Math.cos(a) * 20;
      const y1 = 24 + Math.sin(a) * 20;
      const x2 = 24 + Math.cos(b) * 8;
      const y2 = 24 + Math.sin(b) * 8;
      if (i === 0) ctx.moveTo(x1, y1);
      else ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  canvasTexture(scene, 'star-empty', 48, 48, (ctx) => {
    ctx.strokeStyle = '#d9c48a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      const b = a + Math.PI / 5;
      const x1 = 24 + Math.cos(a) * 20;
      const y1 = 24 + Math.sin(a) * 20;
      const x2 = 24 + Math.cos(b) * 8;
      const y2 = 24 + Math.sin(b) * 8;
      if (i === 0) ctx.moveTo(x1, y1);
      else ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
    }
    ctx.closePath();
    ctx.stroke();
  });
}

export function drawBlockTexture(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  material: 'wood' | 'ice' | 'gift' | 'stone',
): void {
  if (scene.textures.exists(key)) return;
  canvasTexture(scene, key, Math.max(8, Math.round(w)), Math.max(8, Math.round(h)), (ctx) => {
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    if (material === 'wood') {
      ctx.fillStyle = '#c9843a';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#8a5420';
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, width - 3, height - 3);
      ctx.strokeStyle = 'rgba(122,74,29,0.45)';
      for (let y = 8; y < height; y += 10) {
        ctx.beginPath();
        ctx.moveTo(4, y);
        ctx.lineTo(width - 4, y + 2);
        ctx.stroke();
      }
    } else if (material === 'ice') {
      ctx.fillStyle = '#9fe4ff';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(4, 4, width * 0.35, height * 0.25);
      ctx.strokeStyle = '#4aa7c9';
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, width - 3, height - 3);
    } else if (material === 'gift') {
      ctx.fillStyle = '#d64545';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#f0c14a';
      ctx.fillRect(width / 2 - 4, 0, 8, height);
      ctx.fillRect(0, height / 2 - 4, width, 8);
      ctx.strokeStyle = '#8d2424';
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, width - 3, height - 3);
    } else {
      ctx.fillStyle = '#8b9099';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(3, 3, width - 6, 8);
      ctx.strokeStyle = '#4d535c';
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, width - 3, height - 3);
    }
  });
}
