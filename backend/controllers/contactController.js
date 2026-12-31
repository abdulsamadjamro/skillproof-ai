import { ContactInquiry } from '../models/ContactInquiry.js';
import { OFFICIAL_CONTACT } from '../config/contact.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function getOfficialContactConfig(_req, res) {
  return sendSuccess(res, 200, OFFICIAL_CONTACT, 'Official SkillProof AI contact details.');
}

export async function submitContactInquiry(req, res, next) {
  try {
    const { name, email, organization = '', subject, message, preferredChannel = 'web_form' } = req.body;
    const inquiry = await ContactInquiry.create({
      name,
      email,
      organization,
      subject,
      message,
      preferredChannel,
      userId: req.user?._id || null,
    });

    return sendSuccess(
      res,
      201,
      {
        inquiry,
        officialContact: OFFICIAL_CONTACT,
        dispatchNotice:
          'Inquiry saved in database. Direct WhatsApp or email outreach requires configured transport credentials and user action.',
      },
      'Support inquiry recorded successfully.'
    );
  } catch (err) {
    return next(err);
  }
}

export async function listContactInquiries(_req, res, next) {
  try {
    const inquiries = await ContactInquiry.find().sort({ createdAt: -1 }).limit(100);
    return sendSuccess(res, 200, inquiries);
  } catch (err) {
    return next(err);
  }
}
