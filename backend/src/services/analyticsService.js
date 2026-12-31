import { Candidate, CANDIDATE_STATUSES } from '../models/Candidate.js';
import { Interview } from '../models/Interview.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { FollowUpTask } from '../models/FollowUpTask.js';

const buildDateMatch = (days) => {
  const num = Number(days);
  if (!num || num <= 0 || Number.isNaN(num)) return {};
  return { applicationDate: { $gte: new Date(Date.now() - num * 24 * 60 * 60 * 1000) } };
};

export const getDashboardOverview = async (options = {}) => {
  const now = new Date();
  const dateFilter = buildDateMatch(options.days);

  const [
    statusCountsRaw,
    totalApplicants,
    upcomingInterviews,
    recentApplicants,
    recentActivity,
    scheduledInterviewsCount,
    overdueTasksCount,
    pendingTasksCount,
    pendingTasks
  ] = await Promise.all([
    Candidate.aggregate([
      { $match: dateFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Candidate.countDocuments(dateFilter),
    Interview.find({
      status: { $in: ['Scheduled', 'Rescheduled'] },
      scheduledAt: { $gte: now }
    })
      .populate('candidate', 'name currentCompany currentDesignation roleApplied status location')
      .sort({ scheduledAt: 1 })
      .limit(6)
      .lean(),
    Candidate.find(dateFilter)
      .select('name currentCompany currentDesignation roleApplied location experience currentCTC tenure status rating favorite applicationDate source')
      .sort({ applicationDate: -1 })
      .limit(6)
      .lean(),
    ActivityLog.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .lean(),
    Interview.countDocuments({
      status: { $in: ['Scheduled', 'Rescheduled'] },
      scheduledAt: { $gte: now }
    }),
    FollowUpTask.countDocuments({
      completed: false,
      dueDate: { $lt: now }
    }),
    FollowUpTask.countDocuments({ completed: false }),
    FollowUpTask.find({ completed: false })
      .populate('candidate', 'name currentCompany status')
      .sort({ dueDate: 1 })
      .limit(5)
      .lean()
  ]);

  const statusCounts = CANDIDATE_STATUSES.reduce((acc, status) => {
    acc[status] = 0;
    return acc;
  }, {});

  for (const row of statusCountsRaw) {
    if (row._id in statusCounts) {
      statusCounts[row._id] = row.count;
    }
  }

  const [recentlyUpdated, topCandidates, starredCount] = await Promise.all([
    Candidate.find(dateFilter)
      .select('name currentCompany currentDesignation status updatedAt rating favorite')
      .sort({ updatedAt: -1 })
      .limit(5)
      .lean(),
    Candidate.find({ ...dateFilter, $or: [{ favorite: true }, { rating: { $gte: 4 } }] })
      .select('name currentCompany currentDesignation roleApplied location experience currentCTC rating favorite tags status')
      .sort({ favorite: -1, rating: -1, updatedAt: -1 })
      .limit(5)
      .lean(),
    Candidate.countDocuments({ ...dateFilter, favorite: true })
  ]);

  const shortlistRate = totalApplicants > 0
    ? Math.round(((statusCounts.Shortlisted + statusCounts['Interview Scheduled'] + statusCounts.Hired) / totalApplicants) * 100)
    : 0;

  return {
    kpis: {
      totalApplicants,
      newApplicants: statusCounts.New,
      shortlisted: statusCounts.Shortlisted,
      onHold: statusCounts['On Hold'],
      interviewsScheduled: statusCounts['Interview Scheduled'],
      upcomingInterviewsCount: scheduledInterviewsCount,
      rejected: statusCounts.Rejected,
      hired: statusCounts.Hired,
      starredCount,
      shortlistRate
    },
    productivity: {
      pendingReviews: statusCounts.New,
      awaitingDecision: statusCounts['On Hold'] + statusCounts.Shortlisted,
      overdueTasks: overdueTasksCount,
      pendingTasksCount,
      upcomingInterviews: scheduledInterviewsCount
    },
    pendingTasks,
    statusCounts,
    upcomingInterviews,
    recentApplicants,
    recentlyUpdated,
    topCandidates,
    recentActivity
  };
};

export const getDashboardAnalytics = async (options = {}) => {
  const dateFilter = buildDateMatch(options.days);

  const [
    statusDistributionRaw,
    experienceDistributionRaw,
    applicationsTrendRaw,
    locationDistributionRaw,
    sourceDistributionRaw,
    ctcSummaryRaw,
    interviewActivityRaw,
    interviewTypeRaw
  ] = await Promise.all([
    Candidate.aggregate([
      { $match: dateFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Candidate.aggregate([
      { $match: dateFilter },
      {
        $bucket: {
          groupBy: '$experience',
          boundaries: [0, 2, 4, 6, 9, 100],
          default: 'Other',
          output: { count: { $sum: 1 }, avgCTC: { $avg: '$currentCTC' } }
        }
      }
    ]),
    Candidate.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: {
            year: { $year: '$applicationDate' },
            month: { $month: '$applicationDate' },
            week: { $isoWeek: '$applicationDate' }
          },
          count: { $sum: 1 },
          minDate: { $min: '$applicationDate' }
        }
      },
      { $sort: { minDate: 1 } }
    ]),
    Candidate.aggregate([
      { $match: dateFilter },
      { $group: { _id: '$location', count: { $sum: 1 }, avgCTC: { $avg: '$currentCTC' } } },
      { $sort: { count: -1 } },
      { $limit: 8 }
    ]),
    Candidate.aggregate([
      { $match: dateFilter },
      { $group: { _id: '$source', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
    Candidate.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: null,
          avgCurrentCTC: { $avg: '$currentCTC' },
          avgExpectedCTC: { $avg: '$expectedCTC' },
          avgExperience: { $avg: '$experience' },
          avgTenure: { $avg: '$tenure' },
          totalCandidates: { $sum: 1 }
        }
      }
    ]),
    Interview.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Interview.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])
  ]);

  const statusMap = new Map(statusDistributionRaw.map((item) => [item._id, item.count]));
  const statusDistribution = CANDIDATE_STATUSES.map((status) => ({
    status,
    count: statusMap.get(status) || 0
  }));

  const experienceLabels = {
    0: '0-2 yrs',
    2: '2-4 yrs',
    4: '4-6 yrs',
    6: '6-9 yrs',
    9: '9+ yrs'
  };

  const experienceOrder = [0, 2, 4, 6, 9];
  const expMap = new Map(experienceDistributionRaw.map((item) => [item._id, item]));
  const experienceDistribution = experienceOrder.map((key) => {
    const entry = expMap.get(key);
    return {
      range: experienceLabels[key],
      count: entry ? entry.count : 0,
      avgCTC: entry ? Number(entry.avgCTC.toFixed(1)) : 0
    };
  });

  const monthlyMap = new Map();
  for (const row of applicationsTrendRaw) {
    const dateObj = new Date(row.minDate);
    const key = `${dateObj.getUTCFullYear()}-${String(dateObj.getUTCMonth() + 1).padStart(2, '0')}`;
    const label = dateObj.toLocaleDateString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' });
    const prev = monthlyMap.get(key) || { period: label, sortKey: key, applications: 0 };
    prev.applications += row.count;
    monthlyMap.set(key, prev);
  }
  const applicationsOverTime = Array.from(monthlyMap.values())
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .map(({ period, applications }) => ({ period, applications }));

  const pipelineFunnel = [
    { stage: 'Applied', count: statusDistribution.reduce((sum, item) => sum + item.count, 0) },
    { stage: 'Shortlisted', count: (statusMap.get('Shortlisted') || 0) + (statusMap.get('Interview Scheduled') || 0) + (statusMap.get('Hired') || 0) },
    { stage: 'Interview', count: (statusMap.get('Interview Scheduled') || 0) + (statusMap.get('Hired') || 0) },
    { stage: 'Hired', count: statusMap.get('Hired') || 0 }
  ];

  const interviewStatusMap = new Map(interviewActivityRaw.map((item) => [item._id, item.count]));
  const interviewStatusDistribution = ['Scheduled', 'Rescheduled', 'Completed', 'Cancelled'].map((status) => ({
    status,
    count: interviewStatusMap.get(status) || 0
  }));

  const interviewTypeDistribution = interviewTypeRaw.map((item) => ({
    type: item._id,
    count: item.count
  }));

  const locationDistribution = locationDistributionRaw.map((item) => ({
    location: item._id,
    count: item.count,
    avgCTC: Number((item.avgCTC || 0).toFixed(1))
  }));

  const sourceDistribution = sourceDistributionRaw.map((item) => ({
    source: item._id,
    count: item.count
  }));

  const ctcStats = ctcSummaryRaw[0] || {
    avgCurrentCTC: 0,
    avgExpectedCTC: 0,
    avgExperience: 0,
    avgTenure: 0,
    totalCandidates: 0
  };

  return {
    statusDistribution,
    experienceDistribution,
    applicationsOverTime,
    pipelineFunnel,
    interviewStatusDistribution,
    interviewTypeDistribution,
    locationDistribution,
    sourceDistribution,
    averages: {
      avgCurrentCTC: Number((ctcStats.avgCurrentCTC || 0).toFixed(1)),
      avgExpectedCTC: Number((ctcStats.avgExpectedCTC || 0).toFixed(1)),
      avgExperience: Number((ctcStats.avgExperience || 0).toFixed(1)),
      avgTenure: Number((ctcStats.avgTenure || 0).toFixed(1)),
      totalCandidates: ctcStats.totalCandidates || 0
    }
  };
};
