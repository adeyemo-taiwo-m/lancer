import React, { useCallback, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import RoleBasedAnalytics from '../../../Components/Analytics/RoleBasedAnalytics';
import useAxiosGetRequest from '../../../hooks/services/useAxiosGetRequest';
import useGetAuth from '../../../utils/useGetAuth';
import {
  extractApiErrorMessage,
  hasAnalyticsMetrics,
  resolveAnalyticsAudience,
} from '../../../utils/analytics/metrics';
import { extractProjectTeams } from '../../../utils/api/projectAdapters';

const AnalyticsComponent = ({ project, onViewDetails }) => {
  const { id: routeId } = useParams();
  const projectId = project?.id || routeId || sessionStorage.getItem('PROJECT_ID');
  const getAuth = useGetAuth();
  const authData = useMemo(() => getAuth(), [getAuth]);
  const userId = authData?.user_id ?? authData?.id;

  const needsTeamsFetch = Boolean(
    projectId && (!project?.teams || project.teams.length === 0)
  );
  const {
    responseData: teamsResponse,
    isLoading: isTeamsLoading,
  } = useAxiosGetRequest(needsTeamsFetch ? `projects/${projectId}/teams` : null);

  const isTeamsPending = needsTeamsFetch && !teamsResponse && isTeamsLoading;

  const extractedTeamsData = useMemo(
    () => (teamsResponse ? extractProjectTeams(teamsResponse) : null),
    [teamsResponse]
  );

  const projectTeams = useMemo(() => {
    if (Array.isArray(project?.teams) && project.teams.length > 0) {
      return project.teams;
    }
    return extractedTeamsData?.teams || [];
  }, [project?.teams, extractedTeamsData]);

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
        {
          ...(project || {}),
          teams: projectTeams,
          position: project?.position ?? extractedTeamsData?.position,
        },
        authData,
        'project_lead'
      ),
    [project, projectTeams, extractedTeamsData?.position, authData]
  );

  const activeTeam = useMemo(() => {
    const pool = ledTeams.length > 0 ? ledTeams : projectTeams;
    if (pool.length === 0) return null;
    if (selectedTeamId) {
      const match = pool.find(
        (t) => String(t?.id ?? t?.team_id ?? t?.job_id) === String(selectedTeamId)
      );
      if (match) return match;
    }
    return pool[0];
  }, [ledTeams, projectTeams, selectedTeamId]);

  const singleMemberTeamId = useMemo(() => {
    if (initialAudience !== 'team_lead') return null;
    const candidates = [
      ...(Array.isArray(extractedTeamsData?.members) ? extractedTeamsData.members : []),
      ...(Array.isArray(project?.members) ? project.members : []),
    ]
      .map((m) => m?.team_id)
      .filter((tid) => tid !== undefined && tid !== null && tid !== '');
    const distinct = Array.from(new Set(candidates.map(String)));
    return distinct.length === 1 ? candidates[0] : null;
  }, [initialAudience, extractedTeamsData?.members, project?.members]);

  const activeTeamId =
    activeTeam?.team_id ??
    activeTeam?.id ??
    activeTeam?.job_id ??
    project?.team_id ??
    extractedTeamsData?.teamId ??
    singleMemberTeamId ??
    null;

  const teamAnalyticsEndpoint = activeTeamId
    ? `analytics?scope=team&team_id=${encodeURIComponent(activeTeamId)}`
    : null;

  const projectScopeEndpoint = projectId
    ? `analytics?scope=project&project_id=${encodeURIComponent(projectId)}`
    : null;

  const personaScopeEndpoint = projectId
    ? `analytics?project_id=${encodeURIComponent(projectId)}`
    : null;

  const isTeamScopedAudience = initialAudience === 'team_lead' || initialAudience === 'worker';
  const preferTeamScope = isTeamScopedAudience && Boolean(teamAnalyticsEndpoint);

  const shouldFetchTeamInitial = preferTeamScope;

  const {
    responseData: teamInitialRes,
    errorMessage: teamInitialError,
    isLoading: isTeamInitialLoading,
    refetch: refetchTeamInitial,
  } = useAxiosGetRequest(shouldFetchTeamInitial ? teamAnalyticsEndpoint : null);

  const teamInitialErrorMsg = extractApiErrorMessage(teamInitialError);
  const teamInitialHasMetrics = hasAnalyticsMetrics(teamInitialRes?.analytics);

  // Avoid firing scope=project for Team Leads/Workers (which triggers 403 + token_refresh),
  // and wait until teams finish loading before choosing a fallback when position/teams are unresolved.
  const canQueryProjectEndpoint = !isTeamsPending && (
    !isTeamScopedAudience
      ? Boolean(projectScopeEndpoint)
      : !teamAnalyticsEndpoint ||
        (!isTeamInitialLoading &&
          (Boolean(teamInitialErrorMsg) || (teamInitialRes && !teamInitialHasMetrics)))
  );

  const projectRequestEndpoint = canQueryProjectEndpoint
    ? isTeamScopedAudience
      ? personaScopeEndpoint
      : projectScopeEndpoint
    : null;

  const {
    responseData: projectAnalyticsRes,
    errorMessage: projectAnalyticsError,
    isLoading: isProjectLoading,
    refetch: refetchProject,
  } = useAxiosGetRequest(projectRequestEndpoint);

  const projectErrorMsg = extractApiErrorMessage(projectAnalyticsError);
  const projectHasMetrics = hasAnalyticsMetrics(projectAnalyticsRes?.analytics);

  // Secondary team fetch for cases where project position wasn't known upfront and
  // the project analytics response revealed team_lead or failed/returned empty metrics.
  const shouldFetchTeamFallback =
    !shouldFetchTeamInitial &&
    Boolean(teamAnalyticsEndpoint) &&
    (projectAnalyticsRes?.position === 'team_lead' ||
      (!isProjectLoading && !projectHasMetrics));

  const {
    responseData: teamFallbackRes,
    errorMessage: teamFallbackError,
    isLoading: isTeamFallbackLoading,
    refetch: refetchTeamFallback,
  } = useAxiosGetRequest(shouldFetchTeamFallback ? teamAnalyticsEndpoint : null);

  const teamAnalyticsRes = shouldFetchTeamInitial ? teamInitialRes : teamFallbackRes;
  const teamErrorMsg = shouldFetchTeamInitial
    ? teamInitialErrorMsg
    : extractApiErrorMessage(teamFallbackError);
  const isTeamLoading = shouldFetchTeamInitial ? isTeamInitialLoading : isTeamFallbackLoading;

  const useTeamAnalytics = Boolean(
    teamAnalyticsRes && hasAnalyticsMetrics(teamAnalyticsRes.analytics)
  );
  const activeResponse = useTeamAnalytics
    ? teamAnalyticsRes
    : projectHasMetrics
    ? projectAnalyticsRes
    : teamAnalyticsRes || projectAnalyticsRes;

  const activeEndpoint = useTeamAnalytics
    ? teamAnalyticsEndpoint
    : projectHasMetrics
    ? projectRequestEndpoint
    : teamAnalyticsEndpoint || projectRequestEndpoint;

  const activeErrorMsg =
    useTeamAnalytics || projectHasMetrics
      ? null
      : teamErrorMsg || projectErrorMsg || null;

  const handleRetry = useCallback(() => {
    if (shouldFetchTeamInitial) {
      refetchTeamInitial();
    } else if (shouldFetchTeamFallback) {
      refetchTeamFallback();
    }
    if (projectRequestEndpoint) {
      refetchProject();
    }
  }, [
    shouldFetchTeamInitial,
    shouldFetchTeamFallback,
    projectRequestEndpoint,
    refetchTeamInitial,
    refetchTeamFallback,
    refetchProject,
  ]);

  const resolvedAudience = useMemo(() => {
    if (initialAudience === 'team_lead') return initialAudience;
    const pos = activeResponse?.position ?? project?.position ?? extractedTeamsData?.position;
    if (pos) {
      return resolveAnalyticsAudience(
        { ...(project || {}), position: pos, teams: projectTeams },
        authData,
        initialAudience
      );
    }
    return initialAudience;
  }, [activeResponse?.position, project, extractedTeamsData?.position, projectTeams, authData, initialAudience]);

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
      position:
        activeResponse?.position ??
        project?.position ??
        extractedTeamsData?.position ??
        resolvedAudience,
      analytics: {
        ...(project?.analytics || {}),
        ...(activeTeam?.analytics || {}),
        ...(backendAnalytics && typeof backendAnalytics === 'object' ? backendAnalytics : {}),
      },
    };
  }, [
    project,
    projectId,
    activeResponse,
    activeTeam,
    activeTeamId,
    projectTeams,
    extractedTeamsData?.position,
    resolvedAudience,
  ]);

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
        isLoading={isTeamsPending || isProjectLoading || isTeamLoading}
        error={activeErrorMsg}
        onRetry={handleRetry}
      />
    </div>
  );
};

export default AnalyticsComponent;
