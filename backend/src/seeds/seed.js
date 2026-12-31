import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { Recruiter } from '../models/Recruiter.js';
import { Candidate } from '../models/Candidate.js';
import { Interview } from '../models/Interview.js';
import { CandidateNote } from '../models/CandidateNote.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { FollowUpTask } from '../models/FollowUpTask.js';
import { FilterPreset } from '../models/FilterPreset.js';
import { buildSeedInterviews, demoRecruiters, seedCandidates } from './seedData.js';

const seedDatabase = async () => {
  try {
    await connectDatabase();

    await Promise.all([
      ActivityLog.deleteMany({}),
      CandidateNote.deleteMany({}),
      Interview.deleteMany({}),
      FollowUpTask.deleteMany({}),
      FilterPreset.deleteMany({}),
      Candidate.deleteMany({}),
      Recruiter.deleteMany({})
    ]);

    const createdRecruiters = [];
    for (const item of demoRecruiters) {
      const recruiter = await Recruiter.create(item);
      createdRecruiters.push(recruiter);
    }

    const primaryRecruiter = createdRecruiters[0];
    const hiringManager = createdRecruiters[1];

    const candidateDocs = seedCandidates.map((item) => {
      const history = [
        {
          status: 'New',
          previousStatus: null,
          changedBy: primaryRecruiter._id,
          changedByName: primaryRecruiter.name,
          reason: `Application received via ${item.source}`,
          changedAt: item.applicationDate
        }
      ];

      if (item.status !== 'New') {
        history.push({
          status: item.status,
          previousStatus: 'New',
          changedBy: primaryRecruiter._id,
          changedByName: primaryRecruiter.name,
          reason: `Evaluated and moved to ${item.status}`,
          changedAt: new Date(item.applicationDate.getTime() + 2 * 24 * 60 * 60 * 1000)
        });
      }

      const statusRatingMap = {
        Hired: 5,
        'Interview Scheduled': 5,
        Shortlisted: 4,
        New: 3,
        'On Hold': 3,
        Rejected: 2
      };
      const baseRating = statusRatingMap[item.status] || 3;
      const rating = Math.min(5, Math.max(1, baseRating));
      const favorite = item.status === 'Hired' || (item.status === 'Interview Scheduled' && item.source === 'Referral') || item.name === 'Rahul Sharma' || item.name === 'Meera Iyer';

      const tags = [];
      if (favorite) tags.push('High Priority');
      if (item.source === 'Referral') tags.push('Strong Technical Skills');
      if (item.noticePeriod === 'Immediate' || item.noticePeriod === '15 Days') tags.push('Immediate Joiner');
      if (item.status === 'Interview Scheduled') tags.push('Good Communication');
      if (item.experience >= 6) tags.push('Leadership Potential');
      if (item.currentCompany === 'Razorpay' || item.currentCompany === 'Atlassian' || item.currentCompany === 'Postman') tags.push('Strong Technical Skills');

      const scorecard = ['Shortlisted', 'Interview Scheduled', 'Hired'].includes(item.status)
        ? {
            technicalSkills: rating,
            communication: Math.min(5, Math.max(3, rating)),
            relevantExperience: Math.min(5, Math.max(3, item.experience >= 3 ? rating : rating - 1)),
            problemSolving: Math.min(5, Math.max(3, rating)),
            overallFit: rating,
            recommendation: rating >= 5 ? 'Strong Yes' : 'Yes',
            summary: `Evaluated by recruiting team for ${item.roleApplied}. Strong alignment with core requirements.`,
            updatedBy: primaryRecruiter._id,
            updatedByName: primaryRecruiter.name,
            updatedAt: new Date(item.applicationDate.getTime() + 24 * 60 * 60 * 1000)
          }
        : undefined;

      return {
        ...item,
        rating,
        favorite,
        tags: [...new Set(tags)].slice(0, 3),
        ...(scorecard ? { scorecard } : {}),
        createdBy: primaryRecruiter._id,
        statusHistory: history
      };
    });

    const createdCandidates = await Candidate.insertMany(candidateDocs);
    const candidateByEmail = new Map(createdCandidates.map((c) => [c.email, c]));

    const interviewDocs = buildSeedInterviews(candidateByEmail, primaryRecruiter._id).map((iv) =>
      iv.status === 'Completed'
        ? {
            ...iv,
            technicalScore: 4,
            communicationScore: 5,
            recommendation: 'Strong Hire',
            decision: 'Advance'
          }
        : iv
    );
    await Interview.insertMany(interviewDocs);

    const sampleTasks = [
      {
        title: 'Share system design prep packet before panel',
        candidate: candidateByEmail.get('arjun.nair@example.com')._id,
        dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        priority: 'Urgent',
        notes: 'Send queue architecture discussion outline.',
        completed: false,
        createdBy: primaryRecruiter._id
      },
      {
        title: 'Confirm expected CTC flexibility with Rahul',
        candidate: candidateByEmail.get('rahul.sharma@example.com')._id,
        dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        priority: 'High',
        notes: 'Verify notice buyout possibility.',
        completed: false,
        createdBy: primaryRecruiter._id
      },
      {
        title: 'Review Figma portfolio case studies',
        candidate: candidateByEmail.get('meera.iyer@example.com')._id,
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        priority: 'Medium',
        notes: 'Coordinate design review feedback with Ritu Sen.',
        completed: false,
        createdBy: primaryRecruiter._id
      },
      {
        title: 'Schedule initial screening call',
        candidate: candidateByEmail.get('priya.verma@example.com')._id,
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        priority: 'Medium',
        notes: 'Check React + Tailwind project experience.',
        completed: false,
        createdBy: primaryRecruiter._id
      },
      {
        title: 'Send offer celebration welcome note',
        candidate: candidateByEmail.get('siddharth.k@example.com')._id,
        dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        priority: 'Low',
        completed: true,
        completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        createdBy: primaryRecruiter._id
      }
    ];
    await FollowUpTask.insertMany(sampleTasks);

    const samplePresets = [
      {
        name: 'High Rating Picks',
        filters: { search: '', status: 'all', location: 'all', expRange: 'all', ctcRange: 'all', minRating: '4', favoriteOnly: false },
        owner: primaryRecruiter._id
      },
      {
        name: 'Bengaluru Senior (4+ yrs)',
        filters: { search: '', status: 'all', location: 'Bengaluru', expRange: '4-6', ctcRange: 'all', minRating: 'all', favoriteOnly: false },
        owner: primaryRecruiter._id
      },
      {
        name: 'Shortlisted Ready',
        filters: { search: '', status: 'Shortlisted', location: 'all', expRange: 'all', ctcRange: 'all', minRating: 'all', favoriteOnly: false },
        owner: primaryRecruiter._id
      }
    ];
    await FilterPreset.insertMany(samplePresets);

    const sampleNotes = [
      {
        candidate: candidateByEmail.get('rahul.sharma@example.com')._id,
        author: primaryRecruiter._id,
        authorName: primaryRecruiter.name,
        category: 'Screening',
        content: 'Strong ownership mindset on React dashboard projects at Infosys. Notice period is negotiable to 20 days.',
        isPrivate: true
      },
      {
        candidate: candidateByEmail.get('arjun.nair@example.com')._id,
        author: hiringManager._id,
        authorName: hiringManager.name,
        category: 'Technical',
        content: 'Impressive experience scaling idempotent payout APIs at Razorpay. Prioritize system design deep dive.',
        isPrivate: true
      },
      {
        candidate: candidateByEmail.get('meera.iyer@example.com')._id,
        author: primaryRecruiter._id,
        authorName: primaryRecruiter.name,
        category: 'Compensation',
        content: 'Current CTC is 16.5 LPA; comfortable around 20-22 LPA if role includes design system leadership.',
        isPrivate: true
      },
      {
        candidate: candidateByEmail.get('rohan.malhotra@example.com')._id,
        author: primaryRecruiter._id,
        authorName: primaryRecruiter.name,
        category: 'Culture Fit',
        content: 'Very thoughtful about developer experience and web performance trade-offs.',
        isPrivate: true
      },
      {
        candidate: candidateByEmail.get('kavya.reddy@example.com')._id,
        author: primaryRecruiter._id,
        authorName: primaryRecruiter.name,
        category: 'Screening',
        content: 'Built executive cohort dashboards in SQL + dbt. Good fit for the analytics track.',
        isPrivate: true
      },
      {
        candidate: candidateByEmail.get('priya.verma@example.com')._id,
        author: primaryRecruiter._id,
        authorName: primaryRecruiter.name,
        category: 'General',
        content: 'Portfolio demonstrates clean Tailwind CSS layouts and responsive grid judgment. Schedule screening call.',
        isPrivate: true
      }
    ];
    await CandidateNote.insertMany(sampleNotes);

    const activityDocs = [];
    for (const candidate of createdCandidates.slice(0, 12)) {
      activityDocs.push({
        candidate: candidate._id,
        candidateName: candidate.name,
        actor: primaryRecruiter._id,
        actorName: primaryRecruiter.name,
        action: candidate.status === 'New' ? 'candidate_added' : 'status_changed',
        category: candidate.status === 'New' ? 'candidate' : 'status',
        description:
          candidate.status === 'New'
            ? `${primaryRecruiter.name} added ${candidate.name} (${candidate.currentDesignation} at ${candidate.currentCompany}).`
            : `${primaryRecruiter.name} marked ${candidate.name} as ${candidate.status}.`,
        createdAt: new Date(candidate.applicationDate.getTime() + 6 * 60 * 60 * 1000)
      });
    }

    for (const interview of interviewDocs.slice(0, 4)) {
      const candidate = createdCandidates.find((c) => c._id.equals(interview.candidate));
      if (candidate) {
        activityDocs.push({
          candidate: candidate._id,
          candidateName: candidate.name,
          actor: primaryRecruiter._id,
          actorName: primaryRecruiter.name,
          action: 'interview_scheduled',
          category: 'interview',
          description: `${primaryRecruiter.name} scheduled a ${interview.type} (${interview.mode}) interview for ${candidate.name}.`,
          createdAt: new Date(Date.now() - Math.floor(Math.random() * 5) * 24 * 60 * 60 * 1000)
        });
      }
    }

    await ActivityLog.insertMany(activityDocs);

    console.log(
      `Seed complete: ${createdRecruiters.length} recruiters, ${createdCandidates.length} candidates, ${interviewDocs.length} interviews, ${sampleTasks.length} tasks, ${samplePresets.length} presets, ${sampleNotes.length} notes, ${activityDocs.length} activity logs.`
    );
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    console.error('Database seed failed:', error);
    await disconnectDatabase();
    process.exit(1);
  }
};

seedDatabase();
