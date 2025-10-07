"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AppLayout } from "@/components/layout";
import { Button, Input } from "@/components/ui";
import { videoService } from "@/lib/api/services";
import { toast } from "@/components/ui/toast";
import { Upload, X } from "lucide-react";

const uploadSchema = z.object({
  title: z.string().max(150, "Title must be less than 150 characters").optional(),
  description: z.string().max(500, "Description must be less than 500 characters").optional(),
  hashtags: z.string().optional(),
  isPrivate: z.boolean(),
});

type UploadFormData = z.infer<typeof uploadSchema>;

export default function UploadPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UploadFormData>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      isPrivate: false,
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      toast({
        title: "Invalid file type",
        description: "Please select a video file",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Video must be less than 50MB",
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleEdit = () => {
    if (!selectedFile || !previewUrl) return;
    router.push(`/editor?video=${encodeURIComponent(previewUrl)}`);
  };

  const onSubmit = async (data: UploadFormData) => {
    if (!selectedFile) {
      toast({
        title: "No file selected",
        description: "Please select a video to upload",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("video", selectedFile);
      if (data.title) formData.append("title", data.title);
      if (data.description) formData.append("description", data.description);
      if (data.hashtags) {
        const tags = data.hashtags.split(/[\s,]+/).filter(Boolean);
        formData.append("hashtags", JSON.stringify(tags));
      }
      formData.append("isPrivate", String(data.isPrivate));

      await videoService.uploadVideo(formData);
      toast({
        title: "Video uploaded!",
        description: "Your video has been uploaded successfully",
      });
      router.push("/");
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.response?.data?.message || "Failed to upload video",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-8">Upload Video</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="border-2 border-dashed rounded-lg p-8">
            {!selectedFile ? (
              <div className="text-center">
                <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Select video to upload</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  MP4, MOV, up to 50MB, max 60 seconds
                </p>
                <Button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Select File
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={clearFile}
                  className="absolute top-2 right-2 p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors z-10"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
                <video
                  src={previewUrl || ""}
                  controls
                  className="w-full max-h-96 rounded-lg"
                />
                <p className="text-sm text-muted-foreground mt-2">
                  {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              </div>
            )}
          </div>

          {selectedFile && (
            <>
              <div>
                <label htmlFor="title" className="block text-sm font-medium mb-2">
                  Title (Optional)
                </label>
                <Input
                  id="title"
                  type="text"
                  placeholder="Give your video a title"
                  {...register("title")}
                />
                {errors.title && (
                  <p className="text-sm text-red-500 mt-1">{errors.title.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium mb-2">
                  Description (Optional)
                </label>
                <textarea
                  id="description"
                  rows={4}
                  placeholder="Tell viewers about your video"
                  className="w-full px-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  {...register("description")}
                />
                {errors.description && (
                  <p className="text-sm text-red-500 mt-1">{errors.description.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="hashtags" className="block text-sm font-medium mb-2">
                  Hashtags (Optional)
                </label>
                <Input
                  id="hashtags"
                  type="text"
                  placeholder="trending, fyp, viral"
                  {...register("hashtags")}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Separate hashtags with commas or spaces
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPrivate"
                  {...register("isPrivate")}
                  className="w-4 h-4 rounded border-gray-300"
                />
                <label htmlFor="isPrivate" className="text-sm font-medium">
                  Make this video private
                </label>
              </div>

              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleEdit}
                  className="flex-1"
                >
                  Edit Video
                </Button>
                <Button
                  type="submit"
                  disabled={isUploading}
                  className="flex-1"
                >
                  {isUploading ? "Uploading..." : "Upload Video"}
                </Button>
              </div>
            </>
          )}
        </form>
      </div>
    </AppLayout>
  );
}
