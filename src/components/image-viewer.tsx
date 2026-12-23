import { Dialog } from "radix-ui";

/** width/height: the file's own pixel size, so the viewer can scale it up to fit the screen */
export type ViewedImage = { src: string; alt: string; width?: number; height?: number };

/**
 * One image over the whole screen. Pinch-zoom and turning the phone work as usual: the image
 * fits whatever the screen is now. A tap anywhere, Escape or × closes it.
 */
export function ImageViewer({ image, onClose }: { image: ViewedImage | null; onClose: () => void }) {
  return (
    <Dialog.Root open={image !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out fixed inset-0 z-50 bg-ink/90" />
        <Dialog.Content
          aria-describedby={undefined}
          onClick={onClose}
          className="data-[state=open]:animate-surface-in data-[state=closed]:animate-surface-out fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 p-3"
        >
          <Dialog.Title className="sr-only">{image?.alt}</Dialog.Title>
          {image && (
            <img
              src={image.src}
              alt={image.alt}
              // dvh/vw, not %: a percentage max-height needs a parent with a fixed height
              className="max-h-[calc(100dvh-5rem)] max-w-full rounded-md object-contain"
              style={{
                background: "white", // diagrams are drawn on white, also in dark mode
                ...(image.width && image.height
                  ? {
                      // as large as the screen allows, not just the file's own size: an 800 px
                      // figure fills a wide screen too. aspect-ratio keeps its proportions;
                      // the width is the smaller of "the screen's width" and "as wide as
                      // the screen's height allows" (5rem: room for the hint and the margins)
                      aspectRatio: `${image.width} / ${image.height}`,
                      width: `min(100%, calc((100dvh - 5rem) * ${image.width / image.height}))`,
                    }
                  : {}),
              }}
            />
          )}
          {/* portrait: only on a phone held upright, where a wide diagram stays small */}
          <p className="hidden text-center text-sm text-paper portrait:block">Поверните телефон, чтобы увеличить</p>
          <Dialog.Close aria-label="Закрыть" className="absolute top-3 right-3 grid size-10 place-items-center rounded-full bg-paper text-ink">
            ✕
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
