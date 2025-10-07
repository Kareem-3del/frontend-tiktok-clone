import { VideoEditorProject, VideoClip, TextOverlay, Sticker, FilterEffect } from "@/types/editor";

export class VideoEditorEngine {
  private video: HTMLVideoElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private animationFrameId: number | null = null;

  constructor(videoElement: HTMLVideoElement, canvasElement: HTMLCanvasElement) {
    this.video = videoElement;
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext("2d");
  }

  applyFilter(filter: FilterEffect): void {
    if (!this.ctx || !this.canvas) return;

    const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
    const data = imageData.data;

    switch (filter.type) {
      case "blackwhite":
        this.applyBlackAndWhite(data, filter.intensity);
        break;
      case "sepia":
        this.applySepia(data, filter.intensity);
        break;
      case "vintage":
        this.applyVintage(data, filter.intensity);
        break;
      case "vibrant":
        this.applyVibrant(data, filter.intensity);
        break;
      case "brightness":
        this.applyBrightness(data, filter.intensity);
        break;
      case "contrast":
        this.applyContrast(data, filter.intensity);
        break;
      case "saturation":
        this.applySaturation(data, filter.intensity);
        break;
    }

    this.ctx.putImageData(imageData, 0, 0);
  }

  private applyBlackAndWhite(data: Uint8ClampedArray, intensity: number): void {
    for (let i = 0; i < data.length; i += 4) {
      const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      data[i] = data[i] + (gray - data[i]) * intensity;
      data[i + 1] = data[i + 1] + (gray - data[i + 1]) * intensity;
      data[i + 2] = data[i + 2] + (gray - data[i + 2]) * intensity;
    }
  }

