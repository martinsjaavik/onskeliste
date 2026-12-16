export type SectionId = 'alltid' | 'onsker' | 'sparer'

export interface Item {
  id: string
  person: string
  section: SectionId
  title: string
  url: string | null
  price: number | null
  description: string | null
  image_url: string | null
  bought: boolean
  created_at: string
}

export type NewItem = Omit<Item, 'id' | 'created_at' | 'bought'>
