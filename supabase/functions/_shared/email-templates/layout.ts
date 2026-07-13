export function emailLayout(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#1a1a1a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#f2ece0">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#1a1a1a;padding:32px 0">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width:560px;background:#212121;border:1px solid rgba(203,144,42,0.15);border-radius:8px" cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding:32px 32px 8px">
              <p style="margin:0;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#cb902a">Arroces Braun</p>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 32px 32px;font-size:14px;line-height:1.6;color:#f2ece0">
              ${bodyHtml}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}
