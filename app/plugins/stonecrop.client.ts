import { Doctype } from '@stonecrop/stonecrop'
import type { RouteContext } from '@stonecrop/stonecrop'
import { doctypeMap } from '~/composables/useDoctypes'

export default defineNuxtPlugin({
  name: 'stonecrop-pokemon',
  dependsOn: ['stonecrop'],
  setup() {
    const { registerMeta, registerDoctype, registry } = useStonecropSetup()

    registerMeta(async (routeContext: RouteContext): Promise<Doctype> => {
      const slug = routeContext.segments?.[0] ?? ''
      if (!slug) throw new Error('Cannot resolve doctype from route context')
      const config = doctypeMap.get(slug)
      if (!config) throw new Error(`No doctype registered for slug: ${slug}`)
      return Doctype.fromObject(config) as Doctype
    })

    for (const [slug, config] of doctypeMap.entries()) {
      const instance = Doctype.fromObject(config)
      registerDoctype(instance)
      if (registry && slug !== instance.slug) {
        registry.registry[slug] = instance
      }
    }
  },
})