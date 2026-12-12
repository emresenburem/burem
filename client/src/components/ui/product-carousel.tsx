import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, MessageCircle, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { InfiniteSlider } from "@/components/ui/infinite-slider";
import { formatProductPrice, productWhatsAppLink } from "@/lib/product-utils";
import StoreProductImageGallery from "@/components/store-product-image-gallery";

export interface CarouselProduct {
  id: string | number;
  name: string;
  brand: string;
  category: string;
  imageUrl?: string | null;
  images?: Array<{ imageUrl: string }>;
  inStock: boolean;
  description?: string | null;
  partNumber?: string | null;
  price?: string | number | null;
  currency?: string | null;
}

interface ProductCardProps {
  product: CarouselProduct;
  onClick?: (product: CarouselProduct) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onClick }) => {
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [tapped, setTapped] = React.useState(false);
  const isOpen = hovered || focused || tapped;
  const price = formatProductPrice(product.price, product.currency);
  const imageUrls = product.images?.length
    ? product.images.map((image) => image.imageUrl)
    : product.imageUrl
      ? [product.imageUrl]
      : [];

  return (
    <motion.article
      layout
      className="group relative h-[430px] w-[min(20rem,calc(100vw-3rem))] flex-shrink-0 cursor-pointer overflow-hidden rounded-[24px] bg-white text-slate-950 shadow-[0_20px_50px_-28px_rgba(15,23,42,.55)] ring-1 ring-black/10 outline-none focus-visible:ring-2 focus-visible:ring-sky-600 sm:w-72 lg:w-80"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setHovered(false);
      }}
      onPointerUp={(event) => {
        if (event.pointerType === "mouse") return;
        const target = event.target;
        if (target instanceof Element && target.closest("a,button")) return;
        event.stopPropagation();
        setTapped((value) => !value);
      }}
      onClick={(event) => {
        const target = event.target;
        if (target instanceof Element && target.closest("a,button")) return;
        if (window.matchMedia("(hover: hover)").matches) onClick?.(product);
      }}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setFocused(false);
          setTapped(false);
        }
        if (
          (event.key === "Enter" || event.key === " ") &&
          event.target === event.currentTarget &&
          !window.matchMedia("(hover: none)").matches
        ) {
          event.preventDefault();
          onClick?.(product);
        }
      }}
      tabIndex={0}
      role="group"
      aria-label={`${product.brand} ${product.name}`}
      data-open={isOpen ? "true" : "false"}
      data-testid={`carousel-card-${product.id}`}
      data-analytics-product-name={product.name}
    >
      <motion.div
        className="absolute overflow-hidden bg-slate-900"
        animate={{
          top: isOpen ? 12 : 0,
          left: isOpen ? 12 : 0,
          right: isOpen ? 12 : 0,
          height: isOpen ? 182 : 430,
          borderRadius: isOpen ? 18 : 24,
        }}
        transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
      >
        <StoreProductImageGallery
          imageUrls={imageUrls}
          alt={product.name}
          width={720}
          fill
          imageClassName="h-full w-full select-none object-cover"
          overlay={
            <motion.div
              className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-slate-950/90 via-slate-950/15 to-slate-950/35"
              animate={{ opacity: isOpen ? 0.08 : 1 }}
              transition={{ duration: 0.3 }}
            />
          }
          fallback={
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-700 to-slate-950">
              <Package className="h-14 w-14 text-white/35" aria-hidden="true" />
            </div>
          }
        />
        <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-full border border-white/25 bg-slate-950/45 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white backdrop-blur-md">
          {product.inStock ? "STOKTA" : "STOK BİLGİSİ SORUN"}
        </div>
      </motion.div>

      <AnimatePresence initial={false}>
        {!isOpen && (
          <motion.div
            key="rest-face"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.24 }}
            className="pointer-events-none absolute inset-x-5 bottom-5 z-10 text-white"
          >
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">
              {product.brand} <span className="mx-1 text-white/40">/</span> {product.category}
            </p>
            <h3 className="line-clamp-2 text-xl font-semibold leading-tight tracking-tight">
              {product.name}
            </h3>
            {price && <p className="mt-3 text-lg font-semibold tracking-tight">{price}</p>}
            <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/65">
              Detaylar için dokunun
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        aria-expanded={isOpen}
        aria-label={isOpen ? `${product.name} ayrıntılarını kapat` : `${product.name} ayrıntılarını aç`}
        onClick={(event) => {
          event.stopPropagation();
          if (isOpen) {
            setHovered(false);
            setFocused(false);
            setTapped(false);
            event.currentTarget.blur();
          } else {
            setTapped(true);
          }
        }}
        className="absolute right-4 top-4 z-20 flex h-9 items-center gap-1.5 rounded-full border border-white/30 bg-slate-950/35 px-3 text-[11px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-slate-950/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {isOpen ? "Kapat" : "Detay"}
        <ArrowUpRight className={`h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-45" : ""}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="detail-face"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.3, delay: 0.08 }}
            className="absolute inset-x-4 bottom-4 z-10 flex flex-col text-slate-950"
          >
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-sky-700">
              {product.brand} <span className="mx-1 text-slate-300">/</span> {product.category}
            </p>
            <h3 className="line-clamp-2 text-lg font-semibold leading-tight tracking-tight">
              {product.name}
            </h3>
            {product.partNumber && (
              <p className="mt-1 truncate font-mono text-[11px] text-slate-500">
                Parça no: {product.partNumber}
              </p>
            )}
            {product.description && (
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                {product.description}
              </p>
            )}
            <div className="mt-auto flex items-end justify-between gap-3 pt-3">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  {product.inStock ? "Stokta" : "Stok bilgisi sorunuz"}
                </p>
                {price && <p className="mt-0.5 truncate text-lg font-bold tracking-tight">{price}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <motion.a
                  href={productWhatsAppLink(product)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => event.stopPropagation()}
                  whileTap={{ scale: 0.96 }}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-3 text-xs font-bold text-white transition-colors hover:bg-[#20ba5a]"
                  data-testid={`button-add-${product.id}`}
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Fiyat sor
                </motion.a>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onClick?.(product);
                  }}
                  className="flex h-10 items-center justify-center rounded-full bg-slate-950 px-4 text-xs font-bold text-white transition-colors hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
                  data-testid={`button-details-${product.id}`}
                >
                  İncele
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
};

interface ProductCarouselProps {
  title: string;
  products: CarouselProduct[];
  viewAllHref?: string;
  onProductClick?: (product: CarouselProduct) => void;
  className?: string;
  emptyMessage?: string;
}

export const ProductCarousel = React.forwardRef<HTMLDivElement, ProductCarouselProps>(
  ({ title, products, viewAllHref = "#", onProductClick, className, emptyMessage }, ref) => {
    return (
      <section className={cn("relative w-full space-y-5 py-10", className)} ref={ref}>
        <div className="flex items-center justify-between px-4 sm:px-6">
          <h2
            className="text-2xl font-bold text-foreground"
            style={{ fontFamily: "Space Grotesk, var(--font-sans)" }}
          >
            {title}
          </h2>
          {viewAllHref !== "#" && (
            <a
              href={viewAllHref}
              className="text-sm font-medium text-primary transition-colors hover:text-primary/80"
            >
              Tümünü gör
            </a>
          )}
        </div>

        {products.length === 0 ? (
          <div className="px-4 sm:px-6 py-12 text-center text-muted-foreground text-sm">
            {emptyMessage ?? "Henüz ürün eklenmemiş."}
          </div>
        ) : products.length < 4 ? (
          <div className="flex gap-6 overflow-x-auto px-4 pb-2 sm:gap-8 sm:px-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} onClick={onProductClick} />
            ))}
          </div>
        ) : (
          <div className="relative h-[430px]">
            <InfiniteSlider
              gap={24}
              duration={45}
              durationOnHover={120}
              className="h-full px-4 sm:px-6"
            >
              {products.map((product) => (
                <ProductCard key={product.id} product={product} onClick={onProductClick} />
              ))}
            </InfiniteSlider>

            {/* Sol kenar silikleştirme */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-background to-transparent" />
            {/* Sağ kenar silikleştirme */}
            <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-background to-transparent" />
          </div>
        )}
      </section>
    );
  }
);

ProductCarousel.displayName = "ProductCarousel";
