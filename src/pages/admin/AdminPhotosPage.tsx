import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Upload,
  Trash2,
  Loader2,
  AlertCircle,
  Image as ImageIcon,
} from "lucide-react";
import roomOneCondo from "@/assets/room-one-condo.jpg";
import roomTwoCondo from "@/assets/room-two-condo.png";
import diningCondo from "@/assets/dining-condo.jpg";
import kitchenCondo from "@/assets/kitchen-condo.jpg";
import sofaCondo from "@/assets/sofa-condo.jpg";

interface Photo {
  _id: string;
  url: string;
  originalName: string;
  size: number;
}

// Mock photos (in real app, fetched from API)
const mockPhotos: Photo[] = [
  {
    _id: "1",
    url: roomOneCondo,
    originalName: "room-one-condo.jpg",
    size: 245000,
  },
  {
    _id: "2",
    url: diningCondo,
    originalName: "dining-condo.jpg",
    size: 312000,
  },
  {
    _id: "3",
    url: kitchenCondo,
    originalName: "kitchen-condo.jpg",
    size: 156000,
  },
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function AdminPhotosPage() {
  const [photos, setPhotos] = useState<Photo[]>(mockPhotos);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    setError(null);

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Only JPEG, PNG, and WebP images are allowed");
      return;
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      setError("File size must be less than 5MB");
      return;
    }

    setUploading(true);

    try {
      // In real app: const result = await adminApi.uploadPhoto(file);
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const newPhoto: Photo = {
        _id: Date.now().toString(),
        url: URL.createObjectURL(file),
        originalName: file.name,
        size: file.size,
      };

      setPhotos((prev) => [...prev, newPhoto]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload photo");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    setError(null);

    try {
      // In real app: await adminApi.deletePhoto(id);
      await new Promise((resolve) => setTimeout(resolve, 500));
      setPhotos((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete photo");
    } finally {
      setDeleting(null);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-semibold">Photo Gallery</h1>
          <p className="text-muted-foreground mt-1">
            Manage the room photo gallery ({photos.length} photos)
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileSelect}
            className="hidden"
            id="photo-upload"
          />
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Upload Photo
              </>
            )}
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-destructive/10 text-destructive rounded-lg">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Upload Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Upload Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <ul className="list-disc list-inside space-y-1">
            <li>Accepted formats: JPEG, PNG, WebP</li>
            <li>Maximum file size: 5MB</li>
            <li>Recommended resolution: 1920x1080 or higher</li>
            <li>First photo will be used as the main gallery image</li>
          </ul>
        </CardContent>
      </Card>

      {/* Photo Grid */}
      {photos.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No Photos Yet</h3>
            <p className="text-muted-foreground mb-4">
              Upload photos to showcase the room to guests
            </p>
            <Button onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4 mr-2" />
              Upload First Photo
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {photos.map((photo, index) => (
            <Card key={photo._id} className="overflow-hidden group">
              <div className="aspect-video relative">
                <img
                  src={photo.url}
                  alt={photo.originalName}
                  className="w-full h-full object-cover object-center"
                />
                {index === 0 && (
                  <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded">
                    Main Photo
                  </div>
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(photo._id)}
                    disabled={deleting === photo._id}
                  >
                    {deleting === photo._id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </>
                    )}
                  </Button>
                </div>
              </div>
              <CardContent className="p-3">
                <p className="text-sm font-medium truncate">
                  {photo.originalName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(photo.size)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
