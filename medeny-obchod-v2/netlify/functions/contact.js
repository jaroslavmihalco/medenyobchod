/**
 * Netlify Function – Kontaktný formulár
 * Medený Obchod – Jaroslav Mihalco
 *
 * Čo robí:
 *  1. Prijme dáta z formulára
 *  2. Vygeneruje sekvenčné číslo objednávky (RRRR-XXXX) cez Netlify Blobs
 *  3. Odošle notifikáciu majiteľovi (SMTP)
 *  4. Odošle automatickú odpoveď zákazníkovi s číslom (ak zadal e-mail)
 *  5. Presmeruje na stránku s potvrdením
 *
 * Požadované ENV premenné v Netlify → Site settings → Environment variables:
 *   SMTP_HOST    – napr. smtp.gmail.com
 *   SMTP_PORT    – napr. 587
 *   SMTP_SECURE  – false (pre TLS/STARTTLS), true (pre SSL port 465)
 *   SMTP_USER    – váš e-mail pre odosielanie, napr. medenyobchod@gmail.com
 *   SMTP_PASS    – App Password z Gmail (nie vaše heslo k Google účtu!)
 *   OWNER_EMAIL  – kam chodia notifikácie, napr. mihalco1@azet.sk
 */

const nodemailer = require('nodemailer');

// ─────────────────────────────────────────────
// Sekvenčné číslovanie cez Netlify Blobs
// ─────────────────────────────────────────────
async function getNextOrderNumber() {
  const currentYear = new Date().getFullYear();
  try {
    const { getStore } = require('@netlify/blobs');
    const store = getStore({ name: 'orders', consistency: 'strong' });
    const key = 'counter';

    let count = 1;
    try {
      const raw = await store.get(key);
      if (raw) {
        const data = JSON.parse(raw);
        count = (data.year === currentYear) ? (data.count || 0) + 1 : 1;
      }
    } catch (_) {
      count = 1;
    }

    await store.set(key, JSON.stringify({ year: currentYear, count }));
    return `${currentYear}-${String(count).padStart(4, '0')}`;
  } catch (e) {
    // Fallback – unikátne číslo aj bez Blobs (napr. pri lokálnom testovaní)
    console.warn('Blobs nedostupné, používam fallback:', e.message);
    const now = Date.now();
    return `${currentYear}-${String(now).slice(-4)}`;
  }
}

