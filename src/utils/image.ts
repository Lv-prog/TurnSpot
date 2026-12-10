/** 居中裁剪为正方形并缩放，输出 JPEG（透明区域填白） */
export function cropSquare(file: File, size = 400): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      const side = Math.min(img.naturalWidth, img.naturalHeight)
      const out = Math.min(size, side)
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = out
      const ctx = canvas.getContext('2d')
      if (!ctx || !side) return reject(new Error('decode'))
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, out, out)
      ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, out, out)
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('encode'))), 'image/jpeg', 0.88)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('decode'))
    }
    img.src = url
  })
}
