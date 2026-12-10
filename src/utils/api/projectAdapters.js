/**
 * Defensive adapters normalizing the backend OpenAPI v2 payloads
 * (/api/dashboard, /api/projects/summary_cards, /api/projects/:id/overview,
 * /api/projects/:id/items, /api/projects/:id/teams, /api/documents)
 * into consistent structures consumed by client / project-lead views.
 */

const asArray = (value) => (Array.isArray(value) ? value : []);

const pickFirstFinite = (...values) => {
  for (const val of values) {
    if (val !== null && val !== undefined && val !== '') {
      const num = Number(val);
      if (Number.isFinite(num)) return num;
    }
  }
  return null;
};

export const normalizeProjectSummary = (raw) => {
  if (!raw || typeof raw !== 'object') return null;

  const project = raw.project && typeof raw.project === 'object' ? { ...raw, ...raw.project } : raw;
  const id = project.id ?? project.project_id ?? null;
  const title =
    project.project_title ||
    project.title ||
    project.name ||
    'Untitled Project';

  const teams = asArray(project.teams || project.project_teams || project.jobs);
  const directMembers = asArray(
    project.members ||
      project.team_members ||
      project.assigned_members ||
      project.workers
  );

  const tasksCompleted = pickFirstFinite(
    project.analytics?.tasks_completed,
    project.analytics?.completed_tasks,
    project.tasks_completed,
    project.completed_tasks,
    project.task_summary?.completed,
    project.metrics?.tasks_completed
  );
  const totalTasks = pickFirstFinite(
    project.analytics?.total_tasks,
    project.analytics?.tasks_total,
    project.total_tasks,
    project.tasks_total,
    project.task_count,
    project.task_summary?.total,
    project.metrics?.total_tasks
  );
  const teamSize = pickFirstFinite(
    project.analytics?.team_size,
    project.team_size,
    project.member_count,
    project.members_count,
    project.total_members,
    project.headcount,
    directMembers.length > 0 ? directMembers.length : null
  );

  const existingSchedule =
    project.schedule && typeof project.schedule === 'object' ? project.schedule : {};
  const schedule = {
    ...existingSchedule,
    start_at:
      existingSchedule.start_at ??
      project.start_at ??
      project.start_date ??
      project.init_date ??
      project.created_at ??
      null,
    due_at:
      existingSchedule.due_at ??
      project.due_at ??
      project.due_date ??
      project.end_date ??
      project.deadline ??
      null,
    completed_at:
      existingSchedule.completed_at ?? project.completed_at ?? null,
    is_completed:
      existingSchedule.is_completed ??
      project.is_completed ??
      ['completed', 'achieved'].includes(String(project.status || '').toLowerCase()),
    server_now: existingSchedule.server_now ?? project.server_now ?? null,
  };

  const analytics = {
    ...(project.analytics && typeof project.analytics === 'object' ? project.analytics : {}),
    ...(tasksCompleted !== null ? { tasks_completed: tasksCompleted } : {}),
    ...(totalTasks !== null ? { total_tasks: totalTasks } : {}),
    ...(teamSize !== null ? { team_size: teamSize } : {}),
    health_state:
      project.analytics?.health_state ??
      project.health_state ??
      project.project_health ??
      null,
    last_activity_at:
      project.analytics?.last_activity_at ??
      project.last_activity_at ??
      project.updated_at ??
      null,
  };

  return {
    ...project,
    id,
    project_id: id,
    project_title: title,
    title,
    description: project.description ?? project.summary ?? '',
    status: project.status ?? project.project_status ?? analytics.health_state ?? '',
    budget: pickFirstFinite(
      project.budget,
      project.allocated_budget,
      project.analytics?.budget,
      project.analytics?.allocated_budget
    ),
    workspace_name:
      project.workspace_name ??
      project.organization_name ??
      project.company_name ??
      project.companyName ??
      '',
    schedule,
    analytics,
    teams,
    jobs: asArray(project.jobs || teams),
    members: directMembers,
    team_count:
      pickFirstFinite(project.team_count, project.teams_count) ?? teams.length,
    member_count: teamSize,
    last_activity_at:
      project.last_activity_at ??
      analytics.last_activity_at ??
      project.updated_at ??
      project.created_at ??
      null,
    agent_stack: asArray(project.agent_stack || project.agents),
    position: project.position ?? project.user_position ?? project.role ?? null,
  };
};

