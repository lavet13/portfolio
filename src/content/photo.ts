/**
 * Whether the site has a photo: undefined while there is none (the header then shows a [[Фото]]
 * placeholder), any string once there is one. On main: commit the original as
 * src/content/photo.jpg (or .png…); the build turns it into public/photo_360x480.jpg,
 * photo_180x240.jpg and photo_90x120.jpg (scripts/photo.ts), and the header uses all three.
 * Files in public/, not imports: an imported asset gets an absolute /assets/… URL in the
 * prerendered page, which breaks under a sub-path (/portfolio/).
 */
export const photo: string | undefined = undefined;