  private applySepia(data: Uint8ClampedArray, intensity: number): void {
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      data[i] = Math.min(255, r * (1 + 0.393 * intensity) + g * 0.769 * intensity + b * 0.189 * intensity);
      data[i + 1] = Math.min(255, r * 0.349 * intensity + g * (1 + 0.686 * intensity) + b * 0.168 * intensity);
      data[i + 2] = Math.min(255, r * 0.272 * intensity + g * 0.534 * intensity + b * (1 - 0.131 * intensity));
    }
  }

  private applyVintage(data: Uint8ClampedArray, intensity: number): void {
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.min(255, data[i] + 30 * intensity);
      data[i + 1] = Math.min(255, data[i + 1] + 10 * intensity);
      data[i + 2] = Math.max(0, data[i + 2] - 20 * intensity);
    }
  }

  private applyVibrant(data: Uint8ClampedArray, intensity: number): void {
    const factor = 1 + intensity * 0.5;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.min(255, data[i] * factor);
      data[i + 1] = Math.min(255, data[i + 1] * factor);
      data[i + 2] = Math.min(255, data[i + 2] * factor);
    }
  }

  private applyBrightness(data: Uint8ClampedArray, intensity: number): void {
    const adjustment = (intensity - 0.5) * 100;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.max(0, Math.min(255, data[i] + adjustment));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + adjustment));
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + adjustment));
    }
  }

  private applyContrast(data: Uint8ClampedArray, intensity: number): void {
    const factor = (259 * (intensity * 255 + 255)) / (255 * (259 - intensity * 255));
    for (let i = 0; i < data.length; i += 4) {
      data[i] = factor * (data[i] - 128) + 128;
      data[i + 1] = factor * (data[i + 1] - 128) + 128;
      data[i + 2] = factor * (data[i + 2] - 128) + 128;
    }
  }

  private applySaturation(data: Uint8ClampedArray, intensity: number): void {
    for (let i = 0; i < data.length; i += 4) {
      const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      data[i] = gray + (data[i] - gray) * intensity;
      data[i + 1] = gray + (data[i + 1] - gray) * intensity;
      data[i + 2] = gray + (data[i + 2] - gray) * intensity;
    }
  }

  renderFrame(
    currentTime: number,
    textOverlays: TextOverlay[],
    stickers: Sticker[],
    filters: FilterEffect[]
  ): void {
    if (!this.ctx || !this.canvas || !this.video) return;

    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw video frame
    this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);

    // Apply active filters
    const activeFilters = filters.filter(
      (f) => currentTime >= f.startTime && currentTime <= f.endTime
    );
    activeFilters.forEach((filter) => this.applyFilter(filter));

    // Draw stickers
    const activeStickers = stickers.filter(
      (s) => currentTime >= s.startTime && currentTime <= s.endTime
    );
    activeStickers.forEach((sticker) => this.drawSticker(sticker, currentTime));

    // Draw text overlays
    const activeTexts = textOverlays.filter(
      (t) => currentTime >= t.startTime && currentTime <= t.endTime
    );
    activeTexts.forEach((text) => this.drawText(text, currentTime));
  }

  private drawText(text: TextOverlay, currentTime: number): void {
    if (!this.ctx) return;

    this.ctx.save();

    // Apply transformations
    this.ctx.translate(text.x + text.width / 2, text.y + text.height / 2);
    this.ctx.rotate((text.rotation * Math.PI) / 180);
    this.ctx.globalAlpha = text.opacity;

    // Apply animation
    if (text.animation) {
      this.applyTextAnimation(text, currentTime);
    }

    // Set font
    const fontStyle = `${text.bold ? "bold" : ""} ${text.italic ? "italic" : ""} ${text.fontSize}px ${text.fontFamily}`;
    this.ctx.font = fontStyle;
    this.ctx.textAlign = text.alignment;
    this.ctx.textBaseline = "middle";

    // Draw background if specified
    if (text.backgroundColor) {
      const metrics = this.ctx.measureText(text.text);
      this.ctx.fillStyle = text.backgroundColor;
      this.ctx.fillRect(
        -metrics.width / 2 - 10,
        -text.fontSize / 2 - 5,
        metrics.width + 20,
        text.fontSize + 10
      );
    }

    // Draw outline if specified
    if (text.outline && text.outlineColor) {
      this.ctx.strokeStyle = text.outlineColor;
      this.ctx.lineWidth = 3;
      this.ctx.strokeText(text.text, 0, 0);
    }

    // Draw shadow if specified
    if (text.shadow) {
      this.ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
      this.ctx.shadowBlur = 4;
      this.ctx.shadowOffsetX = 2;
      this.ctx.shadowOffsetY = 2;
    }

    // Draw text
    this.ctx.fillStyle = text.color;
    this.ctx.fillText(text.text, 0, 0);

    this.ctx.restore();
  }

  private applyTextAnimation(text: TextOverlay, currentTime: number): void {
    if (!this.ctx || !text.animation) return;

    const progress = Math.min(
      1,
      (currentTime - text.startTime) / text.animation.duration
    );

    switch (text.animation.type) {
      case "fade-in":
        this.ctx.globalAlpha = progress * text.opacity;
        break;
      case "slide-in":
        this.ctx.translate(0, -50 * (1 - progress));
        break;
      case "zoom":
        const scale = 0.5 + 0.5 * progress;
        this.ctx.scale(scale, scale);
        break;
      case "bounce":
        const bounce = Math.abs(Math.sin(progress * Math.PI * 3)) * 20;
        this.ctx.translate(0, -bounce);
        break;
    }
  }

  private drawSticker(sticker: Sticker, currentTime: number): void {
    if (!this.ctx) return;

    this.ctx.save();

    // Apply transformations
    this.ctx.translate(sticker.x + sticker.width / 2, sticker.y + sticker.height / 2);
    this.ctx.rotate((sticker.rotation * Math.PI) / 180);
    this.ctx.globalAlpha = sticker.opacity;

    // Apply animation
    if (sticker.animation) {
      this.applyStickerAnimation(sticker, currentTime);
    }

    // Draw sticker image (would need to load image first)
    // For now, this is a placeholder
    this.ctx.fillStyle = "rgba(255, 0, 255, 0.5)";
    this.ctx.fillRect(
      -sticker.width / 2,
      -sticker.height / 2,
      sticker.width,
      sticker.height
    );

    this.ctx.restore();
  }

  private applyStickerAnimation(sticker: Sticker, currentTime: number): void {
    if (!this.ctx || !sticker.animation) return;

    const elapsed = currentTime - sticker.startTime;
    const cycle = elapsed % sticker.animation.duration;
    const progress = cycle / sticker.animation.duration;

    switch (sticker.animation.type) {
      case "spin":
        this.ctx.rotate(progress * Math.PI * 2);
        break;
      case "pulse":
        const scale = 1 + Math.sin(progress * Math.PI * 2) * 0.2;
        this.ctx.scale(scale, scale);
        break;
      case "float":
        const float = Math.sin(progress * Math.PI * 2) * 10;
        this.ctx.translate(0, float);
        break;
      case "bounce":
        const bounce = Math.abs(Math.sin(progress * Math.PI * 4)) * 15;
        this.ctx.translate(0, -bounce);
        break;
    }
  }

  destroy(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export function generateThumbnail(
  video: HTMLVideoElement,
  time: number = 0
): Promise<string> {
  return new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");

    video.currentTime = time;
    video.addEventListener(
      "seeked",
      () => {
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      },
      { once: true }
    );
  });
}
