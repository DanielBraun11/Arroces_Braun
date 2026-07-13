import { supabase } from '../../lib/supabase/client'
import type { MenuItem, MenuCategory } from './types'

interface MenuItemRow {
  id: string
  name: string
  description: string | null
  price: number
  category: 'rice' | 'extra'
  min_people: number | null
  is_active: boolean
  display_order: number
  image_url: string | null
}

const MENU_ITEM_SELECT =
  'id, name, description, price, category, min_people, is_active, display_order, image_url'

function mapRow(row: MenuItemRow): MenuItem {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    category: row.category,
    minPeople: row.min_people,
    isActive: row.is_active,
    displayOrder: row.display_order,
    imageUrl: row.image_url,
  }
}

export async function fetchActiveMenuItems(): Promise<MenuItem[]> {
  const { data, error } = await supabase
    .from('menu_items')
    .select(MENU_ITEM_SELECT)
    .eq('is_active', true)
    .order('display_order', { ascending: true })

  if (error) throw error

  return (data as MenuItemRow[]).map(mapRow)
}

/** Incluye platos ocultos — solo para el panel admin (RLS exige is_admin()). */
export async function fetchAllMenuItems(): Promise<MenuItem[]> {
  const { data, error } = await supabase
    .from('menu_items')
    .select(MENU_ITEM_SELECT)
    .order('category', { ascending: true })
    .order('display_order', { ascending: true })

  if (error) throw error

  return (data as MenuItemRow[]).map(mapRow)
}

export interface MenuItemInput {
  name: string
  description: string | null
  price: number
  category: MenuCategory
  minPeople: number | null
  displayOrder: number
  imageUrl: string | null
}

export async function createMenuItem(input: MenuItemInput): Promise<MenuItem> {
  const { data, error } = await supabase
    .from('menu_items')
    .insert({
      name: input.name,
      description: input.description,
      price: input.price,
      category: input.category,
      min_people: input.minPeople,
      display_order: input.displayOrder,
      image_url: input.imageUrl,
    })
    .select(MENU_ITEM_SELECT)
    .single()

  if (error) throw error

  return mapRow(data as MenuItemRow)
}

export async function updateMenuItem(id: string, input: Partial<MenuItemInput>): Promise<MenuItem> {
  const { data, error } = await supabase
    .from('menu_items')
    .update({
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.price !== undefined ? { price: input.price } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.minPeople !== undefined ? { min_people: input.minPeople } : {}),
      ...(input.displayOrder !== undefined ? { display_order: input.displayOrder } : {}),
      ...(input.imageUrl !== undefined ? { image_url: input.imageUrl } : {}),
    })
    .eq('id', id)
    .select(MENU_ITEM_SELECT)
    .single()

  if (error) throw error

  return mapRow(data as MenuItemRow)
}

export async function toggleMenuItemActive(id: string, isActive: boolean): Promise<void> {
  const { error } = await supabase.from('menu_items').update({ is_active: isActive }).eq('id', id)
  if (error) throw error
}

export async function deleteMenuItem(id: string): Promise<void> {
  const { error } = await supabase.from('menu_items').delete().eq('id', id)
  if (error) throw error
}

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export async function uploadMenuItemImage(file: File): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Formato de imagen no permitido. Usa JPG, PNG o WEBP.')
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error('La imagen no puede superar 5MB.')
  }

  const extension = file.name.split('.').pop()
  const path = `${crypto.randomUUID()}.${extension}`

  const { error } = await supabase.storage.from('menu-images').upload(path, file)
  if (error) throw error

  const { data } = supabase.storage.from('menu-images').getPublicUrl(path)
  return data.publicUrl
}
