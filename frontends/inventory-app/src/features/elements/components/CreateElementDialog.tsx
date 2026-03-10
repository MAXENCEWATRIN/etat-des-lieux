import { useState, useEffect, useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Button,
  Label,
  Textarea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@shared/components/ui';
import { toast } from '@shared/components/ui/Toast';
import { getErrorMessage } from '@core/api/client';
import { ElementConditionLabels } from '@shared/types/enums';
import type { ElementCondition } from '@shared/types/element.types';
import { useElementReferences } from '../hooks/useElementReferences';
import { useCreateElement, useUploadElementPhoto } from '../hooks/useElementMutations';

interface CreateElementDialogProps {
  inspectionId: string;
  roomId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CONDITIONS: ElementCondition[] = ['BON', 'USAGE', 'DEGRADE', 'HORS_SERVICE', 'NON_VERIFIE'];
const MAX_PHOTOS = 3;

interface PhotoPreview {
  file: File;
  previewUrl: string;
}

export function CreateElementDialog({
  inspectionId,
  roomId,
  open,
  onOpenChange,
}: CreateElementDialogProps) {
  const [selectedNatureId, setSelectedNatureId] = useState<string>('');
  const [selectedTypeId, setSelectedTypeId] = useState<string>('');
  const [selectedCondition, setSelectedCondition] = useState<ElementCondition | ''>('');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<PhotoPreview[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: references, isLoading: isLoadingRefs } = useElementReferences();
  const createElement = useCreateElement();
  const uploadPhoto = useUploadElementPhoto();

  const selectedNature = references?.natures.find((n) => n.id === selectedNatureId);
  const availableTypes = selectedNature?.types ?? [];

  // Reset type when nature changes
  useEffect(() => {
    setSelectedTypeId('');
  }, [selectedNatureId]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setSelectedNatureId('');
      setSelectedTypeId('');
      setSelectedCondition('');
      setDescription('');
      // Revoke object URLs
      photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      setPhotos([]);
    }
  }, [open]);

  const isValid =
    selectedNatureId !== '' &&
    selectedTypeId !== '' &&
    selectedCondition !== '';

  const handleAddPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remaining = MAX_PHOTOS - photos.length;
    const newFiles = Array.from(files).slice(0, remaining);

    const newPreviews: PhotoPreview[] = newFiles.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setPhotos((prev) => [...prev, ...newPreviews]);

    // Reset input so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => {
      URL.revokeObjectURL(prev[index].previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || !selectedCondition) return;

    setIsSubmitting(true);
    try {
      // Step 1: Create the element
      const result = await createElement.mutateAsync({
        inspectionId,
        roomId,
        natureId: selectedNatureId,
        typeId: selectedTypeId,
        condition: selectedCondition,
        description: description.trim(),
      });

      // Step 2: Upload photos (if any)
      for (const photo of photos) {
        await uploadPhoto.mutateAsync({
          elementId: result.id,
          file: photo.file,
          inspectionId,
          roomId,
        });
      }

      toast({
        title: 'Élément créé',
        description: photos.length > 0
          ? `L'élément a été ajouté avec ${photos.length} photo${photos.length > 1 ? 's' : ''}.`
          : 'L\'élément a été ajouté avec succès.',
        variant: 'success',
      });
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Erreur de création',
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isSubmitting && onOpenChange(isOpen)}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Ajouter un élément</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 py-4">
            {/* Nature */}
            <div className="space-y-2">
              <Label htmlFor="nature-select">Nature</Label>
              <Select
                value={selectedNatureId}
                onValueChange={setSelectedNatureId}
                disabled={isLoadingRefs || isSubmitting}
              >
                <SelectTrigger id="nature-select">
                  <SelectValue placeholder={isLoadingRefs ? 'Chargement...' : 'Sélectionnez une nature'} />
                </SelectTrigger>
                <SelectContent>
                  {references?.natures.map((nature) => (
                    <SelectItem key={nature.id} value={nature.id}>
                      {nature.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Type */}
            <div className="space-y-2">
              <Label htmlFor="type-select">Type</Label>
              <Select
                value={selectedTypeId}
                onValueChange={setSelectedTypeId}
                disabled={!selectedNatureId || availableTypes.length === 0 || isSubmitting}
              >
                <SelectTrigger id="type-select">
                  <SelectValue placeholder={
                    !selectedNatureId
                      ? 'Sélectionnez d\'abord une nature'
                      : 'Sélectionnez un type'
                  } />
                </SelectTrigger>
                <SelectContent>
                  {availableTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Condition */}
            <div className="space-y-2">
              <Label htmlFor="condition-select">État</Label>
              <Select
                value={selectedCondition}
                onValueChange={(value) => setSelectedCondition(value as ElementCondition)}
                disabled={isSubmitting}
              >
                <SelectTrigger id="condition-select">
                  <SelectValue placeholder="Sélectionnez un état" />
                </SelectTrigger>
                <SelectContent>
                  {CONDITIONS.map((condition) => (
                    <SelectItem key={condition} value={condition}>
                      {ElementConditionLabels[condition]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description-textarea">Observations</Label>
              <Textarea
                id="description-textarea"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Décrivez l'état observé, les défauts constatés..."
                rows={3}
                disabled={isSubmitting}
              />
            </div>

            {/* Photos */}
            <div className="space-y-2">
              <Label>Photos ({photos.length}/{MAX_PHOTOS})</Label>
              <div className="flex flex-wrap gap-2">
                {photos.map((photo, index) => (
                  <div key={photo.previewUrl} className="relative group">
                    <div className="h-20 w-20 rounded-md border border-border overflow-hidden bg-muted">
                      <img
                        src={photo.previewUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(index)}
                      className="absolute -top-1.5 -right-1.5 rounded-full bg-destructive text-destructive-foreground p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                      disabled={isSubmitting}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {photos.length < MAX_PHOTOS && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-20 w-20 rounded-md border-2 border-dashed border-muted-foreground/30 flex items-center justify-center text-muted-foreground hover:border-muted-foreground/60 hover:text-foreground transition-colors"
                    disabled={isSubmitting}
                  >
                    <ImagePlus className="h-5 w-5" />
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleAddPhotos}
                className="hidden"
              />
              <p className="text-xs text-muted-foreground">
                Facultatif. Formats: JPG, PNG, WebP.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={!isValid || isSubmitting}>
              {isSubmitting ? 'Création...' : 'Créer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
