import QRCode from 'qrcode';

/**
 * QR Code Engine
 * Generates matrix and tags module types (finder patterns, data modules, timing lines, alignment patterns)
 */
export class QREngine {
  /**
   * Generate QR matrix with metadata for 3D voxel generation
   * @param {string} text - URL or text to encode
   * @param {string} errorCorrectionLevel - 'L' | 'M' | 'Q' | 'H'
   * @returns {Promise<{size: number, matrix: Array<Array<object>>, rawData: object}>}
   */
  static async generate(text = 'https://gmail.com', errorCorrectionLevel = 'H') {
    try {
      const qrData = QRCode.create(text, {
        errorCorrectionLevel: errorCorrectionLevel,
      });

      const size = qrData.modules.size;
      const data = qrData.modules.data; // Uint8Array of size * size
      const matrix = [];

      for (let r = 0; r < size; r++) {
        const row = [];
        for (let c = 0; c < size; c++) {
          const isDark = data[r * size + c] === 1;
          const moduleType = this.classifyModule(r, c, size);

          row.push({
            row: r,
            col: c,
            isDark: isDark,
            type: moduleType.type, // 'finder-outer' | 'finder-inner' | 'finder-space' | 'timing' | 'alignment' | 'data' | 'center'
            isFinder: moduleType.isFinder,
            isCorner: moduleType.isCorner,
            isCenter: moduleType.isCenter,
            weight: isDark ? 1 : 0,
          });
        }
        matrix.push(row);
      }

      return {
        size,
        matrix,
        qrData,
      };
    } catch (err) {
      console.error('QR Generation failed:', err);
      throw err;
    }
  }

  /**
   * Classify module for voxel styling (e.g. Topiary Hedges for finders, flowers for corners, petals for data)
   */
  static classifyModule(r, c, size) {
    const isTopLeft = r < 7 && c < 7;
    const isTopRight = r < 7 && c >= size - 7;
    const isBottomLeft = r >= size - 7 && c < 7;

    // Corner finder patterns (7x7 zones)
    if (isTopLeft || isTopRight || isBottomLeft) {
      let localR = isBottomLeft ? r - (size - 7) : r;
      let localC = isTopRight ? c - (size - 7) : c;

      // Outer 7x7 border or inner 3x3 core
      const isOuterBorder = localR === 0 || localR === 6 || localC === 0 || localC === 6;
      const isInnerCore = localR >= 2 && localR <= 4 && localC >= 2 && localC <= 4;
      const isSpace = !isOuterBorder && !isInnerCore;

      return {
        isFinder: true,
        isCorner: true,
        isCenter: false,
        type: isInnerCore ? 'finder-inner' : (isOuterBorder ? 'finder-outer' : 'finder-space'),
      };
    }

    // Center 5x5 zone (where the tree trunk stands)
    const mid = Math.floor(size / 2);
    const isCenter = Math.abs(r - mid) <= 2 && Math.abs(c - mid) <= 2;

    // Timing patterns (row 6 and col 6)
    if (r === 6 || c === 6) {
      return {
        isFinder: false,
        isCorner: false,
        isCenter: isCenter,
        type: 'timing',
      };
    }

    return {
      isFinder: false,
      isCorner: false,
      isCenter: isCenter,
      type: isCenter ? 'center' : 'data',
    };
  }
}
