import SingleSticker from './SingleSticker';

export default function BarcodeStickers({ product, qty }) {
  return Array.from({ length: qty }).map((_, i) => (
    <SingleSticker key={i} product={product} />
  ));
}
