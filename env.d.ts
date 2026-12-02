declare module '*.vue' {
  import type { DefineComponent } from 'vue'

  const component: DefineComponent<{}, {}, any>
  export default component
}

declare module 'markdown-it-table-of-contents' {
  import type { PluginWithOptions } from 'markdown-exit'

  const toc: PluginWithOptions<Record<string, any>>
  export default toc
}
