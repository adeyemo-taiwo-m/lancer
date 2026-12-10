import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import RoleBasedAnalytics from '../../../Components/Analytics/RoleBasedAnalytics';
import useAxiosGetRequest from '../../../hooks/services/useAxiosGetRequest';
import useGetAuth from '../../../utils/useGetAuth';
import { resolveAnalyticsAudience } from '../../../utils/analytics/metrics';
import { extractProjectTeams } from '../../../utils/api/projectAdapters';

const hasAnalyticsMetrics = (payload) => {
  if (!payload || typeof payload !== 'object') return false;
  return Boolean(
    payload.task_status_counts ||
      payload.tasks_completed !== undefined ||
      payload.total_tasks !== undefined ||
      payload.worker_leaderboard ||
      payload.team_comparisons ||
      payload.teams_breakdown ||
      payload.milestone_analytics ||
      payload.goal_analytics
  );
};

const AnalyticsComponent = ({ project, onViewDetails }) => {
  const { id: routeId } = useParams();
  const projectId = project?.id || routeId || sessionStorage.getItem('PROJECT_ID');
  const getAuth = useGetAuth();
  const authData = useMemo(() => getAuth(), [getAuth]);
  const userId = authData?.user_id ?? authData?.id;

  const { responseData: teamsResponse } = useAxiosGetRequest(
    projectId && (!project?.teams || project.teams.length === 0)
      ? `projects/${projectId}/teams`
      : null
  );

  const projectTeams = useMemo(() => {
    if (Array.isArray(project?.teams) && project.teams.length > 0) {
      return project.teams;
    }
    if (teamsResponse) {
      return extractProjectTeams(teamsResponse).teams;
    }
    return [];
  }, [project?.teams, teamsResponse]);

  const ledTeams = useMemo(() => {
    if (userId === undefined || userId === null) return [];
    const uid = String(userId);
    return projectTeams.filter((t) => {
      const leadId =
        t?.lead_id ??
        t?.team_lead_id ??
        t?.team_lead_profile?.id ??
        t?.team_lead_profile?.user_id ??
        t?.team_lead?.id ??
        t?.team_lead?.user_id;
      return leadId !== undefined && leadId !== null && String(leadId) === uid;
    });
  }, [projectTeams, userId]);

  const [selectedTeamId, setSelectedTeamId] = useState(null);

  const initialAudience = useMemo(
    () =>
      resolveAnalyticsAudience(
        { ...(project || {}), teams: projectTeams },
        authData,
        'project_lead'
      ),
    [project, projectTeams, authData]
  );

  const activeTeam = useMemo(() => {
    const pool = ledTeams.length > 0 ? ledTeams : projectTeams;
    if (pool.length === 0) return null;
    if (selectedTeamId) {
      const match = pool.find((t) => String(t?.id ?? t?.team_id) === String(selectedTeamId));
      if (match) return match;
    }
    return pool[0];
  }, [ledTeams, projectTeams, selectedTeamId]);

  const activeTeamId = activeTeam?.id ?? activeTeam?.team_id ?? project?.team_id ?? null;

  const projectAnalyticsEndpoint = projectId
    ? `analytics?scope=project&project_id=${encodeURIComponent(projectId)}`
    : null;

  const teamAnalyticsEndpoint = activeTeamId
    ? `analytics?scope=team&team_id=${encodeURIComponent(activeTeamId)}`
    : null;

  const preferTeamScope = initialAudience === 'team_lead' && Boolean(teamAnalyticsEndpoint);

  // Load the project scope for every audience. Team analytics is preferred for
  // Team Leads, but the project response is required as a safe fallback when
  // the team analytics query fails on the backend.
  const { responseData: projectAnalyticsRes, isLoading: isProjectLoading } =
    useAxiosGetRequest(projectAnalyticsEndpoint);

  const shouldFetchTeamScope =
    Boolean(teamAnalyticsEndpoint) &&
    (preferTeamScope ||
      projectAnalyticsRes?.position === 'team_lead' ||
      (!isProjectLoading && !hasAnalyticsMetrics(projectAnalyticsRes?.analytics)));

  const { responseData: teamAnalyticsRes, isLoading: isTeamLoading } =
    useAxiosGetRequest(shouldFetchTeamScope ? teamAnalyticsEndpoint : null);

  const useTeamAnalytics = Boolean(
    teamAnalyticsRes && hasAnalyticsMetrics(teamAnalyticsRes.analytics)
  );
  const activeResponse = useTeamAnalytics
    ? teamAnalyticsRes
    : projectAnalyticsRes || teamAnalyticsRes;

  const activeEndpoint = useTeamAnalytics
    ? teamAnalyticsEndpoint
    : projectAnalyticsEndpoint;

  const resolvedAudience = useMemo(() => {
    if (initialAudience === 'team_lead') return initialAudience;
    const pos = activeResponse?.position ?? project?.position;
    if (pos) {
      return resolveAnalyticsAudience(
        { ...(project || {}), position: pos, teams: projectTeams },
        authData,
        initialAudience
      );
    }
    return initialAudience;
  }, [activeResponse?.position, project, projectTeams, authData, initialAudience]);

  const mergedEntity = useMemo(() => {
    const backendAnalytics = activeResponse?.analytics;
    if (!project && !backendAnalytics && !activeTeam) return null;
    return {
      ...(project || {}),
      ...(activeTeam && resolvedAudience === 'team_lead' ? activeTeam : {}),
      ...(backendAnalytics && typeof backendAnalytics === 'object' ? backendAnalytics : {}),
      id:
        resolvedAudience === 'team_lead' && activeTeamId
          ? activeTeamId
          : project?.id ?? projectId,
      project_id: project?.id ?? projectId,
      team_id: activeTeamId,
      teams: projectTeams,
      position: activeResponse?.position ?? project?.position ?? resolvedAudience,
      analytics: {
        ...(project?.analytics || {}),
        ...(activeTeam?.analytics || {}),
        ...(backendAnalytics && typeof backendAnalytics === 'object' ? backendAnalytics : {}),
      },
    };
  }, [project, projectId, activeResponse, activeTeam, activeTeamId, projectTeams, resolvedAudience]);

  const teamSelectorPool = ledTeams.length > 1 ? ledTeams : [];

  return (
    <div className="space-y-4">
      {resolvedAudience === 'team_lead' && teamSelectorPool.length > 1 && (
        <div className="flex items-center justify-end">
          <label className="flex items-center gap-2 text-xs text-gray-600">
            <span>Team stream:</span>
            <select
              value={activeTeamId ?? ''}
              onChange={(e) => setSelectedTeamId(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-1.5 bg-white text-gray-800 text-xs font-medium"
            >
              {teamSelectorPool.map((t, idx) => {
                const tid = t?.id ?? t?.team_id ?? idx;
                return (
                  <option key={tid} value={tid}>
                    {t?.team_name || t?.name || t?.job_title || `Team ${idx + 1}`}
                  </option>
                );
              })}
            </select>
          </label>
        </div>
      )}
      <RoleBasedAnalytics
        entity={mergedEntity}
        fallbackAudience={resolvedAudience}
        endpointBase={activeEndpoint}
        extractEntity={(data) => {
          const analyticsPayload = data?.analytics || data?.team || data?.project || data;
          return {
            ...(project || {}),
            ...(activeTeam && resolvedAudience === 'team_lead' ? activeTeam : {}),
            ...(analyticsPayload && typeof analyticsPayload === 'object' ? analyticsPayload : {}),
            position: data?.position ?? project?.position ?? resolvedAudience,
            analytics: {
              ...(project?.analytics || {}),
              ...(analyticsPayload && typeof analyticsPayload === 'object' ? analyticsPayload : {}),
            },
          };
        }}
        onViewDetails={onViewDetails}
        isLoading={isProjectLoading || isTeamLoading}
      />
    </div>
  );
};

export default AnalyticsComponent;
