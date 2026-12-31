// Transactional email only. The API credential is never returned to clients or logged.
export const emailDeliveryConfigured = () => Boolean(process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim());
export async function sendAccountEmail({to, token, kind}) {
  if (!emailDeliveryConfigured()) return false;
  const verify = kind === 'verify';
  const subject = verify ? 'Verify your SkillProof AI account' : 'Reset your SkillProof AI password';
  const text = `Use this ${verify?'email verification':'password reset'} token in SkillProof AI:\n\n${token}\n\nIt expires in ${verify?'24 hours':'one hour'}. If you did not request this, ignore this message. Never share your token.`;
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: {Authorization:`Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type':'application/json'},
      body: JSON.stringify({from:process.env.EMAIL_FROM,to:[to],subject,text}), signal:AbortSignal.timeout(10000),
    });
    return response.ok;
  } catch { return false; }
}
