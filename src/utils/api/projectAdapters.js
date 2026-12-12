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

const splitPersonName = (person) => {
  if (!person || typeof person !== 'object') return { firstname: '', lastname: '' };
  if (person.firstname || person.lastname || person.surname) {
    return {
      firstname: person.firstname || '',
      lastname: person.lastname ?? person.surname ?? '',
    };
  }
  const full = String(person.full_name || person.name || person.display_name || '').trim();
  if (!full) return { firstname: '', lastname: '' };
  const parts = full.split(/\s+/);
  return {
    firstname: parts[0] || '',
    lastname: parts.slice(1).join(' '),
  };
};

const flattenItemsGroup = (val, streamTag = null, depth = 0) => {
  if (!val || depth > 2) return [];
  if (Array.isArray(val)) {
    return val
      .filter((item) => item && typeof item === 'object')
      .map((item) => (streamTag && !item._stream ? { ...item, _stream: streamTag } : item));
  }
  if (typeof val === 'object') {
    const out = [];
    const directKeys = [
      ['all', streamTag],
      ['items', streamTag],
      ['feed', streamTag],
      ['list', streamTag],
      ['tasks', streamTag],
      ['entries', streamTag],
      ['personal', 'personal'],
      ['personal_items', 'personal'],
      ['personal_tasks', 'personal'],
      ['supervised', 'supervised'],
      ['supervised_items', 'supervised'],
      ['supervised_tasks', 'supervised'],
      ['available', 'available'],
      ['available_items', 'available'],
      ['team_items', 'supervised'],
      ['team_tasks', 'supervised'],
      ['pending_items', streamTag],
      ['exception_items', streamTag],
      ['pending_reviews', 'supervised'],
      ['review_queue', 'supervised'],
      ['recent_tasks', streamTag],
      ['recent_items', streamTag],
      ['assigned_tasks', streamTag],
      ['deliverables', streamTag],
    ];
    directKeys.forEach(([key, tag]) => {
      if (val[key] !== undefined && val[key] !== null) {
        const sub = flattenItemsGroup(val[key], tag || streamTag, depth + 1);
        if (key === 'tasks') {
          sub.forEach((entry) => out.push({ ...entry, item_type: entry.item_type || 'task' }));
        } else if (key === 'entries' || key === 'deliverables') {
          sub.forEach((entry) => out.push({ ...entry, item_type: entry.item_type || 'entry' }));
        } else {
          out.push(...sub);
        }
      }
    });
    return out;
  }
  return [];
};

const deduplicateItemsList = (items = []) => {
  const seen = new Set();
  const result = [];
  items.forEach((item, idx) => {
    if (!item || typeof item !== 'object') return;
    const itemId = item.id ?? item.item_id ?? item.task_id ?? item.entry_id;
    const key =
      itemId !== undefined && itemId !== null
        ? `${item.item_type || 'task'}:${itemId}`
        : `idx:${idx}:${item.title || item.item_title || item.entry_title || ''}`;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  });
  return result;
};

