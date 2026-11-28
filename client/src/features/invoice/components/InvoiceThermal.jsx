export default function InvoiceThermal({ invoiceData: d }) {
  const s = d.shopSettings || {};
  const hasDue = Number(d.dueAmount) > 0;

  return (
    <div style={{
      width: '80mm',
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#000',
      padding: '4mm 3mm',
      background: '#fff',
      lineHeight: '1.6',
    }}>

      {/* Shop Info */}
      <div style={{ textAlign: 'center', marginBottom: '6px' }}>
        <div style={{ fontWeight: 'bold', fontSize: '15px' }}>
          {s.shopName || 'My Shop'}
        </div>
        {s.shopAddress && <div>{s.shopAddress}</div>}
        {s.shopPhone && <div>{s.shopPhone}</div>}
      </div>

      <Divider />

      {/* Invoice Details */}
      <Row label="Invoice" value={d.invoiceNumber} />
      <Row label="Date" value={d.formattedDate} />
      <Row label="Customer" value={d.customerName} />
      {d.customerPhone !== '-' && (
        <Row label="Phone" value={d.customerPhone} />
      )}
      <Row label="Payment" value={d.paymentMethod} />

      <Divider />

      {/* Items */}
      <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Items:</div>
      {d.items.map((item, i) => (
        <div key={i} style={{ marginBottom: '4px' }}>
          <div>{i + 1}. {item.productName || 'Product'}</div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            paddingLeft: '10px',
          }}>
            <span>{Number(item.quantity || 0)} x {d.formatCurrency(item.unitPrice)}</span>
            <span style={{ fontWeight: 'bold' }}>
              {d.formatCurrency(item.lineTotal)}
            </span>
          </div>
        </div>
      ))}

      <Divider />

      {/* Summary */}
      <Row label="Subtotal" value={d.formatCurrency(d.subtotalAmount || d.totalAmount)} />
      {d.discountType && d.discountType !== 'none' && Number(d.discountAmount) > 0 && (
        <Row
          label={`Discount(${d.discountType === 'percentage' ? d.discountValue + '%' : 'Fixed'})`}
          value={'- ' + d.formatCurrency(d.discountAmount)}
        />
      )}
      {d.discountType && d.discountType !== 'none' && Number(d.discountAmount) > 0 && (
        <Row label="Total" value={d.formatCurrency(d.totalAmount)} bold />
      )}
      <Row label="Paid" value={d.formatCurrency(d.paidAmount)} />
      {hasDue && (
        <Row label="Due" value={d.formatCurrency(d.dueAmount)} bold />
      )}

      <Divider />

      {/* Status */}
      <div style={{ textAlign: 'center', fontWeight: 'bold', margin: '4px 0' }}>
        [{d.paymentStatus}]
      </div>

      <Divider />

      {/* Footer */}
      <div style={{ textAlign: 'center', fontSize: '11px', marginTop: '4px' }}>
        {s.shopTagline || 'Thank you for your purchase'}
      </div>

    </div>
  );
}

function Divider() {
  return <div style={{ borderTop: '1px dashed #000', margin: '5px 0' }} />;
}

function Row({ label, value, bold }) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      fontWeight: bold ? 'bold' : 'normal',
      marginBottom: '2px',
    }}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