export const extractProjectsFromResponses = (summaryResponse, dashboardResponse) => {
  const candidates = [];

  if (summaryResponse) {
    if (Array.isArray(summaryResponse)) {
      candidates.push(...summaryResponse);
    } else if (Array.isArray(summaryResponse.summary_card)) {
      candidates.push(...summaryResponse.summary_card);
    } else if (Array.isArray(summaryResponse.summary_cards)) {
      candidates.push(...summaryResponse.summary_cards);
    } else if (Array.isArray(summaryResponse.projects)) {
      candidates.push(...summaryResponse.projects);
    }
  }

  if (candidates.length === 0 && dashboardResponse) {
    const dd = dashboardResponse.dashboard_data ?? dashboardResponse;
    if (Array.isArray(dd)) {
      candidates.push(...dd);
    } else if (dd && typeof dd === 'object') {
      const fromDash =
        dd.projects ||
        dd.summary_card ||
        dd.summary_cards ||
        dd.active_projects ||
        dd.managed_projects ||
        dd.associated_projects;
      if (Array.isArray(fromDash)) {
        candidates.push(...fromDash);
      }
    }
  }

  const seen = new Set();
  const normalized = [];
  for (const item of candidates) {
    const mapped = normalizeProjectSummary(item);
    if (!mapped) continue;
    const key = mapped.id !== null ? String(mapped.id) : `${mapped.project_title}-${normalized.length}`;
    if (seen.has(key)) continue;
    seen.add(key);
    normalized.push(mapped);
  }
  return normalized;
};

export const extractDashboardContext = (dashboardResponse, summaryResponse) => {
  const dd = dashboardResponse?.dashboard_data ?? dashboardResponse ?? {};
  const obj = dd && typeof dd === 'object' && !Array.isArray(dd) ? dd : {};

  const serverNow =
    obj.server_now ??
    dashboardResponse?.server_now ??
    summaryResponse?.server_now ??
    obj.computed_at ??
    null;

  const summary =
    obj.summary || obj.metrics || obj.kpis || obj.stats || obj.portfolio || obj;

  const recentActivity = asArray(
    obj.recent_activity || obj.activities || obj.notifications
  );

  const upcomingDeadlines = asArray(
    obj.upcoming_deadlines || obj.deadlines
  );

  return {
    serverNow,
    position: obj.position ?? dashboardResponse?.position ?? null,
    summary: {
      activeProjects: pickFirstFinite(
        summary?.active_projects_count,
        summary?.active_projects,
        summary?.active_count
      ),
      completedProjects: pickFirstFinite(
        summary?.completed_projects_count,
        summary?.completed_projects,
        summary?.completed_count
      ),
      allocatedBudget: pickFirstFinite(
        summary?.allocated_budget,
        summary?.total_budget,
        summary?.budget
      ),
      upcomingDeadlinesCount: pickFirstFinite(
        summary?.upcoming_deadlines_count,
        summary?.upcoming_deadlines,
        summary?.deadlines_count
      ),
    },
    recentActivity,
    upcomingDeadlines,
    raw: obj,
  };
};

