import type { SectionId } from './types'

export interface Person {
  id: string
  name: string
  /** Hovedfarge, lys bakgrunn, mørk tekst */
  color: string
  soft: string
  dark: string
  gradient: string
}

export const PEOPLE: Person[] = [
  { id: 'martin', name: 'Martin', color: '#2f6fed', soft: '#e8f0ff', dark: '#173a82', gradient: 'linear-gradient(135deg,#2f6fed,#22b8cf)' },
  { id: 'marie', name: 'Marie', color: '#e0457b', soft: '#ffe9f1', dark: '#7d1d43', gradient: 'linear-gradient(135deg,#e0457b,#ff9770)' },
  { id: 'henrik', name: 'Henrik', color: '#1f9d6b', soft: '#e3f7ee', dark: '#0f5a3d', gradient: 'linear-gradient(135deg,#1f9d6b,#a3d95b)' },
  { id: 'kjell-arne', name: 'Kjell Arne', color: '#c9711a', soft: '#fff1de', dark: '#6e3d0a', gradient: 'linear-gradient(135deg,#c9711a,#f2b134)' },
  { id: 'kjersti', name: 'Kjersti', color: '#8b4fd8', soft: '#f1e8fe', dark: '#46228a', gradient: 'linear-gradient(135deg,#8b4fd8,#e667c5)' },
  { id: 'heidi', name: 'Heidi', color: '#0e9aa7', soft: '#def6f8', dark: '#07545b', gradient: 'linear-gradient(135deg,#0e9aa7,#5ad1b4)' },
  { id: 'ida', name: 'Ida', color: '#d6453d', soft: '#ffeceb', dark: '#7a1f1a', gradient: 'linear-gradient(135deg,#d6453d,#f7a35c)' },
]

export const SECTIONS: { id: SectionId; title: string; hint: string; emoji: string }[] = [
  { id: 'alltid', title: 'Alltid fint å få', hint: 'Forbruksvarer og småting', emoji: '☕' },
  { id: 'onsker', title: 'Ønsker seg', hint: 'Spesifikke ting', emoji: '🎁' },
  { id: 'sparer', title: 'Sparer til', hint: 'De litt dyrere tingene', emoji: '🏔️' },
]
