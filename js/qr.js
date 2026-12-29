import QRCode from "https://cdn.jsdelivr.net/npm/qrcode@1.5.4/build/qrcode.min.js";

export function renderQR(canvas, text, size = 240) {
  return new Promise((resolve, reject) => {
    QRCode.toCanvas(canvas, text, { width: size, margin: 2 }, (err) => {
      if (err) reject(err); else resolve();
    });
  });
}