export const extractProjectOverview = (overviewResponse, fallbackId = null) => {
  if (!overviewResponse || typeof overviewResponse !== 'object') return null;

  const raw =
    overviewResponse.overview ??
    overviewResponse.oversight ??
    overviewResponse.project ??
    overviewResponse;

  if (!raw || typeof raw !== 'object') return null;

  const header =
    raw.project_header && typeof raw.project_header === 'object'
      ? raw.project_header
      : raw.project && typeof raw.project === 'object'
      ? raw.project
      : {};

  const headerAnalytics = {
    ...(header.analytics && typeof header.analytics === 'object' ? header.analytics : {}),
    ...(raw.analytics && typeof raw.analytics === 'object' ? raw.analytics : {}),
    ...(raw.metrics && typeof raw.metrics === 'object' ? raw.metrics : {}),
    ...(header.task_status_counts ? { task_status_counts: header.task_status_counts } : {}),
    ...(header.total_tasks !== undefined ? { total_tasks: header.total_tasks } : {}),
    ...(header.task_status_counts?.completed !== undefined
      ? { tasks_completed: header.task_status_counts.completed, completed_tasks: header.task_status_counts.completed }
      : {}),
    ...(header.completion_percent !== undefined
      ? { completion_percent: header.completion_percent, task_completion_percent: header.completion_percent }
      : {}),
    ...(header.team_size !== undefined ? { team_size: header.team_size } : {}),
    ...(header.health_state !== undefined ? { health_state: header.health_state } : {}),
    ...(header.health_reason !== undefined ? { health_reason: header.health_reason } : {}),
    ...(header.computed_at !== undefined ? { computed_at: header.computed_at } : {}),
    ...(header.schedule ? { schedule: header.schedule } : {}),
  };

  const normalizedTeams = asArray(raw.teams ?? header.teams ?? raw.jobs ?? header.jobs).map((t) => {
    const lead = t?.team_lead_profile || t?.team_lead || null;
    const leadName =
      t?.lead_name ||
      (lead ? `${lead.firstname || ''} ${lead.surname || lead.lastname || ''}`.trim() : '');
    return {
      ...t,
      id: t?.id ?? t?.team_id,
      team_id: t?.team_id ?? t?.id,
      lead_name: leadName || undefined,
      workers: asArray(t?.workers || t?.members || t?.employed_worker_info),
    };
  });

  const combinedItems = [
    ...asArray(raw.pending_items),
    ...asArray(raw.exception_items),
    ...asArray(raw.recent_tasks),
    ...asArray(raw.tasks),
    ...asArray(raw.items),
  ];

  const activityFeed = asArray(
    raw.activity_feed || raw.activity_stream || raw.recent_activity || raw.activities
  );

  const merged = {
    ...raw,
    ...header,
    id: header.id ?? raw.project_id ?? raw.id ?? fallbackId,
    project_id: header.id ?? raw.project_id ?? raw.id ?? fallbackId,
    workspace_name: raw.business_name ?? header.workspace_name ?? raw.workspace_name ?? '',
    analytics: headerAnalytics,
    schedule: header.schedule ?? raw.schedule ?? null,
    teams: normalizedTeams,
    jobs: normalizedTeams,
    tasks: asArray(raw.tasks ?? header.tasks),
    recent_tasks: combinedItems,
    activity_feed: activityFeed,
    milestones: asArray(raw.milestones ?? header.milestones),
    position: raw.position ?? overviewResponse.position ?? header.position ?? null,
    unread_messages: pickFirstFinite(
      raw.unread_messages,
      raw.unread_count,
      raw.messages_unread,
      raw.chat_summary?.unread_count
    ),
    group_chat:
      raw.group_chat ??
      header.group_chat ??
      raw.chat?.group_chat_id ??
      raw.group_chat_id ??
      null,
  };

  const normalized = normalizeProjectSummary(merged);
  if (normalized && normalized.id === null && fallbackId !== null) {
    normalized.id = fallbackId;
    normalized.project_id = fallbackId;
  }
  return normalized;
};

export const extractProjectItems = (itemsResponse) => {
  if (!itemsResponse || typeof itemsResponse !== 'object') {
    return { items: [], tasks: [], entries: [], summaryCounts: null, total: 0 };
  }

  const rawItems = itemsResponse.items;
  let items = [];
  let tasks = [];
  let entries = [];

  if (Array.isArray(rawItems)) {
    items = rawItems;
    tasks = rawItems.filter((i) => (i?.item_type || 'task') === 'task');
    entries = rawItems.filter((i) => i?.item_type === 'entry');
  } else if (rawItems && typeof rawItems === 'object') {
    const listTasks = asArray(rawItems.tasks);
    const listEntries = asArray(rawItems.entries);
    const listAll = asArray(rawItems.all || rawItems.items || rawItems.feed || rawItems.list);

    if (listAll.length > 0) {
      items = listAll;
      tasks = listTasks.length > 0 ? listTasks : listAll.filter((i) => (i?.item_type || 'task') === 'task');
      entries = listEntries.length > 0 ? listEntries : listAll.filter((i) => i?.item_type === 'entry');
    } else {
      tasks = listTasks;
      entries = listEntries;
      items = [
        ...listTasks.map((t) => ({ ...t, item_type: t.item_type || 'task' })),
        ...listEntries.map((e) => ({ ...e, item_type: e.item_type || 'entry' })),
      ];
    }
  }

  return {
    items,
    tasks,
    entries,
    summaryCounts: itemsResponse.summary_counts ?? null,
    total: itemsResponse.total_items ?? itemsResponse.total ?? items.length,
    page: itemsResponse.page ?? 1,
    perPage: itemsResponse.per_page ?? 20,
    totalPages: itemsResponse.total_pages ?? 1,
    position: itemsResponse.position ?? null,
  };
};

