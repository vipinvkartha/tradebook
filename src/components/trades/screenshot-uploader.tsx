'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { toast } from 'sonner'
import { Upload, X, Loader2, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from '@/components/ui/dialog'
import { uploadScreenshot, deleteScreenshot } from '@/actions/upload'

interface Screenshot {
  id: string
  image_url: string
  caption: string | null
  display_order: number
}

interface ScreenshotUploaderProps {
  tradeId: string
  screenshots: Screenshot[]
}

export function ScreenshotUploader({
  tradeId,
  screenshots: initialScreenshots,
}: ScreenshotUploaderProps) {
  const [screenshots, setScreenshots] = useState<Screenshot[]>(initialScreenshots)
  const [isUploading, setIsUploading] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return

      setIsUploading(true)

      for (const file of acceptedFiles) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('tradeId', tradeId)

        const result = await uploadScreenshot(formData)

        if (result.error) {
          toast.error(`Failed to upload ${file.name}: ${result.error}`)
        } else if (result.data) {
          setScreenshots((prev) => [...prev, result.data])
          toast.success(`${file.name} uploaded successfully`)
        }
      }

      setIsUploading(false)
    },
    [tradeId]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/gif': ['.gif'],
      'image/webp': ['.webp'],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: isUploading,
  })

  async function handleDelete(screenshotId: string) {
    setDeletingId(screenshotId)

    const result = await deleteScreenshot(screenshotId)

    if (result.error) {
      toast.error(result.error)
    } else {
      setScreenshots((prev) => prev.filter((s) => s.id !== screenshotId))
      toast.success('Screenshot deleted')
    }

    setDeletingId(null)
  }

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-primary/50'
        } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-2">
          {isUploading ? (
            <Loader2 className="h-10 w-10 text-muted-foreground animate-spin" />
          ) : (
            <Upload className="h-10 w-10 text-muted-foreground" />
          )}
          <p className="text-sm text-muted-foreground">
            {isDragActive
              ? 'Drop the files here...'
              : isUploading
              ? 'Uploading...'
              : 'Drag & drop images here, or click to select'}
          </p>
          <p className="text-xs text-muted-foreground">
            JPEG, PNG, GIF, WebP up to 10MB
          </p>
        </div>
      </div>

      {screenshots.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {screenshots.map((screenshot) => (
            <Card
              key={screenshot.id}
              className="relative group overflow-hidden"
            >
              <Dialog>
                <DialogTrigger asChild>
                  <div className="aspect-video cursor-pointer">
                    <img
                      src={screenshot.image_url}
                      alt={screenshot.caption ?? 'Trade screenshot'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </DialogTrigger>
                <DialogContent className="max-w-4xl">
                  <img
                    src={screenshot.image_url}
                    alt={screenshot.caption ?? 'Trade screenshot'}
                    className="w-full h-auto"
                  />
                  {screenshot.caption && (
                    <p className="text-sm text-muted-foreground mt-2">
                      {screenshot.caption}
                    </p>
                  )}
                </DialogContent>
              </Dialog>
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleDelete(screenshot.id)}
                disabled={deletingId === screenshot.id}
              >
                {deletingId === screenshot.id ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <X className="h-3 w-3" />
                )}
              </Button>
            </Card>
          ))}
        </div>
      )}

      {screenshots.length === 0 && (
        <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
          <ImageIcon className="h-12 w-12 mb-2" />
          <p className="text-sm">No screenshots uploaded yet</p>
        </div>
      )}
    </div>
  )
}
