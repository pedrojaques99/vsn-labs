import { PedroXavierProfile } from '@/components/2d/pedro-xavier-profile'
import { createPageMetadata } from '@/lib/metadata'

export const metadata = createPageMetadata({
  title: "Pedro Xavier - Profile",
  description: "Pedro Xavier - Creative Director & Commercial Lead at Visant Labs. Leading creative vision and commercial strategy for experimental interactive experiences.",
  path: "/pedro-xavier",
  keywords: [
    "pedro xavier", "visant labs", "creative director", "commercial lead", "brazilian designer",
    "interactive design", "experimental design", "pedro xavier profile"
  ]
})

export default function PedroXavierPage() {
  return <PedroXavierProfile />
}
