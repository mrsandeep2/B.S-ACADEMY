import { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import { getCroppedImg, CroppedArea } from "@/lib/cropImage";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Check, X, ZoomIn, RotateCw } from "lucide-react";

interface ImageCropperProps {
  imageSrc: string;
  aspect?: number;
  onCropComplete: (croppedBlob: Blob) => void;
  onCancel: () => void;
  cropShape?: "rect" | "round";
}

const ImageCropperModal = ({
  imageSrc,
  aspect,
  onCropComplete,
  onCancel,
  cropShape = "rect",
}: ImageCropperProps) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<CroppedArea | null>(null);
  const [processing, setProcessing] = useState(false);

  const onCropChange = useCallback(
    (_: unknown, croppedArea: CroppedArea) => {
      setCroppedAreaPixels(croppedArea);
    },
    []
  );

  const handleConfirm = async () => {
    if (!croppedAreaPixels) return;
    setProcessing(true);
    try {
      const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels);
      onCropComplete(croppedBlob);
    } catch {
      // fallback
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-foreground/90 backdrop-blur-xl flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-card/90 border-b border-border/30">
        <h3 className="font-display text-sm font-semibold text-foreground">Crop Image</h3>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onCancel} className="gap-1.5 text-muted-foreground">
            <X className="h-3.5 w-3.5" /> Cancel
          </Button>
          <Button size="sm" onClick={handleConfirm} disabled={processing} className="gap-1.5 admin-btn-primary">
            <Check className="h-3.5 w-3.5" /> {processing ? "Processing..." : "Crop & Upload"}
          </Button>
        </div>
      </div>

      {/* Crop Area */}
      <div className="flex-1 relative">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          rotation={rotation}
          aspect={aspect}
          cropShape={cropShape}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onRotationChange={setRotation}
          onCropComplete={onCropChange}
        />
      </div>

      {/* Controls */}
      <div className="bg-card/90 border-t border-border/30 px-6 py-4">
        <div className="flex items-center gap-6 max-w-lg mx-auto">
          <div className="flex-1 flex items-center gap-3">
            <ZoomIn className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <Slider
              value={[zoom]}
              min={1}
              max={3}
              step={0.1}
              onValueChange={([v]) => setZoom(v)}
              className="flex-1"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setRotation((r) => (r + 90) % 360)}
            >
              <RotateCw className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageCropperModal;
