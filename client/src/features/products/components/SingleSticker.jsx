import { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';

export default function SingleSticker({ product }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (canvasRef.current && product.barcode) {
      try {
        JsBarcode(canvasRef.current, product.barcode, {
          format: 'CODE128',
          width: 2,
          height: 50,
          displayValue: true,
          fontSize: 11,
          margin: 5,
          background: '#ffffff',
          lineColor: '#000000',
        });
      } catch (e) {
        console.error('Barcode error:', e);
      }
    }
  }, [product.barcode]);

  return (
    <div
      style={{
        width: '160px',
        minHeight: '100px',
        border: '1px dashed #999',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '6px',
        background: '#fff',
        pageBreakInside: 'avoid',
        breakInside: 'avoid',
        boxSizing: 'border-box',
      }}
    >
      <p
        style={{
          fontSize: '10px',
          fontWeight: '600',
          textAlign: 'center',
          margin: '0 0 2px 0',
          maxWidth: '140px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {product.name}
      </p>
      <p style={{ fontSize: '9px', color: '#555', margin: '0 0 3px 0' }}>
        ৳ {product.salePrice}
      </p>
      {product.barcode ? (
        <canvas ref={canvasRef} style={{ maxWidth: '140px' }} />
      ) : (
        <p style={{ fontSize: '9px', color: 'red' }}>No Barcode</p>
      )}
    </div>
  );
}
