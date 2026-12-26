// Display-only adaptation of transparent Matplotlib inline PNGs. The original
// renderer owns the original image, its size, copy/save actions and disposal.
export function isPlot(bytes) {
  if (bytes.length < 33 || bytes[25] !== 6) return false; // RGBA
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const width = view.getUint32(16), height = view.getUint32(20);
  if (!width || !height || width * height > 12_000_000) return false;
  // Read only the metadata before image data, never search compressed pixels.
  for (let i = 8; i + 12 <= Math.min(bytes.length, 65536);) {
    const length = view.getUint32(i), type = view.getUint32(i + 4);
    if (type === 0x49444154 || i + 12 + length > bytes.length) break; // IDAT
    if (type === 0x74455874 && length >= 19 && // tEXt
        new TextDecoder().decode(bytes.subarray(i + 8, i + 27)) === 'Software\0Matplotlib') return true;
    i += 12 + length;
  }
  return false;
}

// Protect opaque regions such as imshow photos, even if they contain pure black
// or white pixels. Thin strokes on transparent canvas are the only candidates.
export function recolor({ data, width, height }, dark) {
  if (data[3] || data[4 * width - 1] || data[data.length - 1] || data[data.length - 4 * width + 3]) return false;
  // Mark the union of fully opaque squares. A line crossing a tick is
  // long in both directions but must still be treated as a thin stroke.
  const size = 12;
  const solid = new Uint8Array(width * height);
  const heights = new Uint32Array(width);
  for (let y = 0; y < height; y++) {
    let start = 0;
    for (let x = 0; x <= width; x++) {
      if (x < width) {
        heights[x] = data[4 * (y * width + x) + 3] === 255 ? heights[x] + 1 : 0;
        if (heights[x] >= size) continue;
      }
      if (x - start >= size) {
        for (let row = y - size + 1; row <= y; row++) {
          solid.fill(1, row * width + start, row * width + x);
        }
      }
      start = x + 1;
    }
  }
  let changed = false;
  const ink = dark ? 0 : 255;
  for (let p = 0; p < solid.length; p++) {
    const i = p * 4;
    if (!solid[p] && data[i + 3] && data[i] === ink && data[i + 1] === ink && data[i + 2] === ink) {
      data.fill(255 - ink, i, i + 3);
      changed = true;
    }
  }
  return changed;
}

export async function activate(context) {
  return extend(context, 'vscode.builtin-renderer');
}

export async function extend(context, id) {
  const renderer = await context.getRenderer(id);
  if (!renderer) return;
  const plots = new Map();
  function clear(plot) {
    plot.version++;
    if (plot.url) {
      plot.image.style.removeProperty('content');
      URL.revokeObjectURL(plot.url);
      plot.url = undefined;
    }
  }
  function update(plot) {
    clear(plot);
    const { image, version } = plot;
    if (!image) return;
    const theme = document.body.dataset.vscodeThemeId;
    if (theme !== 'Liquid Code Dark' && theme !== 'Liquid Code Light') return;
    if (!image.complete || !image.naturalWidth || image.naturalWidth * image.naturalHeight > 12_000_000) return;
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    if (!recolor(pixels, theme === 'Liquid Code Dark')) return;
    ctx.putImageData(pixels, 0, 0);
    canvas.toBlob(blob => {
      if (!blob || version !== plot.version) return;
      plot.url = URL.createObjectURL(blob);
      image.style.content = `url("${plot.url}")`;
    });
  }
  function forget(id) {
    const plot = plots.get(id);
    if (!plot) return;
    plot.observer.disconnect();
    plot.image?.removeEventListener('load', plot.load);
    clear(plot);
    plots.delete(id);
  }
  new MutationObserver(() => plots.forEach(update)).observe(document.body, {
    attributes: true, attributeFilter: ['data-vscode-theme-id'],
  });
  const render = renderer.renderOutputItem.bind(renderer);
  const dispose = renderer.disposeOutputItem?.bind(renderer);
  renderer.renderOutputItem = async (item, element, signal) => {
    forget(item.id);
    await render(item, element, signal);
    if (signal?.aborted || item.mime !== 'image/png' || !isPlot(item.data())) return;
    // Jupyter mounts its React image after renderOutputItem returns, and can
    // replace its blob URL on a subsequent render. Observe this output only.
    const plot = { version: 0, load: () => update(plot) };
    function attach() {
      const image = element.querySelector('.display img');
      if (plot.image === image && plot.src === image?.src) return;
      plot.image?.removeEventListener('load', plot.load);
      clear(plot);
      plot.image = image;
      plot.src = image?.src;
      if (!image) return;
      if (image.complete) update(plot);
      else image.addEventListener('load', plot.load, { once: true });
    }
    plot.observer = new MutationObserver(attach);
    plot.observer.observe(element, { childList: true, subtree: true, attributeFilter: ['src'] });
    plots.set(item.id, plot);
    attach();
  };
  renderer.disposeOutputItem = id => {
    if (id === undefined) Array.from(plots.keys()).forEach(forget);
    else forget(id);
    dispose?.(id);
  };
}
