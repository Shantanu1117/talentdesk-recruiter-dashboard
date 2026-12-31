import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { connectDatabase, disconnectDatabase, normalizeMongoUri, redactMongoUri } from '../src/config/db.js';
import { Recruiter } from '../src/models/Recruiter.js';
import { Candidate } from '../src/models/Candidate.js';
import { Interview } from '../src/models/Interview.js';
import { CandidateNote } from '../src/models/CandidateNote.js';
import { ActivityLog } from '../src/models/ActivityLog.js';
import { FollowUpTask } from '../src/models/FollowUpTask.js';
import { FilterPreset } from '../src/models/FilterPreset.js';

const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/talentdesk_test';

let authToken = '';
let secondaryToken = '';
let createdCandidateId = '';
let createdInterviewId = '';
let createdNoteId = '';

const futureDate = (days = 3) => {
  const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

describe('TalentDesk REST API Integration Suite', () => {
  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDatabase(TEST_DB_URI);
    await Promise.all([
      ActivityLog.deleteMany({}),
      CandidateNote.deleteMany({}),
      Interview.deleteMany({}),
      FollowUpTask.deleteMany({}),
      FilterPreset.deleteMany({}),
      Candidate.deleteMany({}),
      Recruiter.deleteMany({})
    ]);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDatabase();
  });

  it('normalizes MongoDB URIs safely without double encoding and redacts credentials', () => {
    const raw = '"mongodb+srv://demo_user:pa@ss!word@cluster0.example.net/"';
    expect(normalizeMongoUri(raw)).toBe('mongodb+srv://demo_user:pa%40ss!word@cluster0.example.net/');
    const encoded = 'mongodb+srv://demo_user:pa%40ss%21word@cluster0.example.net/talentdesk?retryWrites=true';
    expect(normalizeMongoUri(encoded)).toBe('mongodb+srv://demo_user:pa%40ss!word@cluster0.example.net/talentdesk?retryWrites=true');
    expect(redactMongoUri('Failed: mongodb+srv://demo_user:secret@cluster0.example.net/')).toBe(
      'Failed: mongodb+srv://demo_user:***@cluster0.example.net/'
    );
    expect(redactMongoUri('Failed: mongodb+srv://demo_user:pa@ss@cluster0.example.net/')).toBe(
      'Failed: mongodb+srv://demo_user:***@cluster0.example.net/'
    );
  });

  it('GET /api/health returns healthy status with database connectivity info', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('healthy');
    expect(res.body.database.status).toBe('connected');
  });

  it('rejects unauthenticated access to protected routes', async () => {
    const res = await request(app).get('/api/candidates');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('registers primary and secondary recruiters and logs in', async () => {
    const regPrimary = await request(app).post('/api/auth/register').send({
      name: 'Primary Recruiter',
      email: 'primary@talentdesk.test',
      password: 'Password123',
      designation: 'Lead Recruiter'
    });
    expect(regPrimary.status).toBe(201);
    expect(regPrimary.body.data.token).toBeTruthy();
    expect(regPrimary.body.data.user.password).toBeUndefined();
    authToken = regPrimary.body.data.token;

    const regSecondary = await request(app).post('/api/auth/register').send({
      name: 'Second Recruiter',
      email: 'second@talentdesk.test',
      password: 'Password123'
    });
    expect(regSecondary.status).toBe(201);
    secondaryToken = regSecondary.body.data.token;

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'primary@talentdesk.test',
      password: 'WrongPassword1'
    });
    expect(badLogin.status).toBe(401);

    const goodLogin = await request(app).post('/api/auth/login').send({
      email: 'primary@talentdesk.test',
      password: 'Password123'
    });
    expect(goodLogin.status).toBe(200);
    authToken = goodLogin.body.data.token;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${authToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('primary@talentdesk.test');
  });

  it('supports forgot password and reset password flow', async () => {
    const forgotRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'second@talentdesk.test' });
    expect(forgotRes.status).toBe(200);
    const resetToken = forgotRes.body.data.devResetToken;
    expect(resetToken).toBeTruthy();

    const resetRes = await request(app).post('/api/auth/reset-password').send({
      token: resetToken,
      password: 'NewPassword456'
    });
    expect(resetRes.status).toBe(200);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'second@talentdesk.test',
      password: 'NewPassword456'
    });
    expect(loginRes.status).toBe(200);
    secondaryToken = loginRes.body.data.token;
  });

  it('creates, validates, reads, filters, sorts, and updates candidates', async () => {
    const invalidRes = await request(app)
      .post('/api/candidates')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'Incomplete User' });
    expect(invalidRes.status).toBe(400);

    const createRes = await request(app)
      .post('/api/candidates')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Rahul Sharma',
        email: 'rahul.test@example.com',
        phone: '+91 98450 11234',
        location: 'Bengaluru',
        experience: 3,
        currentCompany: 'Infosys',
        currentDesignation: 'Software Engineer',
        roleApplied: 'Full Stack Developer',
        currentCTC: 8,
        expectedCTC: 13,
        tenure: 2,
        noticePeriod: '30 Days',
        reasonForChange: 'Better career growth',
        skills: ['React', 'Node.js', 'MongoDB'],
        education: 'B.Tech CS',
        source: 'LinkedIn'
      });
    expect(createRes.status).toBe(201);
    createdCandidateId = createRes.body.data.candidate._id;

    const dupRes = await request(app)
      .post('/api/candidates')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Rahul Duplicate',
        email: 'rahul.test@example.com',
        phone: '+91 98450 11234',
        location: 'Bengaluru',
        experience: 3,
        currentCompany: 'Infosys',
        currentDesignation: 'Software Engineer',
        currentCTC: 8,
        tenure: 2,
        reasonForChange: 'Growth'
      });
    expect(dupRes.status).toBe(409);

    const listRes = await request(app)
      .get('/api/candidates?search=Infosys&minExp=2&maxExp=5&minCTC=5&maxCTC=15&sortBy=experience&sortOrder=desc&page=1&limit=10')
      .set('Authorization', `Bearer ${authToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.candidates.length).toBe(1);
    expect(listRes.body.meta.total).toBe(1);

    const statusRes = await request(app)
      .patch(`/api/candidates/${createdCandidateId}/status`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ status: 'Shortlisted', reason: 'Strong MERN profile' });
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.candidate.status).toBe('Shortlisted');
    expect(statusRes.body.data.candidate.statusHistory.length).toBe(2);

    const updateRes = await request(app)
      .put(`/api/candidates/${createdCandidateId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ currentCTC: 9.5 });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.candidate.currentCTC).toBe(9.5);

    const resumeRes = await request(app)
      .get(`/api/candidates/${createdCandidateId}/resume`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(resumeRes.status).toBe(200);
    expect(resumeRes.headers['content-type']).toContain('application/pdf');
  });

  it('prevents scheduling interviews in the past and manages full interview lifecycle', async () => {
    const pastRes = await request(app)
      .post('/api/interviews')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        candidateId: createdCandidateId,
        date: '2020-01-01',
        startTime: '10:00',
        type: 'Screening',
        mode: 'Phone',
        interviewerName: 'Primary Recruiter'
      });
    expect(pastRes.status).toBe(400);

    const onlineNoUrl = await request(app)
      .post('/api/interviews')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        candidateId: createdCandidateId,
        date: futureDate(3),
        startTime: '14:00',
        type: 'Technical',
        mode: 'Online',
        interviewerName: 'Tech Lead'
      });
    expect(onlineNoUrl.status).toBe(400);

    const createRes = await request(app)
      .post('/api/interviews')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        candidateId: createdCandidateId,
        date: futureDate(3),
        startTime: '14:00',
        durationMinutes: 60,
        type: 'Technical',
        mode: 'Online',
        meetingUrl: 'https://meet.google.com/test-room-123',
        interviewerName: 'Tech Lead',
        notes: 'System design and React hooks'
      });
    expect(createRes.status).toBe(201);
    createdInterviewId = createRes.body.data.interview._id;

    const candidateCheck = await request(app)
      .get(`/api/candidates/${createdCandidateId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(candidateCheck.body.data.candidate.status).toBe('Interview Scheduled');

    const rescheduleRes = await request(app)
      .put(`/api/interviews/${createdInterviewId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ date: futureDate(5), startTime: '16:30' });
    expect(rescheduleRes.status).toBe(200);
    expect(rescheduleRes.body.data.interview.status).toBe('Rescheduled');

    const completeRes = await request(app)
      .put(`/api/interviews/${createdInterviewId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ status: 'Completed', feedback: 'Excellent problem solving' });
    expect(completeRes.status).toBe(200);
    expect(completeRes.body.data.interview.status).toBe('Completed');
  });

  it('manages candidate notes and enforces author ownership', async () => {
    const noteRes = await request(app)
      .post(`/api/candidates/${createdCandidateId}/notes`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ content: 'Very strong React fundamentals', category: 'Technical' });
    expect(noteRes.status).toBe(201);
    createdNoteId = noteRes.body.data.note._id;

    const forbiddenEdit = await request(app)
      .put(`/api/notes/${createdNoteId}`)
      .set('Authorization', `Bearer ${secondaryToken}`)
      .send({ content: 'Attempting unauthorized edit' });
    expect(forbiddenEdit.status).toBe(403);

    const allowedEdit = await request(app)
      .put(`/api/notes/${createdNoteId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ content: 'Updated technical impression' });
    expect(allowedEdit.status).toBe(200);
    expect(allowedEdit.body.data.note.content).toBe('Updated technical impression');

    const delNote = await request(app)
      .delete(`/api/notes/${createdNoteId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(delNote.status).toBe(200);
  });

  it('computes dashboard overview, analytics, and activity logs from MongoDB', async () => {
    const overviewRes = await request(app)
      .get('/api/dashboard/overview')
      .set('Authorization', `Bearer ${authToken}`);
    expect(overviewRes.status).toBe(200);
    expect(overviewRes.body.data.kpis.totalApplicants).toBe(1);
    expect(overviewRes.body.data.kpis.interviewsScheduled).toBe(1);

    const analyticsRes = await request(app)
      .get('/api/dashboard/analytics')
      .set('Authorization', `Bearer ${authToken}`);
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.data.averages.totalCandidates).toBe(1);
    expect(analyticsRes.body.data.statusDistribution.length).toBe(6);

    const activityRes = await request(app)
      .get('/api/activity')
      .set('Authorization', `Bearer ${authToken}`);
    expect(activityRes.status).toBe(200);
    expect(activityRes.body.data.activities.length).toBeGreaterThanOrEqual(4);
  });

  it('evaluates candidates with rating, favorite, tags and performs bulk status updates', async () => {
    const evalRes = await request(app)
      .patch(`/api/candidates/${createdCandidateId}/evaluate`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ rating: 5, favorite: true, tags: ['Top Pick', 'Fast Track'] });
    expect(evalRes.status).toBe(200);
    expect(evalRes.body.data.candidate.rating).toBe(5);
    expect(evalRes.body.data.candidate.favorite).toBe(true);
    expect(evalRes.body.data.candidate.tags).toEqual(['Top Pick', 'Fast Track']);

    const favFilterRes = await request(app)
      .get('/api/candidates?favorite=true&minRating=4')
      .set('Authorization', `Bearer ${authToken}`);
    expect(favFilterRes.status).toBe(200);
    expect(favFilterRes.body.data.candidates.length).toBe(1);

    const bulkRes = await request(app)
      .patch('/api/candidates/bulk-status')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ ids: [createdCandidateId], status: 'Hired', reason: 'Offer signed' });
    expect(bulkRes.status).toBe(200);
    expect(bulkRes.body.data.updatedCount).toBe(1);
  });

  it('saves structured evaluation scorecard, follow-up tasks, and filter presets', async () => {
    const scorecardRes = await request(app)
      .patch(`/api/candidates/${createdCandidateId}/scorecard`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        technicalSkills: 5,
        communication: 4,
        relevantExperience: 5,
        problemSolving: 4,
        overallFit: 5,
        recommendation: 'Strong Yes',
        summary: 'Exceptional full-stack fundamentals.'
      });
    expect(scorecardRes.status).toBe(200);
    expect(scorecardRes.body.data.candidate.scorecard.recommendation).toBe('Strong Yes');

    const taskRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Schedule onboarding intro',
        candidateId: createdCandidateId,
        dueDate: futureDate(2),
        priority: 'High'
      });
    expect(taskRes.status).toBe(201);
    const taskId = taskRes.body.data.task._id;

    const taskPatch = await request(app)
      .patch(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ completed: true });
    expect(taskPatch.status).toBe(200);
    expect(taskPatch.body.data.task.completed).toBe(true);

    const taskList = await request(app)
      .get('/api/tasks?status=completed')
      .set('Authorization', `Bearer ${authToken}`);
    expect(taskList.status).toBe(200);
    expect(taskList.body.data.tasks.length).toBeGreaterThanOrEqual(1);

    const presetRes = await request(app)
      .post('/api/filter-presets')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Top Bengaluru Talent',
        filters: { location: 'Bengaluru', minRating: '4' }
      });
    expect(presetRes.status).toBe(201);
    const presetId = presetRes.body.data.preset._id;

    const presetList = await request(app)
      .get('/api/filter-presets')
      .set('Authorization', `Bearer ${authToken}`);
    expect(presetList.status).toBe(200);
    expect(presetList.body.data.presets.length).toBe(1);

    const presetDel = await request(app)
      .delete(`/api/filter-presets/${presetId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(presetDel.status).toBe(200);

    const dashRange = await request(app)
      .get('/api/dashboard/overview?days=30')
      .set('Authorization', `Bearer ${authToken}`);
    expect(dashRange.status).toBe(200);
    expect(dashRange.body.data.productivity).toBeDefined();
  });

  it('deletes interview and candidate cleanly', async () => {
    const delInterview = await request(app)
      .delete(`/api/interviews/${createdInterviewId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(delInterview.status).toBe(200);

    const delCandidate = await request(app)
      .delete(`/api/candidates/${createdCandidateId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(delCandidate.status).toBe(200);
  });
});
