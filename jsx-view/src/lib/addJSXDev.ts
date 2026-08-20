import type { Subscription } from "rxjs"
import { createContext } from "./Context"
import { addContext, ContextAccessError } from "./renderSpec"

/** Populated via `jsxDev` transpiler */
export interface JSXDevInfo {
  /** `this` value in the context the component was created */
  self?: unknown
  source?:
    | undefined
    | {
        fileName: string
        lineNumber: number
        columnNumber: number
      }
}

export interface JSXViewDevInfo extends JSXDevInfo, JSXViewDevRenderInfo {}

export interface JSXViewDevRenderInfo {
  /** direct parent component */
  directParentComponent?: undefined | JSX.ComponentFunction<Record<PropertyKey, unknown>>
  directParentComponentProps?: undefined | Record<PropertyKey, unknown>
  parentComponent?: undefined | JSX.ComponentFunction<Record<PropertyKey, unknown>>
  parentComponentProps?: undefined | Record<PropertyKey, unknown>
  intrinsicProps?: undefined | Record<PropertyKey, unknown>
}

export type JSXViewDevFunction = (element: Element, devInfo: JSXViewDevInfo, whileMountedSub: Subscription) => void

/** @internal */
export const _devctx = createContext<JSXViewDevFunction | null>(null)
export const _devctxglobal: [JSXViewDevFunction | null] = [null]

/**
 * Do something to every element given their dev information.
 *
 * @remarks
 * **Experimental**, please share feedback!
 *
 * @example
 * // Jump from a rendered element to its source code with `launch-editor`
 * // (https://github.com/yyx990803/launch-editor). `launch-editor` runs in
 * // Node.js, so a tiny local server receives the source location from the
 * // browser and calls `launch()`.
 *
 * // server.mjs (start with `node server.mjs`)
 * import { launch } from "launch-editor"
 * import { createServer } from "node:http"
 *
 * createServer(async (req, res) => {
 *   res.setHeader("Access-Control-Allow-Origin", "*")
 *   const { searchParams } = new URL(req.url ?? "/", "http://localhost")
 *   const file = searchParams.get("file") ?? ""
 *   const line = searchParams.get("line") ?? "1"
 *   await launch(`${file}:${line}`)
 *   res.end()
 * }).listen(4173)
 *
 * // app (browser) - double-click an element to open its source
 * import { addJSXDev } from "jsx-view"
 *
 * addJSXDev((element, info) => {
 *   if (!info.source) return
 *   element.addEventListener("dblclick", () => {
 *     const { fileName, lineNumber } = info.source!
 *     fetch(`http://localhost:4173/?file=${encodeURIComponent(fileName)}&line=${lineNumber}`)
 *   })
 * })
 */
export function addJSXDev(fn: JSXViewDevFunction | null) {
  try {
    addContext(_devctx, fn)
  } catch (err) {
    if (err instanceof ContextAccessError) {
      _devctxglobal[0] = fn
    } else {
      console.error(err)
    }
  }
}
