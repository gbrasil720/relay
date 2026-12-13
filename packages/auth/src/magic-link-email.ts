const INK = "#16181D";
const BODY = "#2E3138";
const FOOTER = "#8A8D96";
const LINE = "#E8E6E0";
const FONT = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";

export function magicLinkEmail({
  url,
  siteUrl,
}: {
  url: string;
  siteUrl: string;
}) {
  const subject = "Seu link de acesso à Relay";
  const href = url.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  const html = `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#F3F1EC">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">Use o link para entrar. Ele vale por 15 minutos.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F3F1EC">
<tr><td align="center" style="padding:14px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#FFFFFF;border-radius:12px">
<tr><td style="padding:28px 30px;font-family:${FONT};font-size:15px;line-height:1.55;color:${BODY}">
<div style="font-weight:700;font-size:19px;letter-spacing:-0.04em;color:${INK}"><img src="${siteUrl}/email-mascot.png" width="32" height="24" alt="" style="vertical-align:-5px;margin-right:10px;border:0">Relay</div>
<h1 style="margin:18px 0 0;font-weight:600;font-size:28px;line-height:1.1;letter-spacing:-0.04em;color:${INK}">Entre na Relay.</h1>
<p style="margin:18px 0 0">Use o botão abaixo para entrar. O link vale por <strong>15 minutos</strong> e funciona uma vez.</p>
<p style="margin:18px 0 0"><a href="${href}" style="display:inline-block;background:${INK};color:#FFFFFF;font-weight:700;font-size:15px;padding:13px 20px;border-radius:10px;text-decoration:none">Entrar na Relay</a></p>
<p style="margin:18px 0 0;font-size:13px;color:${FOOTER}">Se o botão não abrir, copie este endereço no navegador:<br><a href="${href}" style="color:${FOOTER};word-break:break-all">${href}</a></p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px"><tr><td style="padding-top:16px;border-top:1px solid ${LINE};font-size:12px;line-height:1.5;color:${FOOTER}">
Não pediu este link? Pode ignorar este email; ninguém entra sem ele.<br>
Relay · Brasil · <a href="${siteUrl}/privacidade" style="color:${FOOTER}">Privacidade</a>
</td></tr></table>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
  return { subject, html };
}
