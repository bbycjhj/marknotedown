import { getCurrentWindow, type Window } from '@tauri-apps/api/window'
import type { WindowGeometry } from '@/types/window'

/** Read inner geometry as logical pixels — matches Rust `inner_size` / `position`. */
export async function readWindowGeometry(
  win: Window,
  alwaysOnTop: boolean,
): Promise<WindowGeometry> {
  const scale = await win.scaleFactor()
  const pos = await win.innerPosition()
  const size = await win.innerSize()
  const logicalPos = pos.toLogical(scale)
  const logicalSize = size.toLogical(scale)
  return {
    x: logicalPos.x,
    y: logicalPos.y,
    width: logicalSize.width,
    height: logicalSize.height,
    alwaysOnTop,
  }
}

export async function readCurrentWindowGeometry(
  alwaysOnTop: boolean,
): Promise<WindowGeometry> {
  return readWindowGeometry(getCurrentWindow(), alwaysOnTop)
}
