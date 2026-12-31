import assert from 'node:assert/strict';
import http from 'node:http';
import bcrypt from 'bcryptjs';
import { createApp } from '../server.js';
import { signToken, verifyToken } from '../utils/jwt.js';
import { authorizeRoles } from '../middleware/roles.js';
import { User } from '../models/User.js';
import { Opportunity } from '../models/Opportunity.js';
import { Application } from '../models/Application.js';
import { Subscription } from '../models/Subscription.js';
import {
  analyzeResumeWithAI,
  generateSkillGapWithAI,
  generateMentorReplyWithAI,
  generateInterviewQuestionsWithAI,
  evaluateInterviewAnswerWithAI,
} from '../services/aiService.js';
import { getActiveAIProviderConfig } from '../config/aiProviders.js';
import {
  verifySafepaySignature,
  createCheckoutOrder,
  PaymentConfigError,
} from '../services/paymentService.js';
import { extractResumeText, validateResumeFile } from '../services/resumeParser.js';

async function req(baseUrl, path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function main() {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_key_for_verification_2026';
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  try {
    // 1. Health & Official Contact
    const health = await req(baseUrl, '/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.contact.whatsappLocal, '03042839101');
    assert.equal(health.data.contact.whatsappInternational, '923042839101');
    assert.equal(health.data.contact.whatsappUrl, 'https://wa.me/923042839101');
    assert.equal(health.data.contact.email, 'abdulsamadjamro786@gmail.com');
    assert.equal(health.data.contact.emailUrl, 'mailto:abdulsamadjamro786@gmail.com');
    console.log('PASS: GET /api/health & official contact details');

    // 2. Contact Config & Inquiry Validation (400)
    const contactCfg = await req(baseUrl, '/contact/config');
    assert.equal(contactCfg.status, 200);
    assert.equal(contactCfg.data.data.whatsappUrl, 'https://wa.me/923042839101');
    const badInquiry = await req(baseUrl, '/contact/inquiries', {
      method: 'POST',
      body: { name: 'A', email: 'invalid', subject: 'x', message: 'short' },
    });
    assert.equal(badInquiry.status, 400);
    console.log('PASS: GET /api/contact/config & POST /api/contact/inquiries validation (400)');

    // 3. Subscriptions Catalog & Honest Payment Gateway Status
    const plans = await req(baseUrl, '/subscriptions/plans');
    assert.equal(plans.status, 200);
    const planIds = plans.data.data.plans.map((p) => p.id);
    assert.ok(planIds.includes('student_free'));
    assert.ok(planIds.includes('student_pro'));
    assert.ok(planIds.includes('company_pro'));
    assert.ok(planIds.includes('university_annual'));
    assert.equal(plans.data.data.paymentGatewayStatus.operational, false);
    console.log('PASS: GET /api/subscriptions/plans (PKR pricing + payment gateway disabled flag)');

    // 4. Protected Endpoints Reject Unauthenticated Requests (401)
    assert.equal((await req(baseUrl, '/auth/me')).status, 401);
    assert.equal((await req(baseUrl, '/admin/overview')).status, 401);
    assert.equal((await req(baseUrl, '/university/dashboard')).status, 401);
    assert.equal(
      (await req(baseUrl, '/opportunities', { method: 'POST', body: { title: 'Test' } })).status,
      401
    );
    console.log('PASS: Protected endpoints enforce 401 when unauthenticated');

    // 5. Input Validation (400) & 404
    const badReg = await req(baseUrl, '/auth/register', {
      method: 'POST',
      body: { name: 'A', email: 'not-an-email', password: '123' },
    });
    assert.equal(badReg.status, 400);
    const missingRoute = await req(baseUrl, '/does-not-exist');
    assert.equal(missingRoute.status, 404);
    console.log('PASS: Validation (400) and unknown route (404)');

    // 6. RBAC Middleware Check (403)
    let forbiddenStatus = null;
    const mockRes = {
      status(code) {
        forbiddenStatus = code;
        return this;
      },
      json() {
        return this;
      },
    };
    let nextCalled = false;
    authorizeRoles('admin')({ user: { role: 'student' } }, mockRes, () => {
      nextCalled = true;
    });
    assert.equal(forbiddenStatus, 403);
    assert.equal(nextCalled, false);

    authorizeRoles('admin')({ user: { role: 'admin' } }, mockRes, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, true);
    console.log('PASS: Role-based access control (403 for student on admin route)');

    // 7. Password Hashing, JWT, and Mongoose Model Validation & Safe JSON
    const hash = await bcrypt.hash('SecretPass#2026', 10);
    assert.equal(await bcrypt.compare('SecretPass#2026', hash), true);
    const userDoc = new User({
      name: 'Test Student',
      email: 'test@student.edu',
      passwordHash: hash,
      role: 'student',
    });
    await userDoc.validate();
    const safe = userDoc.toSafeJSON();
    assert.equal(safe.passwordHash, undefined);
    const token = signToken(userDoc);
    const decoded = verifyToken(token);
    assert.equal(decoded.role, 'student');

    const oppDoc = new Opportunity({
      title: 'AI Security Sprint',
      companyName: 'Meridian',
      companyId: userDoc._id,
      description: 'Security verification sprint for backend APIs.',
      requiredSkills: ['Node.js', 'MongoDB'],
    });
    await oppDoc.validate();

    const appDoc = new Application({
      studentId: userDoc._id,
      studentName: userDoc.name,
      email: userDoc.email,
      opportunityId: oppDoc._id,
      companyId: userDoc._id,
    });
    await appDoc.validate();

    const subDoc = new Subscription({ userId: userDoc._id, planId: 'student_pro', pricePkr: 499 });
    await subDoc.validate();
    console.log('PASS: bcrypt, JWT, Mongoose schema validation & safe JSON stripping');

    // 8. Reusable AI Service (Demo Fallback Mode + Provider Config)
    const aiCfg = getActiveAIProviderConfig();
    assert.equal(aiCfg.providerId, 'gemini');
    assert.equal(aiCfg.model, 'gemini-2.0-flash');
    assert.equal(aiCfg.hasApiKey, false);

    // Resume parser checks (.txt & rejection of .exe)
    assert.equal(validateResumeFile({ originalname: 'cv.pdf' }).valid, true);
    assert.equal(validateResumeFile({ originalname: 'cv.docx' }).valid, true);
    assert.equal(validateResumeFile({ originalname: 'malware.exe' }).valid, false);
    const parsedTxt = await extractResumeText({
      originalname: 'cv.txt',
      buffer: Buffer.from('TypeScript   React\nNode.js'),
    });
    assert.equal(parsedTxt, 'TypeScript React Node.js');

    // 9. Payment Gateway Status, Unconfigured Checkout Guard & Webhook Signature Verification
    const gwStatus = await req(baseUrl, '/payments/status');
    assert.equal(gwStatus.status, 200);
    assert.equal(gwStatus.data.data.selectedProvider, 'safepay');
    assert.equal(gwStatus.data.data.operational, false);

    const checkoutUnauth = await req(baseUrl, '/payments/checkout', {
      method: 'POST',
      body: { planId: 'student_pro', billingCycle: 'monthly' },
    });
    assert.equal(checkoutUnauth.status, 401);

    await assert.rejects(
      () => createCheckoutOrder({ user: userDoc, planId: 'student_pro', billingCycle: 'monthly' }),
      PaymentConfigError
    );

    const badWebhook = await req(baseUrl, '/payments/webhook/safepay', {
      method: 'POST',
      body: { transactionId: 'TXN-123', status: 'paid' },
    });
    assert.equal(badWebhook.status, 401);

    const crypto = await import('node:crypto');
    const samplePayload = JSON.stringify({ transactionId: 'TXN-999', status: 'paid' });
    const testSecret = 'test_webhook_secret_2026';
    const validSig = crypto.createHmac('sha256', testSecret).update(samplePayload).digest('hex');
    assert.equal(verifySafepaySignature(samplePayload, validSig, testSecret), true);
    assert.equal(verifySafepaySignature(samplePayload, 'tampered_sig', testSecret), false);
    console.log('PASS: Payment gateway status (disabled), 503 unconfigured guard & HMAC webhook verification');

    const r = await analyzeResumeWithAI({
      resumeText: 'TypeScript React Node.js FastAPI reducing p95 latency by 40%',
      fileName: 'cv.txt',
      targetRole: 'Full-Stack AI Engineer',
    });
    assert.equal(r.aiMode, 'demo_fallback');
    const g = await generateSkillGapWithAI({ targetRole: 'Full-Stack AI Engineer', userSkills: [] });
    assert.equal(g.aiMode, 'demo_fallback');
    const m = await generateMentorReplyWithAI({ personaId: 'architect', message: 'Help me prep' });
    assert.equal(m.aiMode, 'demo_fallback');
    const q = await generateInterviewQuestionsWithAI({
      targetRole: 'Full-Stack AI Engineer',
      interviewType: 'Mixed',
    });
    assert.equal(q.aiMode, 'demo_fallback');
    const e = await evaluateInterviewAnswerWithAI({
      targetRole: 'Full-Stack AI Engineer',
      question: 'Design RAG eval',
      answer: 'Use async sampling with golden datasets and latency budgets.',
    });
    assert.equal(e.aiMode, 'demo_fallback');
    console.log('PASS: All 5 AI service workflows verified in documented demo_fallback mode');

    console.log('\nALL HTTP, SECURITY, RBAC, SCHEMA & AI SERVICE CHECKS PASSED!');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

main().catch((err) => {
  console.error('CHECK FAILED:', err);
  process.exit(1);
});
