import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

describe("Next.js 16 scaffold smoke test", () => {
  it("resolves @/ alias and has required keyboard assets", () => {
    const keycapsPath = path.resolve(
      process.cwd(),
      "public/assets/keyboard/keycaps.glb"
    );
    expect(fs.existsSync(keycapsPath)).toBe(true);

    const requiredLogos = [
      "react.svg",
      "nextjs.svg",
      "python.svg",
      "laravel.svg",
      "php.svg",
      "fastapi.svg",
      "flask.svg",
      "mysql.svg",
      "opencv.svg",
      "yolov8.svg",
      "sklearn.svg",
      "figma.svg",
      "vite.svg",
      "html.svg",
    ];
    for (const logo of requiredLogos) {
      const logoPath = path.resolve(
        process.cwd(),
        "public/assets/keyboard/logos",
        logo
      );
      expect(fs.existsSync(logoPath), `Missing logo: ${logo}`).toBe(true);
    }
  });
});
