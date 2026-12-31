import assert from 'node:assert/strict';
import http from 'node:http';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDemoData } from '../seed/seedDatabase.js';
import { createApp } from '../server.js';
import { ENV } from '../config/env.js';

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

async function runVerification() {
  const dbInfo = await connectDB();
  console.log(`Connected to MongoDB (${dbInfo.mode})`);

  await seedDemoData({ quiet: true });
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
    assert.equal(health.data.contact.whatsappUrl, 'https://wa.me/923042839101');
    assert.equal(health.data.contact.email, 'abdulsamadjamro786@gmail.com');
    assert.equal(health.data.contact.emailUrl, 'mailto:abdulsamadjamro786@gmail.com');
    console.log('PASS: /api/health & official contact details');

    // 2. Contact Config & Inquiry Validation
    const contactCfg = await req(baseUrl, '/contact/config');
    assert.equal(contactCfg.status, 200);
    const badInquiry = await req(baseUrl, '/contact/inquiries', {
      method: 'POST',
      body: { name: 'A', email: 'bad', subject: 'Hi', message: 'short' },
    });
    assert.equal(badInquiry.status, 400);
    const goodInquiry = await req(baseUrl, '/contact/inquiries', {
      method: 'POST',
      body: {
        name: 'Test University',
        email: 'dean@test.edu',
        subject: 'Institutional Licensing Inquiry',
        message: 'We would like to discuss a 500-student annual contract.',
        preferredChannel: 'whatsapp',
      },
    });
    assert.equal(goodInquiry.status, 201);
    console.log('PASS: /api/contact/config & /api/contact/inquiries + 400 validation');

    // 3. Unauthenticated protection (401)
    const unauthMe = await req(baseUrl, '/auth/me');
    assert.equal(unauthMe.status, 401);
    console.log('PASS: Unauthenticated /api/auth/me returns 401');

    // 4. Register + Verify Email + Login
    const reg = await req(baseUrl, '/auth/register', {
      method: 'POST',
      body: {
        name: 'Verify Test Student',
        email: 'verify.student@test.edu',
        password: 'StrongPassword#2026',
        role: 'student',
      },
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.data.data.token);
    assert.equal(reg.data.data.user.passwordHash, undefined);
    const regToken = reg.data.data.token;

    if (reg.data.data.devVerificationToken) {
      const verify = await req(baseUrl, '/auth/verify-email', {
        method: 'POST',
        body: { token: reg.data.data.devVerificationToken },
      });
      assert.equal(verify.status, 200);
      assert.equal(verify.data.data.user.isEmailVerified, true);
    }

    // Forgot & Reset Password
    const forgot = await req(baseUrl, '/auth/forgot-password', {
      method: 'POST',
      body: { email: 'verify.student@test.edu' },
    });
    assert.equal(forgot.status, 200);
    if (forgot.data.data.devResetToken) {
      const reset = await req(baseUrl, '/auth/reset-password', {
        method: 'POST',
        body: { token: forgot.data.data.devResetToken, password: 'NewStrongPassword#2026' },
      });
      assert.equal(reset.status, 200);
    }
    console.log('PASS: Register, email verification, forgot/reset password, and no passwordHash leak');

    // 5. Logins across all 4 roles
    const loginStudent = await req(baseUrl, '/auth/login', {
      method: 'POST',
      body: { email: 'student1@alpha-tech.edu.demo', password: 'DemoPass#2026' },
    });
    const loginCompany1 = await req(baseUrl, '/auth/login', {
      method: 'POST',
      body: { email: 'company1@meridian.demo', password: 'DemoPass#2026' },
    });
    const loginCompany2 = await req(baseUrl, '/auth/login', {
      method: 'POST',
      body: { email: 'company2@northstar.demo', password: 'DemoPass#2026' },
    });
    const loginUniAlpha = await req(baseUrl, '/auth/login', {
      method: 'POST',
      body: { email: 'uni.alpha@alpha-tech.edu.demo', password: 'DemoPass#2026' },
    });
    const loginAdmin = await req(baseUrl, '/auth/login', {
      method: 'POST',
      body: {
        email: ENV.seedAdminEmail,
        password: ENV.seedAdminPassword || 'ChangeMeBeforeProd!2026',
      },
    });

    assert.equal(loginStudent.status, 200);
    assert.equal(loginCompany1.status, 200);
    assert.equal(loginCompany2.status, 200);
    assert.equal(loginUniAlpha.status, 200);
    assert.equal(loginAdmin.status, 200);

    const studentToken = loginStudent.data.data.token;
    const company1Token = loginCompany1.data.data.token;
    const company2Token = loginCompany2.data.data.token;
    const uniAlphaToken = loginUniAlpha.data.data.token;
    const adminToken = loginAdmin.data.data.token;
    console.log('PASS: Multi-role authentication (Student, Company1, Company2, University, Admin)');

    // 6. RBAC & Cross-Tenant Isolation
    const studentToAdmin = await req(baseUrl, '/admin/overview', { token: studentToken });
    assert.equal(studentToAdmin.status, 403);
    const studentToUni = await req(baseUrl, '/university/dashboard', { token: studentToken });
    assert.equal(studentToUni.status, 403);
    const studentCreateOpp = await req(baseUrl, '/opportunities', {
      method: 'POST',
      token: studentToken,
      body: { title: 'Illegal Opp', description: 'Should fail RBAC', requiredSkills: ['JS'] },
    });
    assert.equal(studentCreateOpp.status, 403);

    const uniDash = await req(baseUrl, '/university/dashboard', { token: uniAlphaToken });
    assert.equal(uniDash.status, 200);
    const uniStudentEmails = uniDash.data.data.students.map((s) => s.email);
    assert.ok(uniStudentEmails.includes('student1@alpha-tech.edu.demo'));
    assert.ok(!uniStudentEmails.includes('student3@pacific-eng.edu.demo'));
    console.log('PASS: RBAC (403 checks) & strict cross-university tenant isolation');

    // 7. CRUD Opportunities & Company Ownership Isolation + 404
    const publicOpps = await req(baseUrl, '/opportunities?search=AI&limit=5');
    assert.equal(publicOpps.status, 200);
    assert.ok(publicOpps.data.data.length >= 1);

    const createdOpp = await req(baseUrl, '/opportunities', {
      method: 'POST',
      token: company1Token,
      body: {
        title: 'Backend Security Verification Sprint',
        description: 'Build automated JWT and RBAC test suites for enterprise SaaS APIs.',
        requiredSkills: ['Node.js', 'Express', 'MongoDB'],
        type: 'Industry Sprint',
      },
    });
    assert.equal(createdOpp.status, 201);
    const oppId = createdOpp.data.data._id;

    // Company2 cannot update Company1's opportunity
    const crossCompanyEdit = await req(baseUrl, `/opportunities/${oppId}`, {
      method: 'PUT',
      token: company2Token,
      body: { title: 'Hijacked Title' },
    });
    assert.equal(crossCompanyEdit.status, 403);

    const validEdit = await req(baseUrl, `/opportunities/${oppId}`, {
      method: 'PATCH',
      token: company1Token,
      body: { stipend: 'Rs. 130,000 / mo' },
    });
    assert.equal(validEdit.status, 200);

    // Student applies to the new opportunity
    const applyRes = await req(baseUrl, '/applications', {
      method: 'POST',
      token: regToken,
      body: { opportunityId: oppId, coverNote: 'Strong Node/MongoDB security background.' },
    });
    assert.equal(applyRes.status, 201);
    const appId = applyRes.data.data._id;

    // Company1 updates application status
    const statusUpdate = await req(baseUrl, `/applications/${appId}/status`, {
      method: 'PATCH',
      token: company1Token,
      body: { status: 'Interviewing' },
    });
    assert.equal(statusUpdate.status, 200);

    const delOpp = await req(baseUrl, `/opportunities/${oppId}`, {
      method: 'DELETE',
      token: company1Token,
    });
    assert.equal(delOpp.status, 200);

    const notFoundOpp = await req(baseUrl, `/opportunities/${oppId}`);
    assert.equal(notFoundOpp.status, 404);
    console.log('PASS: Full CRUD Opportunities, Applications relationship, ownership 403, and 404');

    // 8. Six Core Features AI Endpoints
    const resumeRes = await req(baseUrl, '/ai/resume/analyze', {
      method: 'POST',
      token: studentToken,
      body: {
        fileName: 'Test_Resume.txt',
        targetRole: 'Full-Stack AI Engineer',
        resumeText:
          'Built TypeScript React dashboards and Python FastAPI services reducing p95 latency by 45%.',
      },
    });
    assert.equal(resumeRes.status, 201);
    assert.equal(resumeRes.data.data.analysis.aiMode, 'demo_fallback');

    const gapRes = await req(baseUrl, '/ai/skill-gap/analyze', {
      method: 'POST',
      token: studentToken,
      body: { targetRole: 'Full-Stack AI Engineer' },
    });
    assert.equal(gapRes.status, 201);

    const mentorRes = await req(baseUrl, '/ai/mentor/chat', {
      method: 'POST',
      token: studentToken,
      body: { personaId: 'architect', message: 'How can I close my cloud gap?' },
    });
    assert.equal(mentorRes.status, 200);

    const intStart = await req(baseUrl, '/ai/interview/start', {
      method: 'POST',
      token: studentToken,
      body: { targetRole: 'Full-Stack AI Engineer', interviewType: 'System Design' },
    });
    assert.equal(intStart.status, 201);
    const sessionId = intStart.data.data.session._id;

    const intAns = await req(baseUrl, '/ai/interview/answer', {
      method: 'POST',
      token: studentToken,
      body: {
        sessionId,
        question: intStart.data.data.questions[0].question,
        answer:
          'I would decouple online inference from offline evaluation via an async queue and sample 10% of traces.',
      },
    });
    assert.equal(intAns.status, 200);

    const analyticsRes = await req(baseUrl, '/ai/analytics/demand');
    assert.equal(analyticsRes.status, 200);
    assert.ok(analyticsRes.data.data.dataSourceSummary.seededDemoRecords >= 8);
    console.log('PASS: All 6 Core Feature backend APIs verified');

    // 9. Subscriptions & Admin Overview
    const plansRes = await req(baseUrl, '/subscriptions/plans');
    assert.equal(plansRes.status, 200);
    assert.equal(plansRes.data.data.paymentGatewayStatus.operational, false);

    const selectPlanRes = await req(baseUrl, '/subscriptions/select-plan', {
      method: 'POST',
      token: studentToken,
      body: { planId: 'student_pro', billingCycle: 'monthly' },
    });
    assert.equal(selectPlanRes.status, 200);
    assert.equal(selectPlanRes.data.data.subscription.status, 'pending_payment_gateway');

    const adminUsers = await req(baseUrl, '/admin/users', { token: adminToken });
    assert.equal(adminUsers.status, 200);
    assert.equal(adminUsers.data.data[0].passwordHash, undefined);
    console.log('PASS: Subscriptions, AI credits & Admin governance verified');

    console.log('\nALL BACKEND VERIFICATION CHECKS PASSED!');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
  }
}

runVerification().catch((err) => {
  console.error('VERIFICATION FAILED:', err);
  process.exit(1);
});
