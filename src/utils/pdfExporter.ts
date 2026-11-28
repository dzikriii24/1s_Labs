/**
 * Opens a clean print-to-PDF window for NDA and SPK legal documents
 * with embedded signatures, document number, version, and audit trail certificate.
 */
export function downloadContractAsPdf(renderedHtml: string, documentNumber: string, docType: string) {
  const safeTitle = `${docType}_${documentNumber.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
  const printWindow = window.open('', '_blank', 'width=900,height=1000');
  if (!printWindow) {
    alert('Izinkan pop-up pada browser Anda untuk mengunduh PDF dokumen.');
    return;
  }

  const fullDoc = `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8" />
      <title>${safeTitle} - 1s Labs Official Document</title>
      <style>
        @page {
          size: A4;
          margin: 15mm 15mm 15mm 15mm;
        }
        body {
          margin: 0;
          padding: 0;
          background: #ffffff;
          color: #18181b;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .no-print-bar {
          background: #18181b;
          color: #ffffff;
          padding: 12px 24px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          font-size: 13px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .no-print-bar button {
          background: #ffffff;
          color: #18181b;
          border: none;
          padding: 8px 18px;
          border-radius: 8px;
          font-weight: 700;
          font-size: 12px;
          cursor: pointer;
        }
        @media print {
          .no-print-bar {
            display: none !important;
          }
          .hr-legal-document {
            border: none !important;
            padding: 0 !important;
            max-width: 100% !important;
          }
        }
      </style>
    </head>
    <body>
      <div class="no-print-bar">
        <div>
          <strong>1s Labs Official Document Viewer</strong> &bull; ${documentNumber}
        </div>
        <div style="display: flex; gap: 10px;">
          <button onclick="window.print()">Simpan sebagai PDF / Cetak</button>
          <button onclick="window.close()" style="background: #3f3f46; color: #fff;">Tutup</button>
        </div>
      </div>
      <div style="padding: 20px;">
        ${renderedHtml}
      </div>
      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 350);
        };
      </script>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(fullDoc);
  printWindow.document.close();
}