// ─────────────────────────────────────────────
// HTML šablóna – notifikácia pre majiteľa
// ─────────────────────────────────────────────
function ownerEmailHtml({ orderNumber, dateStr, meno, priezvisko, email, telefon, adresa, typ, hrubka, izolacia, vaha, poznamka }) {
  const drotRows = (typ === 'Medený drôt' && (hrubka || izolacia || vaha)) ? `
    <tr><td colspan="2" style="background:#fdf8f3;padding:10px 16px;font-weight:700;color:#b87333;font-size:13px;text-transform:uppercase;letter-spacing:.05em;border-top:1px solid #f0ebe1;">Detail objednávky drôtu</td></tr>
    ${hrubka ? `<tr><td style="padding:10px 16px;color:#888;font-size:14px;border-top:1px solid #f5f0ea;width:130px;">Hrúbka</td><td style="padding:10px 16px;font-size:14px;">${hrubka} mm</td></tr>` : ''}
    ${izolacia ? `<tr><td style="padding:10px 16px;color:#888;font-size:14px;border-top:1px solid #f5f0ea;">Trieda izolácie</td><td style="padding:10px 16px;font-size:14px;">${izolacia}</td></tr>` : ''}
    ${vaha ? `<tr><td style="padding:10px 16px;color:#888;font-size:14px;border-top:1px solid #f5f0ea;">Hmotnosť</td><td style="padding:10px 16px;font-size:14px;">${vaha} kg</td></tr>` : ''}
  ` : '';

  return `<!DOCTYPE html><html lang="sk"><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f0ebe1;font-family:Arial,Helvetica,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f0ebe1;padding:40px 16px;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.12);">
  <tr><td style="background:linear-gradient(135deg,#1a1208 0%,#2e1f0e 50%,#c47a3a 100%);padding:28px 36px;text-align:center;">
    <div style="color:#c47a3a;font-size:26px;font-weight:bold;font-family:Georgia,serif;">⬡ Medený Obchod</div>
    <div style="color:rgba(255,255,255,.65);font-size:13px;margin-top:6px;">Jaroslav Mihalco – Obchod &amp; Servis</div>
  </td></tr>
  <tr><td style="background:#c47a3a;padding:14px 36px;text-align:center;">
    <span style="color:#fff;font-size:17px;font-weight:700;letter-spacing:.06em;">NOVÁ SPRÁVA &nbsp;·&nbsp; č. ${orderNumber}</span>
    <span style="display:block;color:rgba(255,255,255,.7);font-size:12px;margin-top:3px;">${dateStr}</span>
  </td></tr>
  <tr><td style="padding:32px 36px;">
    <h2 style="color:#1a1208;margin:0 0 20px;font-size:18px;">Kontaktný formulár – nová správa</h2>
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e8e0d5;border-radius:8px;overflow:hidden;font-size:14px;">
      <tr><td colspan="2" style="background:#fdf8f3;padding:10px 16px;font-weight:700;color:#5a3a1a;font-size:13px;text-transform:uppercase;letter-spacing:.05em;">Kontaktné údaje zákazníka</td></tr>
      <tr><td style="padding:10px 16px;color:#888;width:130px;border-top:1px solid #f5f0ea;">Meno</td><td style="padding:10px 16px;font-weight:600;">${meno} ${priezvisko}</td></tr>
      <tr style="background:#fafafa;"><td style="padding:10px 16px;color:#888;border-top:1px solid #f5f0ea;">Telefón</td><td style="padding:10px 16px;"><a href="tel:${telefon}" style="color:#c47a3a;font-weight:600;">${telefon}</a></td></tr>
      <tr><td style="padding:10px 16px;color:#888;border-top:1px solid #f5f0ea;">E-mail</td><td style="padding:10px 16px;">${email ? `<a href="mailto:${email}" style="color:#c47a3a;">${email}</a>` : '<span style="color:#bbb;">neuvedený</span>'}</td></tr>
      <tr style="background:#fafafa;"><td style="padding:10px 16px;color:#888;border-top:1px solid #f5f0ea;">Adresa</td><td style="padding:10px 16px;">${adresa}</td></tr>
      <tr style="background:#fff8f0;"><td style="padding:10px 16px;color:#888;border-top:1px solid #f5f0ea;font-weight:600;">Typ dopytu</td><td style="padding:10px 16px;font-weight:700;color:#c47a3a;">${typ}</td></tr>
      ${drotRows}
      ${poznamka ? `<tr><td style="padding:10px 16px;color:#888;border-top:1px solid #f5f0ea;vertical-align:top;">Poznámka</td><td style="padding:10px 16px;white-space:pre-wrap;">${poznamka}</td></tr>` : ''}
    </table>
    <div style="margin-top:20px;padding:14px 16px;background:#f5e8d8;border-left:4px solid #c47a3a;border-radius:4px;font-size:13px;">
      <strong style="color:#a5622a;">Rýchla odpoveď:</strong>&nbsp;
      ${email ? `<a href="mailto:${email}" style="color:#c47a3a;">${email}</a> &nbsp;·&nbsp; ` : ''}
      <a href="tel:${telefon}" style="color:#c47a3a;">${telefon}</a>
    </div>
  </td></tr>
  <tr><td style="background:#1a1208;padding:20px 36px;text-align:center;">
    <p style="color:rgba(255,255,255,.4);font-size:11px;margin:0;">Medený Obchod · Centrálna 423, 089 01 Svidník · Automaticky vygenerované systémom medenyobchod.sk</p>
  </td></tr>
</table>
</td></tr>
</table>
</body></html>`;
}