export const extractProjectTeams = (teamsResponse) => {
  if (!teamsResponse || typeof teamsResponse !== 'object') {
    return { teams: [], members: [], unassignedEmployees: [], potentialHires: [] };
  }

  const td = teamsResponse.teams_data ?? teamsResponse;
  const teams = Array.isArray(td)
    ? td
    : asArray(td.teams || td.project_teams || td.jobs);

  const memberMap = new Map();
  const addMember = (m, teamMeta = null) => {
    if (!m || typeof m !== 'object') return;
    const key = m.user_id ?? m.id ?? m.email;
    if (key === undefined || key === null) return;
    if (!memberMap.has(String(key))) {
      memberMap.set(String(key), {
        ...m,
        id: m.id ?? m.user_id,
        user_id: m.user_id ?? m.id,
        team_name: m.team_name ?? teamMeta?.team_name ?? teamMeta?.name ?? teamMeta?.job_title ?? '',
        team_id: m.team_id ?? teamMeta?.id ?? teamMeta?.team_id ?? null,
      });
    }
  };

  asArray(td?.members || td?.team_members || td?.assigned_members).forEach((m) => addMember(m));

  const potentialHires = [];
  const seenHires = new Set();

  teams.forEach((team) => {
    const teamMembers = asArray(
      team.members ||
        team.team_members ||
        team.workers ||
        team.employed_worker_info ||
        team.employees
    );
    teamMembers.forEach((m) => addMember(m, team));
    const leadObj = team.team_lead_profile || team.team_lead;
    if (leadObj && typeof leadObj === 'object') {
      addMember(
        {
          ...leadObj,
          lastname: leadObj.lastname ?? leadObj.surname ?? '',
          employee_role: leadObj.employee_role ?? leadObj.role ?? 'Team Lead',
          is_team_lead: true,
        },
        team
      );
    }

    const candidates = asArray(team.potential_hire_info || team.candidates);
    candidates.forEach((hire) => {
      const hKey = hire?.id ?? hire?.user_id ?? hire?.email;
      if (hKey !== undefined && !seenHires.has(String(hKey))) {
        seenHires.add(String(hKey));
        potentialHires.push({
          ...hire,
          jobTitle: team.team_name || team.name || team.job_title || team.title || '',
          matchScore: hire.expertise_score ? Math.round(hire.expertise_score * 10) : hire.match_score ?? 85,
        });
      }
    });
  });

  const unassignedEmployees = asArray(
    td?.unassigned_employees || td?.available_employees || td?.organization_employees
  );

  return {
    teams,
    members: Array.from(memberMap.values()),
    unassignedEmployees,
    potentialHires,
  };
};

export const extractDocumentsPayload = (docsResponse) => {
  if (!docsResponse || typeof docsResponse !== 'object') {
    return {
      files: [],
      folders: [],
      collections: [],
      capabilities: null,
      page: 1,
      perPage: 10,
      total: 0,
      pages: 1,
    };
  }

  const pagination = docsResponse.pagination || {};
  const files = asArray(docsResponse.files);
  const folders = asArray(docsResponse.folders);

  return {
    files,
    folders,
    collections: asArray(docsResponse.collections),
    capabilities: docsResponse.capabilities ?? null,
    page: pagination.page ?? docsResponse.page ?? 1,
    perPage: pagination.per_page ?? docsResponse.per_page ?? 10,
    total:
      pagination.total_files ??
      docsResponse.total_files ??
      docsResponse.total ??
      files.length,
    pages: pagination.total_pages ?? docsResponse.pages ?? 1,
  };
};
