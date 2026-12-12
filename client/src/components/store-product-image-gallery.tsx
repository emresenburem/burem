import { useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { optimizedProductImageUrl } from "@/lib/product-utils";

interface StoreProductImageGalleryProps {
  imageUrls: string[];
  alt: string;
  href?: string;
  width?: number;
  fill?: boolean;
  className?: string;
  imageClassName?: string;
  overlay?: ReactNode;
  fallback?: ReactNode;
}

export default function StoreProductImageGallery({
  imageUrls,
  alt,
  href,
  width = 720,
  fill = false,
  className = "",
  imageClassName = "h-full w-full object-cover",
  overlay,
  fallback,
}: StoreProductImageGalleryProps) {
  const images = imageUrls.filter((url, index) => Boolean(url) && imageUrls.indexOf(url) === index);
  const [activeIndex, setActiveIndex] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const suppressClick = useRef(false);
  const activeImage = images[activeIndex % Math.max(images.length, 1)];

  const move = (direction: -1 | 1) => {
    if (images.length < 2) return;
    setActiveIndex((index) => (index + direction + images.length) % images.length);
  };

  return (
    <div
      className={`group/product-gallery ${fill ? "absolute inset-0" : "relative"} overflow-hidden touch-pan-y ${className}`}
      role="group"
      aria-roledescription="carousel"
      aria-label={images.length > 1 ? `${alt} ürün görselleri` : undefined}
      onPointerDown={(event) => {
        if (event.target instanceof Element && event.target.closest("button")) return;
        pointerStartX.current = event.clientX;
      }}
      onPointerUp={(event) => {
        const startX = pointerStartX.current;
        pointerStartX.current = null;
        if (startX === null || event.pointerType === "mouse") return;

        const distance = event.clientX - startX;
        if (Math.abs(distance) < 44 || images.length < 2) return;

        move(distance > 0 ? -1 : 1);
        suppressClick.current = true;
        window.setTimeout(() => {
          suppressClick.current = false;
        }, 400);
        event.stopPropagation();
      }}
      onPointerCancel={() => {
        pointerStartX.current = null;
      }}
      onClickCapture={(event) => {
        if (!suppressClick.current) return;
        event.preventDefault();
        event.stopPropagation();
        suppressClick.current = false;
      }}
    >
      {activeImage ? (
        <img
          src={optimizedProductImageUrl(activeImage, width)}
          alt={alt}
          loading="lazy"
          draggable={false}
          className={imageClassName}
        />
      ) : (
        fallback
      )}

      {overlay}

      {href && (
        <Link href={href} className="absolute inset-0 z-10" aria-label={`${alt} ürün detaylarını görüntüle`}>
          <span className="sr-only">{alt} ürün detaylarını görüntüle</span>
        </Link>
      )}

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              move(-1);
            }}
            aria-label="Önceki ürün görseli"
            className="absolute left-2 top-1/2 z-30 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-white/90 text-slate-900 shadow-sm backdrop-blur transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:left-3 sm:h-9 sm:w-9 sm:opacity-0 sm:group-hover/product-gallery:opacity-100 sm:group-focus-within/product-gallery:opacity-100"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              move(1);
            }}
            aria-label="Sonraki ürün görseli"
            className="absolute right-2 top-1/2 z-30 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-white/90 text-slate-900 shadow-sm backdrop-blur transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:right-3 sm:h-9 sm:w-9 sm:opacity-0 sm:group-hover/product-gallery:opacity-100 sm:group-focus-within/product-gallery:opacity-100"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className="absolute inset-x-0 bottom-2 z-30 flex items-center justify-center gap-1.5">
            {images.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setActiveIndex(index);
                }}
                aria-label={`${index + 1}. ürün görselini göster`}
                aria-current={index === activeIndex}
                className={`h-1.5 rounded-full bg-white shadow-sm transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  index === activeIndex ? "w-5" : "w-1.5 opacity-75 hover:opacity-100"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
