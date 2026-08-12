import HeroCentered from './sections/HeroCentered'
import HeroSplit from './sections/HeroSplit'
import HeroFullBleed from './sections/HeroFullBleed'
import ProofBar from './sections/ProofBar'
import FeaturesGrid from './sections/FeaturesGrid'
import FeaturesList from './sections/FeaturesList'
import StepsTimeline from './sections/StepsTimeline'
import MenuCategories from './sections/MenuCategories'
import CatalogGrid from './sections/CatalogGrid'
import GalleryGrid from './sections/GalleryGrid'
import MapEmbed from './sections/MapEmbed'
import TestimonialsGrid from './sections/TestimonialsGrid'
import PricingCards from './sections/PricingCards'
import FaqAccordion from './sections/FaqAccordion'
import CtaSimple from './sections/CtaSimple'
import CtaSplit from './sections/CtaSplit'
import FooterSimple from './sections/FooterSimple'

/**
 * Mapa explícito type -> componente. A propósito no se usa resolución
 * dinámica por string: así el prerender (`output: 'export'`) no se rompe y
 * el tree-shaking es predecible. Cada key debe coincidir con SECTION_TYPES
 * en schema/theme.ts.
 */
export const registry = {
  'hero.centered': HeroCentered,
  'hero.split': HeroSplit,
  'hero.fullbleed': HeroFullBleed,
  'proof.bar': ProofBar,
  'features.grid': FeaturesGrid,
  'features.list': FeaturesList,
  'steps.timeline': StepsTimeline,
  'menu.categories': MenuCategories,
  'catalog.grid': CatalogGrid,
  'gallery.grid': GalleryGrid,
  'map.embed': MapEmbed,
  'testimonials.grid': TestimonialsGrid,
  'pricing.cards': PricingCards,
  'faq.accordion': FaqAccordion,
  'cta.simple': CtaSimple,
  'cta.split': CtaSplit,
  'footer.simple': FooterSimple,
} as const

export type SectionKey = keyof typeof registry
