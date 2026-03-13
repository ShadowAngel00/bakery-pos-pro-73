import { Receipt } from '@/types/pos';
import { formatCurrency, formatDate } from '@/lib/utils';
import { bakeryInfo } from '@/data/mockData';

export function generateReceiptHTML(receipt: Receipt): string {
  const items = receipt.items.map(item => `
    <tr>
      <td style="text-align:left;padding:2px 0;">${item.product.name}</td>
      <td style="text-align:center;">${item.weight ? `${item.weight}kg` : `x${item.quantity}`}</td>
      <td style="text-align:right;">${formatCurrency(item.unitPrice)}</td>
      <td style="text-align:right;font-weight:bold;">${formatCurrency(item.total)}</td>
    </tr>
    ${item.discount > 0 ? `<tr><td colspan="4" style="text-align:right;color:#888;font-size:10px;">Sconto ${item.discount}%</td></tr>` : ''}
  `).join('');

  // Group VAT by rate
  const vatMap = new Map<number, { net: number; vat: number; gross: number }>();
  receipt.items.forEach(item => {
    const existing = vatMap.get(item.product.vatRate) || { net: 0, vat: 0, gross: 0 };
    existing.gross += item.total;
    existing.vat += item.vatAmount;
    existing.net += item.total - item.vatAmount;
    vatMap.set(item.product.vatRate, existing);
  });

  const vatRows = Array.from(vatMap.entries()).map(([rate, data]) => `
    <tr>
      <td>IVA ${rate}%</td>
      <td style="text-align:right;">${formatCurrency(data.net)}</td>
      <td style="text-align:right;">${formatCurrency(data.vat)}</td>
      <td style="text-align:right;">${formatCurrency(data.gross)}</td>
    </tr>
  `).join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Scontrino #${receipt.number}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Courier New', monospace; font-size: 12px; width: 300px; margin: 0 auto; padding: 16px; color: #000; }
    .center { text-align: center; }
    .bold { font-weight: bold; }
    .divider { border-top: 1px dashed #000; margin: 8px 0; }
    table { width: 100%; border-collapse: collapse; }
    td { padding: 2px 0; vertical-align: top; }
    .total-row td { font-size: 16px; font-weight: bold; padding-top: 6px; }
    .fiscal { margin-top: 12px; padding: 8px; border: 1px solid #000; font-size: 10px; }
    @media print {
      body { width: 80mm; padding: 4mm; }
    }
  </style>
</head>
<body>
  <div class="center">
    <div class="bold" style="font-size:14px;">${bakeryInfo.name}</div>
    <div>${bakeryInfo.address}</div>
    <div>Tel: ${bakeryInfo.phone}</div>
    <div>P.IVA: ${bakeryInfo.vatNumber}</div>
  </div>

  <div class="divider"></div>

  <div style="display:flex;justify-content:space-between;">
    <span>Scontrino #${receipt.number}</span>
    <span>${formatDate(receipt.createdAt)}</span>
  </div>
  <div>Operatore: ${receipt.operatorName}</div>
  ${receipt.dineIn ? `<div>Tavolo: ${receipt.tableNumber || '-'}</div>` : '<div>Portare via</div>'}

  <div class="divider"></div>

  <table>
    <thead>
      <tr>
        <th style="text-align:left;">Articolo</th>
        <th style="text-align:center;">Qtà</th>
        <th style="text-align:right;">Prezzo</th>
        <th style="text-align:right;">Totale</th>
      </tr>
    </thead>
    <tbody>
      ${items}
    </tbody>
  </table>

  ${receipt.shopperBag ? `
  <div class="divider"></div>
  <div style="display:flex;justify-content:space-between;">
    <span>Shopper x${receipt.shopperBag}</span>
    <span>${formatCurrency((receipt.shopperBag || 0) * 0.10)}</span>
  </div>
  ` : ''}

  <div class="divider"></div>

  <table>
    <tr class="total-row">
      <td colspan="3">TOTALE</td>
      <td style="text-align:right;">${formatCurrency(receipt.totalGross + (receipt.shopperBag || 0) * 0.10)}</td>
    </tr>
    <tr>
      <td colspan="3">Pagamento: ${receipt.paymentMethod === 'cash' ? 'Contanti' : receipt.paymentMethod === 'card' ? 'Carta' : 'Misto'}</td>
      <td></td>
    </tr>
    ${receipt.paymentMethod !== 'card' ? `
    <tr>
      <td colspan="3">Importo ricevuto</td>
      <td style="text-align:right;">${formatCurrency(receipt.amountPaid)}</td>
    </tr>
    <tr>
      <td colspan="3">Resto</td>
      <td style="text-align:right;">${formatCurrency(receipt.change)}</td>
    </tr>
    ` : ''}
  </table>

  <div class="divider"></div>

  <!-- IMPORTO FISCALE / VAT BREAKDOWN -->
  <div class="fiscal">
    <div class="center bold" style="margin-bottom:4px;">IMPORTO FISCALE</div>
    <table>
      <thead>
        <tr>
          <th style="text-align:left;">Aliquota</th>
          <th style="text-align:right;">Imponibile</th>
          <th style="text-align:right;">IVA</th>
          <th style="text-align:right;">Lordo</th>
        </tr>
      </thead>
      <tbody>
        ${vatRows}
        <tr style="border-top:1px solid #000;">
          <td class="bold">Totale</td>
          <td style="text-align:right;" class="bold">${formatCurrency(receipt.totalNet)}</td>
          <td style="text-align:right;" class="bold">${formatCurrency(receipt.totalVat)}</td>
          <td style="text-align:right;" class="bold">${formatCurrency(receipt.totalGross)}</td>
        </tr>
      </tbody>
    </table>
    ${receipt.fiscalNumber ? `<div class="center" style="margin-top:6px;">N. Fiscale: ${receipt.fiscalNumber}</div>` : ''}
  </div>

  <div class="divider"></div>
  <div class="center" style="margin-top:8px;font-size:10px;">
    Grazie e arrivederci!
  </div>
</body>
</html>`;
}

export function printReceipt(receipt: Receipt) {
  const html = generateReceiptHTML(receipt);
  const printWindow = window.open('', '_blank', 'width=350,height=600');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500);
  }
}

export function generateCommandaHTML(receipt: Receipt): string {
  const items = receipt.items.map(item => `
    <div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px dashed #ccc;">
      <span style="font-size:16px;font-weight:bold;">${item.product.name}</span>
      <span style="font-size:16px;font-weight:bold;">${item.weight ? `${item.weight}kg` : `x${item.quantity}`}</span>
    </div>
  `).join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Comanda #${receipt.number}</title>
  <style>
    body { font-family: 'Arial', sans-serif; width: 300px; margin: 0 auto; padding: 16px; }
    @media print { body { width: 80mm; padding: 4mm; } }
  </style>
</head>
<body>
  <div style="text-align:center;font-size:20px;font-weight:bold;margin-bottom:8px;">COMANDA #${receipt.number}</div>
  <div style="text-align:center;margin-bottom:12px;">
    ${formatDate(receipt.createdAt)}
    ${receipt.dineIn ? `| Tavolo ${receipt.tableNumber || '-'}` : '| Portare via'}
  </div>
  ${items}
  <div style="text-align:center;margin-top:16px;font-size:12px;color:#888;">
    Operatore: ${receipt.operatorName}
  </div>
</body>
</html>`;
}

export function printComanda(receipt: Receipt) {
  const html = generateCommandaHTML(receipt);
  const printWindow = window.open('', '_blank', 'width=350,height=400');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500);
  }
}
