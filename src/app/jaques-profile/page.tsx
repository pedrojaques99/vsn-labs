import { JaquesProfile } from '@/components/2d'
import { createPageMetadata } from '@/lib/metadata'

export const metadata = createPageMetadata({
  title: "Pedro Jaques - Profile",
  description: "Pedro Jaques - Creative director and developer at Visant Labs. Brazilian independent studio creating experimental interactive experiences.",
  path: "/jaques-profile",
  keywords: [
    "pedro jaques", "visant labs", "creative director", "developer", "brazilian designer",
    "interactive design", "experimental design", "pedro jaques profile"
  ]
})

export default function JaquesProfilePage() {
  return <JaquesProfile />
}
