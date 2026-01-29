import { Image } from 'lucide-react';

interface Photo360ThumbnailProps {
  thumbnailUrl: string;
  onClick: () => void;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-24 h-24',
};

export function Photo360Thumbnail({
  thumbnailUrl,
  onClick,
  size = 'md',
}: Photo360ThumbnailProps) {
  return (
    <button
      onClick={onClick}
      className={`${sizeClasses[size]} rounded-md overflow-hidden border border-border hover:border-primary transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2`}
    >
      {thumbnailUrl ? (
        <img
          src={thumbnailUrl}
          alt="Photo 360"
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full bg-muted flex items-center justify-center">
          <Image className="h-6 w-6 text-muted-foreground" />
        </div>
      )}
    </button>
  );
}