export const extractProjectOverview = (overviewResponse, fallbackId = null) => {
  if (!overviewResponse || typeof overviewResponse !== 'object') return null;

  const raw =
    overviewResponse.overview ??
    overviewResponse.oversight ??
    overviewResponse.project ??
    overviewResponse;

  if (!raw || typeof raw !== 'object') return null;

  const projectHeader =
    raw.project_header && typeof raw.project_header === 'object'
      ? raw.project_header
      : raw.project_summary && typeof raw.project_summary === 'object'
      ? raw.project_summary
      : raw.project_info && typeof raw.project_info === 'object'
      ? raw.project_info
      : raw.project_details && typeof raw.project_details === 'object'
      ? raw.project_details
      : raw.project && typeof raw.project === 'object'
      ? raw.project
      : raw.header && typeof raw.header === 'object'
      ? raw.header
      : overviewResponse.project_header && typeof overviewResponse.project_header === 'object'
      ? overviewResponse.project_header
      : {};

  const teamHeader =
    raw.team_header && typeof raw.team_header === 'object'
      ? raw.team_header
      : raw.team_summary && typeof raw.team_summary === 'object'
      ? raw.team_summary
      : raw.team_overview && typeof raw.team_overview === 'object'
      ? raw.team_overview
      : raw.my_team && typeof raw.my_team === 'object'
      ? raw.my_team
      : raw.led_team && typeof raw.led_team === 'object'
      ? raw.led_team
      : raw.active_team && typeof raw.active_team === 'object'
      ? raw.active_team
      : raw.team && typeof raw.team === 'object'
      ? raw.team
      : raw.summary && typeof raw.summary === 'object'
      ? raw.summary
      : {};

  const rawTeamsSource =
    raw.teams ??
    raw.led_teams ??
    raw.my_teams ??
    raw.assigned_teams ??
    raw.team_streams ??
    projectHeader.teams ??
    raw.jobs ??
    projectHeader.jobs;

  const teamArray = asArray(rawTeamsSource);
  if (teamArray.length === 0 && Object.keys(teamHeader).length > 0 && (teamHeader.id || teamHeader.team_id || teamHeader.team_name || teamHeader.workers || teamHeader.members)) {
    teamArray.push(teamHeader);
  }

  const primaryTeam = teamArray.length === 1 ? teamArray[0] : {};
  const header = { ...primaryTeam, ...teamHeader, ...projectHeader };

  const headerAnalytics = {
    ...(primaryTeam.analytics && typeof primaryTeam.analytics === 'object' ? primaryTeam.analytics : {}),
    ...(teamHeader.analytics && typeof teamHeader.analytics === 'object' ? teamHeader.analytics : {}),
    ...(projectHeader.analytics && typeof projectHeader.analytics === 'object' ? projectHeader.analytics : {}),
    ...(raw.team_analytics && typeof raw.team_analytics === 'object' ? raw.team_analytics : {}),
    ...(raw.analytics && typeof raw.analytics === 'object' ? raw.analytics : {}),
    ...(raw.metrics && typeof raw.metrics === 'object' ? raw.metrics : {}),
    ...(raw.team_metrics && typeof raw.team_metrics === 'object' ? raw.team_metrics : {}),
    ...(raw.stats && typeof raw.stats === 'object' ? raw.stats : {}),
    ...(header.task_status_counts ? { task_status_counts: header.task_status_counts } : {}),
    ...(header.total_tasks !== undefined ? { total_tasks: header.total_tasks } : {}),
    ...(header.tasks_completed !== undefined ? { tasks_completed: header.tasks_completed } : {}),
    ...(header.completed_tasks !== undefined ? { completed_tasks: header.completed_tasks } : {}),
    ...(header.task_status_counts?.completed !== undefined
      ? { tasks_completed: header.task_status_counts.completed, completed_tasks: header.task_status_counts.completed }
      : {}),
    ...(header.completion_percent !== undefined
      ? { completion_percent: header.completion_percent, task_completion_percent: header.completion_percent }
      : {}),
    ...(header.team_size !== undefined
      ? { team_size: header.team_size }
      : header.worker_count !== undefined
      ? { team_size: header.worker_count }
      : {}),
    ...(header.health_state !== undefined ? { health_state: header.health_state } : {}),
    ...(header.health_reason !== undefined ? { health_reason: header.health_reason } : {}),
    ...(header.computed_at !== undefined ? { computed_at: header.computed_at } : {}),
    ...(header.schedule ? { schedule: header.schedule } : {}),
  };

  const normalizedTeams = teamArray.map((t) => {
    const lead = t?.team_lead_profile || t?.team_lead || null;
    const leadParts = splitPersonName(lead);
    const leadName =
      t?.lead_name ||
      `${leadParts.firstname} ${leadParts.lastname}`.trim();
    const workers = asArray(
      t?.workers || t?.members || t?.team_members || t?.employed_worker_info || t?.employees || t?.roster
    ).map((w) => {
      const names = splitPersonName(w);
      return {
        ...w,
        firstname: w?.firstname || names.firstname,
        lastname: w?.lastname ?? w?.surname ?? names.lastname,
      };
    });
    const resolvedTid = t?.team_id ?? t?.id ?? t?.job_id ?? null;
    return {
      ...t,
      id: t?.id ?? resolvedTid,
      team_id: resolvedTid,
      lead_name: leadName || undefined,
      workers,
    };
  });

  const directMembers = asArray(
    raw.members ||
      raw.team_members ||
      raw.workers ||
      raw.employees ||
      raw.roster ||
      header.members ||
      header.workers
  ).map((m) => {
    const names = splitPersonName(m);
    return {
      ...m,
      firstname: m?.firstname || names.firstname,
      lastname: m?.lastname ?? m?.surname ?? names.lastname,
    };
  });

  const teamTasks = normalizedTeams.flatMap((t) =>
    flattenItemsGroup(t?.tasks || t?.recent_tasks || t?.items)
  );

  const combinedItems = deduplicateItemsList([
    ...flattenItemsGroup(raw.pending_items),
    ...flattenItemsGroup(raw.exception_items),
    ...flattenItemsGroup(raw.recent_tasks),
    ...flattenItemsGroup(raw.recent_items),
    ...flattenItemsGroup(raw.tasks),
    ...flattenItemsGroup(raw.items),
    ...flattenItemsGroup(raw.personal_items, 'personal'),
    ...flattenItemsGroup(raw.supervised_items, 'supervised'),
    ...flattenItemsGroup(raw.pending_reviews, 'supervised'),
    ...flattenItemsGroup(raw.review_queue, 'supervised'),
    ...flattenItemsGroup(raw.team_tasks, 'supervised'),
    ...flattenItemsGroup(raw.assigned_tasks),
    ...flattenItemsGroup(raw.deliverables),
    ...flattenItemsGroup(header.recent_tasks),
    ...flattenItemsGroup(header.tasks),
    ...teamTasks,
  ]);

  const activityFeed = asArray(
    raw.activity_feed || raw.activity_stream || raw.recent_activity || raw.activities
  );

  const resolvedProjectId =
    projectHeader.id ??
    projectHeader.project_id ??
    raw.project_id ??
    header.project_id ??
    raw.id ??
    overviewResponse.project_id ??
    fallbackId;

  const resolvedTitle =
    projectHeader.project_title ||
    projectHeader.title ||
    projectHeader.name ||
    raw.project_title ||
    raw.project_name ||
    raw.title ||
    raw.name ||
    overviewResponse.project_title ||
    header.project_title ||
    header.title ||
    header.team_name ||
    'Untitled Project';

  const resolvedTeamId =
    raw.team_id ??
    overviewResponse.team_id ??
    teamHeader.team_id ??
    (teamHeader.id !== undefined &&
    teamHeader.id !== null &&
    String(teamHeader.id) !== String(resolvedProjectId)
      ? teamHeader.id
      : null) ??
    (normalizedTeams.length === 1
      ? normalizedTeams[0]?.team_id ?? normalizedTeams[0]?.id ?? null
      : null) ??
    null;

  const merged = {
    ...raw,
    ...header,
    id: resolvedProjectId,
    project_id: resolvedProjectId,
    ...(resolvedTeamId !== null ? { team_id: resolvedTeamId } : {}),
    project_title: resolvedTitle,
    title: resolvedTitle,
    workspace_name:
      raw.business_name ??
      header.workspace_name ??
      raw.workspace_name ??
      '',
    analytics: headerAnalytics,
    schedule:
      projectHeader.schedule ??
      teamHeader.schedule ??
      raw.schedule ??
      header.schedule ??
      null,
    teams: normalizedTeams,
    jobs: normalizedTeams,
    members: directMembers,
    tasks: deduplicateItemsList([
      ...flattenItemsGroup(raw.tasks ?? header.tasks),
      ...combinedItems.filter((i) => (i?.item_type || 'task') === 'task'),
    ]),
    recent_tasks: combinedItems,
    activity_feed: activityFeed,
    milestones: asArray(raw.milestones ?? header.milestones),
    position:
      raw.position ??
      raw.viewer_position ??
      raw.project_position ??
      raw.user_position ??
      overviewResponse.position ??
      header.position ??
      null,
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
    return { items: [], tasks: [], entries: [], personal: [], supervised: [], available: [], summaryCounts: null, total: 0 };
  }

  const rawItems = itemsResponse.items ?? itemsResponse.data ?? itemsResponse;
  let items = [];
  let tasks = [];
  let entries = [];
  let personal = [];
  let supervised = [];
  let available = [];

  if (Array.isArray(rawItems)) {
    items = deduplicateItemsList(rawItems);
    tasks = items.filter((i) => (i?.item_type || 'task') === 'task');
    entries = items.filter((i) => i?.item_type === 'entry');
  } else if (rawItems && typeof rawItems === 'object') {
    personal = deduplicateItemsList([
      ...flattenItemsGroup(rawItems.personal, 'personal'),
      ...flattenItemsGroup(rawItems.personal_items, 'personal'),
      ...flattenItemsGroup(rawItems.personal_tasks, 'personal'),
    ]);
    supervised = deduplicateItemsList([
      ...flattenItemsGroup(rawItems.supervised, 'supervised'),
      ...flattenItemsGroup(rawItems.supervised_items, 'supervised'),
      ...flattenItemsGroup(rawItems.supervised_tasks, 'supervised'),
      ...flattenItemsGroup(rawItems.team_items, 'supervised'),
    ]);
    available = deduplicateItemsList([
      ...flattenItemsGroup(rawItems.available, 'available'),
      ...flattenItemsGroup(rawItems.available_items, 'available'),
    ]);

    const listTasks = flattenItemsGroup(rawItems.tasks);
    const listEntries = flattenItemsGroup(rawItems.entries);
    const listAll = flattenItemsGroup(rawItems.all || rawItems.items || rawItems.feed || rawItems.list);

    const streamCombined = deduplicateItemsList([
      ...supervised,
      ...personal,
      ...available,
    ]);

    if (listAll.length > 0 || streamCombined.length > 0) {
      items = deduplicateItemsList([...listAll, ...streamCombined]);
      tasks =
        listTasks.length > 0
          ? deduplicateItemsList(listTasks)
          : items.filter((i) => (i?.item_type || 'task') === 'task');
      entries =
        listEntries.length > 0
          ? deduplicateItemsList(listEntries)
          : items.filter((i) => i?.item_type === 'entry');
    } else {
      tasks = deduplicateItemsList(listTasks).map((t) => ({ ...t, item_type: t.item_type || 'task' }));
      entries = deduplicateItemsList(listEntries).map((e) => ({ ...e, item_type: e.item_type || 'entry' }));
      items = deduplicateItemsList([...tasks, ...entries]);
    }
  }

  return {
    items,
    tasks,
    entries,
    personal,
    supervised,
    available,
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
    return { teams: [], members: [], unassignedEmployees: [], potentialHires: [], position: null, teamId: null };
  }

  const td = teamsResponse.teams_data ?? teamsResponse.data ?? teamsResponse;
  let teams = Array.isArray(td)
    ? td
    : asArray(
        td.teams ||
          td.project_teams ||
          td.jobs ||
          td.led_teams ||
          td.my_teams ||
          td.assigned_teams ||
          td.supervised_teams ||
          td.active_teams ||
          td.team_streams ||
          td.records
      );

  if (teams.length === 0 && td && typeof td === 'object' && !Array.isArray(td)) {
    const singular =
      td.team ||
      td.my_team ||
      td.led_team ||
      td.active_team ||
      td.team_header ||
      td.team_summary ||
      td.team_overview;
    if (singular && typeof singular === 'object') {
      teams = [singular];
    } else if (
      !td.project_title &&
      (td.team_id !== undefined ||
        td.team_name !== undefined ||
        td.job_title !== undefined ||
        td.team_lead_id !== undefined ||
        td.lead_id !== undefined ||
        td.team_lead !== undefined ||
        td.team_lead_profile !== undefined)
    ) {
      teams = [td];
    }
  }

  teams = teams
    .filter((t) => t && typeof t === 'object')
    .map((t) => {
      const resolvedId = t.id ?? t.team_id ?? t.job_id ?? null;
      const resolvedTeamId = t.team_id ?? t.id ?? t.job_id ?? null;
      return {
        ...t,
        ...(resolvedId !== null ? { id: resolvedId } : {}),
        ...(resolvedTeamId !== null ? { team_id: resolvedTeamId } : {}),
      };
    });

  const memberMap = new Map();
  const addMember = (m, teamMeta = null) => {
    if (!m || typeof m !== 'object') return;
    const key = m.user_id ?? m.id ?? m.email;
    if (key === undefined || key === null) return;
    const names = splitPersonName(m);
    if (!memberMap.has(String(key))) {
      memberMap.set(String(key), {
        ...m,
        id: m.id ?? m.user_id,
        user_id: m.user_id ?? m.id,
        firstname: m.firstname || names.firstname,
        lastname: m.lastname ?? m.surname ?? names.lastname,
        employee_role: m.employee_role ?? m.functional_role ?? m.role ?? m.title ?? 'Member',
        team_name:
          m.team_name ??
          teamMeta?.team_name ??
          teamMeta?.name ??
          teamMeta?.job_title ??
          teamMeta?.title ??
          '',
        team_id: m.team_id ?? teamMeta?.id ?? teamMeta?.team_id ?? null,
      });
    }
  };

  asArray(
    td?.members ||
      td?.team_members ||
      td?.assigned_members ||
      td?.workers ||
      td?.employees ||
      td?.roster ||
      td?.team_roster
  ).forEach((m) => addMember(m, teams[0] || null));

  const potentialHires = [];
  const seenHires = new Set();
  const addCandidate = (hire, teamMeta = null) => {
    if (!hire || typeof hire !== 'object') return;
    const hKey = hire?.id ?? hire?.user_id ?? hire?.candidate_id ?? hire?.email;
    if (hKey !== undefined && !seenHires.has(String(hKey))) {
      seenHires.add(String(hKey));
      const names = splitPersonName(hire);
      potentialHires.push({
        ...hire,
        id: hire.id ?? hire.candidate_id ?? hire.user_id,
        firstname: hire.firstname || names.firstname,
        lastname: hire.lastname ?? hire.surname ?? names.lastname,
        jobTitle:
          hire.jobTitle ||
          hire.team_name ||
          teamMeta?.team_name ||
          teamMeta?.name ||
          teamMeta?.job_title ||
          teamMeta?.title ||
          '',
        matchScore: hire.expertise_score
          ? Math.round(hire.expertise_score * 10)
          : hire.match_score ?? hire.total_score ?? 85,
      });
    }
  };

  asArray(
    td?.potential_hires ||
      td?.potential_hire_info ||
      td?.candidates ||
      td?.shortlisted_candidates ||
      td?.interview_scorecards
  ).forEach((hire) => addCandidate(hire, teams[0] || null));

  teams.forEach((team) => {
    const teamMembers = asArray(
      team.members ||
        team.team_members ||
        team.workers ||
        team.employed_worker_info ||
        team.employees ||
        team.roster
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

    const candidates = asArray(
      team.potential_hire_info ||
        team.potential_hires ||
        team.candidates ||
        team.shortlisted_candidates ||
        team.interview_scorecards
    );
    candidates.forEach((hire) => addCandidate(hire, team));
  });

  const unassignedEmployees = asArray(
    td?.unassigned_employees || td?.available_employees || td?.organization_employees
  );

  const members = Array.from(memberMap.values());
  const fallbackTeamId =
    teams[0]?.team_id ??
    teams[0]?.id ??
    td?.team_id ??
    teamsResponse?.team_id ??
    members.find((m) => m?.team_id !== null && m?.team_id !== undefined)?.team_id ??
    null;

  return {
    teams,
    members,
    unassignedEmployees,
    potentialHires,
    position: td?.position ?? teamsResponse.position ?? null,
    teamId: fallbackTeamId,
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
