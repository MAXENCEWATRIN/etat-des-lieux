import type { SignatureRequestEmailData, SignatureConfirmationEmailData } from './email.interface';

export function generateSignatureRequestHtml(data: SignatureRequestEmailData): string {
  const dateStr = data.inspectionDate
    ? data.inspectionDate.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : 'Date non définie';

  const expiresStr = data.expiresAt.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Signature état des lieux</title>
  <style>
    body { font-family: Arial, sans-serif; color: #333; margin: 0; padding: 0; background: #f5f5f5; }
    .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .header { background: #1a56db; color: #fff; padding: 32px 40px; }
    .header h1 { margin: 0; font-size: 22px; font-weight: 700; }
    .body { padding: 32px 40px; }
    .address-box { background: #f0f4ff; border-left: 4px solid #1a56db; padding: 12px 16px; border-radius: 4px; margin: 16px 0; }
    .btn { display: inline-block; background: #1a56db; color: #fff; padding: 14px 32px; border-radius: 6px; text-decoration: none; font-weight: 700; font-size: 16px; margin: 24px 0; }
    .footer { padding: 24px 40px; background: #f9fafb; color: #6b7280; font-size: 13px; border-top: 1px solid #e5e7eb; }
    .expiry { color: #dc2626; font-weight: 600; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Signature de l'état des lieux</h1>
    </div>
    <div class="body">
      <p>Bonjour ${escapeHtml(data.signerName)},</p>
      <p>Vous êtes invité(e) à signer l'état des lieux pour le bien :</p>
      <div class="address-box">
        <strong>${escapeHtml(data.inspectionAddress)}</strong><br/>
        Date de l'état des lieux : ${dateStr}
      </div>
      <p>Cliquez sur le bouton ci-dessous pour accéder au document et apposer votre signature électronique :</p>
      <a href="${data.signaturePageUrl}" class="btn">Signer le document</a>
      <p>Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :<br/>
        <a href="${data.signaturePageUrl}">${data.signaturePageUrl}</a>
      </p>
      <p class="expiry">Ce lien expire le ${expiresStr}.</p>
    </div>
    <div class="footer">
      Si vous n'êtes pas concerné(e) par cet état des lieux, ignorez ce message.<br/>
      Ce message a été envoyé automatiquement, merci de ne pas y répondre.
    </div>
  </div>
</body>
</html>`;
}

export function generateSignatureConfirmationHtml(data: SignatureConfirmationEmailData): string {
  const signedAtStr = data.signedAt.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const pdfSection = data.signedPdfUrl
    ? `<p>Vous pouvez télécharger l'état des lieux signé en cliquant sur le lien suivant :<br/>
      <a href="${data.signedPdfUrl}">Télécharger le document signé</a></p>`
    : `<p>Une copie du document signé vous sera transmise dès que tous les signataires auront complété leur signature.</p>`;

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Confirmation de signature</title>
  <style>
    body { font-family: Arial, sans-serif; color: #333; margin: 0; padding: 0; background: #f5f5f5; }
    .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .header { background: #059669; color: #fff; padding: 32px 40px; }
    .header h1 { margin: 0; font-size: 22px; font-weight: 700; }
    .body { padding: 32px 40px; }
    .check { font-size: 48px; margin-bottom: 8px; }
    .address-box { background: #ecfdf5; border-left: 4px solid #059669; padding: 12px 16px; border-radius: 4px; margin: 16px 0; }
    .footer { padding: 24px 40px; background: #f9fafb; color: #6b7280; font-size: 13px; border-top: 1px solid #e5e7eb; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Signature confirmée</h1>
    </div>
    <div class="body">
      <div class="check">✓</div>
      <p>Bonjour ${escapeHtml(data.signerName)},</p>
      <p>Votre signature a bien été enregistrée le ${signedAtStr} pour l'état des lieux du bien :</p>
      <div class="address-box">
        <strong>${escapeHtml(data.inspectionAddress)}</strong>
      </div>
      ${pdfSection}
    </div>
    <div class="footer">
      Ce message a été envoyé automatiquement, merci de ne pas y répondre.
    </div>
  </div>
</body>
</html>`;
}

function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
