'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function uploadScreenshot(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  const file = formData.get('file') as File
  const tradeId = formData.get('tradeId') as string
  const caption = formData.get('caption') as string | null

  if (!file) {
    return { error: 'No file provided' }
  }

  if (!tradeId) {
    return { error: 'No trade ID provided' }
  }

  // Validate file type
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    return { error: 'Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.' }
  }

  // Validate file size (10MB)
  if (file.size > 10 * 1024 * 1024) {
    return { error: 'File size must be less than 10MB' }
  }

  // Generate unique filename
  const fileExt = file.name.split('.').pop()
  const fileName = `${user.id}/${tradeId}/${Date.now()}.${fileExt}`

  // Upload to Supabase Storage
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('trade-screenshots')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (uploadError) {
    return { error: uploadError.message }
  }

  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from('trade-screenshots')
    .getPublicUrl(uploadData.path)

  // Get the current max display_order for this trade
  const { data: existingScreenshots } = await supabase
    .from('trade_screenshots')
    .select('display_order')
    .eq('trade_id', tradeId)
    .order('display_order', { ascending: false })
    .limit(1)

  const nextOrder = existingScreenshots?.[0]?.display_order ?? 0 + 1

  // Insert screenshot record
  const { data: screenshot, error: insertError } = await supabase
    .from('trade_screenshots')
    .insert({
      trade_id: tradeId,
      image_url: publicUrl,
      caption: caption || null,
      display_order: nextOrder,
    })
    .select()
    .single()

  if (insertError) {
    // Clean up uploaded file if insert fails
    await supabase.storage.from('trade-screenshots').remove([uploadData.path])
    return { error: insertError.message }
  }

  revalidatePath(`/trades/${tradeId}`)
  return { data: screenshot }
}

export async function deleteScreenshot(screenshotId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  // Get the screenshot record
  const { data: screenshot, error: fetchError } = await supabase
    .from('trade_screenshots')
    .select('*, trades!inner(user_id)')
    .eq('id', screenshotId)
    .single()

  if (fetchError) {
    return { error: fetchError.message }
  }

  // Verify ownership through the trade
  if ((screenshot as any).trades?.user_id !== user.id) {
    return { error: 'Unauthorized' }
  }

  // Extract file path from URL and delete from storage
  const url = new URL(screenshot.image_url)
  const pathMatch = url.pathname.match(/\/trade-screenshots\/(.+)$/)
  if (pathMatch) {
    await supabase.storage.from('trade-screenshots').remove([pathMatch[1]])
  }

  // Delete the database record
  const { error: deleteError } = await supabase
    .from('trade_screenshots')
    .delete()
    .eq('id', screenshotId)

  if (deleteError) {
    return { error: deleteError.message }
  }

  revalidatePath(`/trades/${screenshot.trade_id}`)
  return { success: true }
}