// ─────────────────────────────────────────────
// HTML šablóna – automatická odpoveď zákazníkovi
// ─────────────────────────────────────────────
function customerEmailHtml({ orderNumber, dateStr, meno, typ, hrubka, vaha }) {
  const detail = typ === 'Medený drôt' && (hrubka || vaha)
    ? `<br><small style="color:#aaa;">Hrúbka: ${hrubka || '—'} mm · Hmotnosť: ${vaha || '—'} kg</small>`
    : '';

  return `<!DOCTYPE html><html lang="sk"><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f0ebe1;font-family:Arial,Helvetica,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f0ebe1;padding:40px 16px;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.12);">
  <tr><td style="background:linear-gradient(135deg,#1a1208 0%,#2e1f0e 50%,#c47a3a 100%);padding:28px 36px;text-align:center;">
    <div style="color:#c47a3a;font-size:26px;font-weight:bold;font-family:Georgia,serif;">⬡ Medený Obchod</div>
    <div style="color:rgba(255,255,255,.65);font-size:13px;margin-top:6px;">Jaroslav Mihalco – Obchod &amp; Servis</div>
  </td></tr>
  <tr><td style="padding:36px 36px 28px;">
    <h2 style="color:#1a1208;margin:0 0 6px;font-size:21px;font-family:Georgia,serif;">Vaša správa bola prijatá ✓</h2>
    <p style="color:#888;margin:0 0 28px;font-size:14px;">Ďakujeme, ${meno}. Ozveme sa vám čoskoro.</p>

    <div style="background:linear-gradient(135deg,#f5e8d8,#fdf8f3);border:2px solid #c47a3a;border-radius:12px;padding:28px;text-align:center;margin-bottom:28px;">
      <p style="color:#888;font-size:12px;text-transform:uppercase;letter-spacing:.12em;margin:0 0 8px;">Číslo vašej požiadavky</p>
      <div style="color:#c47a3a;font-size:38px;font-weight:700;font-family:Georgia,serif;letter-spacing:.04em;">${orderNumber}</div>
      <p style="color:#bbb;font-size:12px;margin:6px 0 0;">${dateStr}</p>
    </div>

    <p style="color:#444;line-height:1.75;margin:0 0 12px;font-size:14px;">
      Vaša požiadavka <strong>(${typ}${detail})</strong> bola <strong>úspešne zaevidovaná</strong>
      a budeme vás kontaktovať do <strong>24 hodín</strong> (zvyčajne oveľa skôr).
    </p>
    <p style="color:#444;line-height:1.75;margin:0 0 24px;font-size:14px;">
      Toto číslo si prosím poznačte – môžete ho uviesť pri prípadnej reklamácii alebo ďalšej komunikácii.
    </p>

    <table cellpadding="0" cellspacing="0">
      <tr>
        <td style="padding-right:10px;">
          <a href="tel:+421905431995" style="display:inline-block;background:#c47a3a;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">📞 +421 905 431 995</a>
        </td>
        <td>
          <a href="mailto:mihalco1@azet.sk" style="display:inline-block;background:#1a1208;color:#c47a3a;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">✉ mihalco1@azet.sk</a>
        </td>
      </tr>
    </table>
  </td></tr>
  <tr><td style="background:#fdf8f3;padding:16px 36px;border-top:1px solid #e8e0d5;">
    <p style="color:#bbb;font-size:12px;margin:0;">Po–Pi: 8:00–16:00 · So: po dohode · Centrálna 423, 089 01 Svidník</p>
  </td></tr>
  <tr><td style="background:#1a1208;padding:20px 36px;text-align:center;">
    <p style="color:rgba(255,255,255,.35);font-size:11px;margin:0;">
      Táto správa bola odoslaná automaticky po odoslaní formulára na medenyobchod.sk.<br>
      Ak ste formulár nevyplnili vy, kontaktujte nás na mihalco1@azet.sk.
    </p>
  </td></tr>
</table>
</td></tr>
</table>
</body></html>`;
}

// ─────────────────────────────────────────────
// Hlavný handler
// ─────────────────────────────────────────────
exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  // Parsovanie formulárových dát
  const p = new URLSearchParams(event.body || '');
  const meno       = p.get('meno')       || '';
  const priezvisko = p.get('priezvisko') || '';
  const email      = (p.get('email')     || '').trim();
  const telefon    = p.get('telefon')    || '';
  const adresa     = p.get('adresa')     || '';
  const typ        = p.get('typ')        || '';
  const hrubka     = p.get('hrubka')     || '';
  const izolacia   = p.get('izolacia')   || '';
  const vaha       = p.get('vaha')       || '';
  const poznamka   = p.get('poznamka')   || '';

  // Vygenerovanie čísla objednávky
  const orderNumber = await getNextOrderNumber();
  const dateStr = new Date().toLocaleString('sk-SK', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
    timeZone: 'Europe/Bratislava'
  });

  // SMTP transporter
  const transporter = nodemailer.createTransport({
    host:   process.env.SMTP_HOST   || 'smtp.gmail.com',
    port:   parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  const ctx = { orderNumber, dateStr, meno, priezvisko, email, telefon, adresa, typ, hrubka, izolacia, vaha, poznamka };

  // Notifikácia majiteľovi
  try {
    await transporter.sendMail({
      from:    `"Medený Obchod WEB" <${process.env.SMTP_USER}>`,
      to:      process.env.OWNER_EMAIL || 'mihalco1@azet.sk',
      subject: `[${orderNumber}] ${typ} – ${meno} ${priezvisko} (${telefon})`,
      html:    ownerEmailHtml(ctx)
    });
  } catch (e) {
    console.error('Chyba pri odosielaní notifikácie majiteľovi:', e.message);
  }

  // Automatická odpoveď zákazníkovi (len ak zadal e-mail)
  if (email) {
    try {
      await transporter.sendMail({
        from:    `"Medený Obchod" <${process.env.SMTP_USER}>`,
        to:      email,
        subject: `Vaša požiadavka č. ${orderNumber} bola zaevidovaná – Medený Obchod`,
        html:    customerEmailHtml(ctx)
      });
    } catch (e) {
      console.error('Chyba pri odosielaní auto-odpovede zákazníkovi:', e.message);
    }
  }

  // Presmerovanie na potvrdenie
  return {
    statusCode: 302,
    headers: { Location: `/?sent=1&order=${encodeURIComponent(orderNumber)}` },
    body: ''
  };
};
