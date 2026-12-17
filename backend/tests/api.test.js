const assert = require('assert');
const fs = require('fs');
const path = require('path');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_smarthire_verification';
process.env.CLIENT_URL = 'http://localhost:5173';

const app = require('../app');
const { UPLOADS_DIR } = require('../middleware/uploadMiddleware');

const SAMPLE_PDF = Buffer.from(
  '%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n'
);

let mongod;

async function runTests() {
  let passed = 0;
  const test = async (name, fn) => {
    await fn();
    passed += 1;
    console.log(`  PASS: ${name}`);
  };

  try {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    console.log('Running SmartHire Backend Integration Tests...');

    const candidateAgent = request.agent(app);
    const recruiterAgent = request.agent(app);
    const otherRecruiterAgent = request.agent(app);

    let candidateId;
    let jobId;
    let applicationId;

    await test('Health check returns 200', async () => {
      const res = await request(app).get('/api/health');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
    });

    await test('Protected route rejects unauthenticated users', async () => {
      const res = await request(app).get('/api/auth/me');
      assert.strictEqual(res.status, 401);
    });

    await test('Candidate registration succeeds and omits password', async () => {
      const res = await candidateAgent.post('/api/auth/register').send({
        name: 'Alice Candidate',
        email: 'alice@example.com',
        password: 'password123',
        role: 'candidate',
      });
      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.body.data.user.role, 'candidate');
      assert.strictEqual(res.body.data.user.password, undefined);
      candidateId = res.body.data.user._id;
    });

    await test('Duplicate email registration is rejected with 409', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Duplicate',
        email: 'alice@example.com',
        password: 'password123',
        role: 'candidate',
      });
      assert.strictEqual(res.status, 409);
    });

    await test('Recruiter registration succeeds', async () => {
      const res = await recruiterAgent.post('/api/auth/register').send({
        name: 'Bob Recruiter',
        email: 'bob@acme.com',
        password: 'password123',
        role: 'recruiter',
        companyName: 'Acme Corp',
      });
      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.body.data.user.role, 'recruiter');
      assert.strictEqual(res.body.data.user.companyName, 'Acme Corp');
    });

    await test('Second recruiter registration for ownership checks', async () => {
      const res = await otherRecruiterAgent.post('/api/auth/register').send({
        name: 'Eve Recruiter',
        email: 'eve@other.com',
        password: 'password123',
        role: 'recruiter',
        companyName: 'Other Inc',
      });
      assert.strictEqual(res.status, 201);
    });

    await test('Login rejects invalid credentials', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'wrongpassword',
      });
      assert.strictEqual(res.status, 401);
    });

    await test('Login succeeds with valid credentials and persists cookie', async () => {
      const res = await candidateAgent.post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'password123',
      });
      assert.strictEqual(res.status, 200);
      const me = await candidateAgent.get('/api/auth/me');
      assert.strictEqual(me.status, 200);
      assert.strictEqual(me.body.data.user._id, candidateId);
    });

    await test('Candidate cannot create a job (403 role restriction)', async () => {
      const res = await candidateAgent.post('/api/jobs').send({
        title: 'Unauthorized Job',
        company: 'Hack Co',
        location: 'Remote',
        description: 'Should fail',
        employmentType: 'Full-time',
        experienceLevel: 'Entry-level',
      });
      assert.strictEqual(res.status, 403);
    });

    await test('Recruiter cannot access candidate dashboard (403)', async () => {
      const res = await recruiterAgent.get('/api/dashboard/candidate');
      assert.strictEqual(res.status, 403);
    });

    await test('Recruiter can create a job posting', async () => {
      const res = await recruiterAgent.post('/api/jobs').send({
        title: 'Full Stack Developer Intern',
        company: 'Acme Corp',
        location: 'Bengaluru, India',
        description: 'Build modern MERN applications with our product team.',
        requirements: ['React.js', 'Node.js', 'MongoDB'],
        responsibilities: ['Develop REST APIs', 'Build UI components'],
        salary: '$30,000 - $45,000',
        employmentType: 'Internship',
        experienceLevel: 'Entry-level',
        skills: ['React', 'Express', 'MongoDB'],
      });
      assert.strictEqual(res.status, 201);
      jobId = res.body.data.job._id;
    });

    await test('Another recruiter cannot edit or delete someone else job (403)', async () => {
      const editRes = await otherRecruiterAgent.put(`/api/jobs/${jobId}`).send({
        title: 'Hijacked Title',
      });
      assert.strictEqual(editRes.status, 403);

      const delRes = await otherRecruiterAgent.delete(`/api/jobs/${jobId}`);
      assert.strictEqual(delRes.status, 403);
    });

    await test('Candidate can update profile', async () => {
      const res = await candidateAgent.put('/api/users/profile').send({
        phone: '+91-9876543210',
        location: 'Bengaluru',
        skills: 'React, Node.js, MongoDB',
        bio: 'Final year CS student passionate about full-stack engineering.',
      });
      assert.strictEqual(res.status, 200);
      assert.deepStrictEqual(res.body.data.user.skills, ['React', 'Node.js', 'MongoDB']);
    });

    await test('Non-PDF resume upload is rejected', async () => {
      const res = await candidateAgent
        .post('/api/users/resume')
        .attach('resume', Buffer.from('plain text'), {
          filename: 'notes.txt',
          contentType: 'text/plain',
        });
      assert.strictEqual(res.status, 400);
    });

    await test('Fake PDF with wrong magic bytes is rejected', async () => {
      const res = await candidateAgent
        .post('/api/users/resume')
        .attach('resume', Buffer.from('NOT_A_PDF_FILE'), {
          filename: 'fake.pdf',
          contentType: 'application/pdf',
        });
      assert.strictEqual(res.status, 400);
    });

    await test('Valid PDF resume upload succeeds', async () => {
      const res = await candidateAgent
        .post('/api/users/resume')
        .attach('resume', SAMPLE_PDF, {
          filename: 'alice-resume.pdf',
          contentType: 'application/pdf',
        });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.data.resume.originalName, 'alice-resume.pdf');
    });

    await test('Candidate can browse and search jobs with pagination', async () => {
      const res = await candidateAgent.get('/api/jobs?search=Intern&employmentType=Internship');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.data.jobs.length, 1);
      assert.strictEqual(res.body.data.pagination.total, 1);
    });

    await test('Candidate can apply for a job', async () => {
      const res = await candidateAgent.post('/api/applications').send({
        jobId,
        coverLetter: 'Excited to contribute to Acme Corp!',
      });
      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.body.data.application.status, 'Applied');
      applicationId = res.body.data.application._id;
    });

    await test('Duplicate application is prevented with 409', async () => {
      const res = await candidateAgent.post('/api/applications').send({
        jobId,
        coverLetter: 'Applying again',
      });
      assert.strictEqual(res.status, 409);
    });

    await test('Recruiter can view applicants and download resume; other recruiter is blocked', async () => {
      const res = await recruiterAgent.get(`/api/applications/job/${jobId}`);
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.data.applications.length, 1);

      const resumeRes = await recruiterAgent.get(`/api/applications/${applicationId}/resume`);
      assert.strictEqual(resumeRes.status, 200);
      assert.strictEqual(resumeRes.headers['content-type'], 'application/pdf');

      const blockedRes = await otherRecruiterAgent.get(`/api/applications/${applicationId}/resume`);
      assert.strictEqual(blockedRes.status, 403);
    });

    await test('Recruiter updates application status and candidate sees it', async () => {
      const updateRes = await recruiterAgent
        .put(`/api/applications/${applicationId}/status`)
        .send({ status: 'Shortlisted' });
      assert.strictEqual(updateRes.status, 200);
      assert.strictEqual(updateRes.body.data.application.status, 'Shortlisted');

      const myApps = await candidateAgent.get('/api/applications/my-applications');
      assert.strictEqual(myApps.status, 200);
      assert.strictEqual(myApps.body.data.applications[0].status, 'Shortlisted');
    });

    await test('Dashboard stats accurately reflect database records', async () => {
      const candDash = await candidateAgent.get('/api/dashboard/candidate');
      assert.strictEqual(candDash.status, 200);
      assert.strictEqual(candDash.body.data.stats.totalApplications, 1);
      assert.strictEqual(candDash.body.data.stats.shortlisted, 1);

      const recDash = await recruiterAgent.get('/api/dashboard/recruiter');
      assert.strictEqual(recDash.status, 200);
      assert.strictEqual(recDash.body.data.stats.totalJobs, 1);
      assert.strictEqual(recDash.body.data.stats.activeJobs, 1);
      assert.strictEqual(recDash.body.data.stats.totalApplicants, 1);
      assert.strictEqual(recDash.body.data.stats.shortlisted, 1);
    });

    await test('Candidate cannot withdraw application once Hired or Rejected', async () => {
      await recruiterAgent
        .put(`/api/applications/${applicationId}/status`)
        .send({ status: 'Hired' });

      const withdrawRes = await candidateAgent.put(
        `/api/applications/${applicationId}/withdraw`
      );
      assert.strictEqual(withdrawRes.status, 400);
    });

    await test('Candidate can withdraw non-final application', async () => {
      await recruiterAgent
        .put(`/api/applications/${applicationId}/status`)
        .send({ status: 'Under Review' });

      const withdrawRes = await candidateAgent.put(
        `/api/applications/${applicationId}/withdraw`
      );
      assert.strictEqual(withdrawRes.status, 200);

      const myApps = await candidateAgent.get('/api/applications/my-applications');
      assert.strictEqual(myApps.body.data.applications.length, 0);
    });

    await test('Invalid MongoDB ObjectId returns 400', async () => {
      const res = await request(app).get('/api/jobs/not-a-valid-id');
      assert.strictEqual(res.status, 400);
    });

    console.log(`\nAll ${passed} backend integration tests passed!`);
  } finally {
    // Clean up test uploaded files
    if (fs.existsSync(UPLOADS_DIR)) {
      for (const file of fs.readdirSync(UPLOADS_DIR)) {
        if (file !== '.gitkeep') {
          fs.unlinkSync(path.join(UPLOADS_DIR, file));
        }
      }
    }
    await mongoose.connection.close();
    if (mongod) {
      await mongod.stop();
    }
  }
}

runTests().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});
