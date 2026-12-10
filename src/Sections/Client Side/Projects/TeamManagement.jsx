import { useState, useEffect, useCallback } from 'react';
import { MessageSquare, Trash2, UserPlus } from 'lucide-react';
import { useParams } from 'react-router-dom';
import Modal from '../../../utils/modal/modal';
import useAxiosPrivate from '../../../Components/axios/useAxiosPrivate';
import TableComponent from '../../../utils/table/TableComponent';
import Pagination from '../../../utils/components/pagination';
import usePost from '../../../hooks/services/usePost';
import { toast } from 'react-toastify';
import { extractProjectTeams } from '../../../utils/api/projectAdapters';

const EMPLOYEE_URL = 'employee';
const TeamManagementDashboard = ({ project = null }) => {
  const { id: routeId } = useParams();
  const projectId = project?.id ?? project?.project_id ?? routeId ?? sessionStorage.getItem('PROJECT_ID');

  const [teams, setTeams] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [potentialHires, setPotentialHires] = useState([]);
  const [error, setError] = useState(null);
  const [isLoadingTeams, setIsLoadingTeams] = useState(false);
  const [employeeModal, setEmployeeModal] = useState(false);
  const [employeeRecords, setEmployeeRecords] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [assignedTeams, setAssignedTeams] = useState([{ title: '--select team--', id: 0, value: '' }]);
  const [metaData, setMetaData] = useState({
    total: 0,
    page: 1,
    per_page: 10,
  });
  const request = useAxiosPrivate();
  const { postData, loading, success, data } = usePost();

  const fetchTeams = useCallback(async () => {
    if (!projectId) {
      setError('No project data provided');
      return;
    }
    setIsLoadingTeams(true);
    setError(null);
    try {
      const response = await request.get(`projects/${projectId}/teams`);
      const extracted = extractProjectTeams(response?.data);
      const fallback = project
        ? extractProjectTeams({
            teams_data: {
              teams: project.teams || project.jobs || [],
              members: project.members || [],
            },
          })
        : { teams: [], members: [], potentialHires: [] };

      setTeams(extracted.teams.length > 0 ? extracted.teams : fallback.teams);
      setTeamMembers(extracted.members.length > 0 ? extracted.members : fallback.members);
      setPotentialHires(
        extracted.potentialHires.length > 0 ? extracted.potentialHires : fallback.potentialHires
      );
      if (extracted.unassignedEmployees.length > 0) {
        setEmployeeRecords(extracted.unassignedEmployees);
      }
    } catch (err) {
      if (project) {
        const fallback = extractProjectTeams({
          teams_data: {
            teams: project.teams || project.jobs || [],
            members: project.members || [],
          },
        });
        setTeams(fallback.teams);
        setTeamMembers(fallback.members);
        setPotentialHires(fallback.potentialHires);
      } else {
        setError(
          err?.response?.data?.error_message ||
            err?.message ||
            'Failed to load project teams.'
        );
      }
    } finally {
      setIsLoadingTeams(false);
    }
  }, [projectId, project, request]);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  const getEmployees = useCallback(async (page = 1, perPage = 10) => {
    setLoadingEmployees(true);
    try {
      const response = await request.get(`${EMPLOYEE_URL}?page=${page}&per_page=${perPage}`);
      if (response.status === 200 || response.status === 201) {
        const { total = 0, per_page = perPage, page: currentPage = page, employees = [] } =
          response.data || {};
        setEmployeeRecords(Array.isArray(employees) ? employees : []);
        setMetaData({ per_page, page: currentPage, total });
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.error_message ||
          err?.message ||
          'Failed to fetch organization employees.'
      );
    } finally {
      setLoadingEmployees(false);
    }
  }, [request]);

  useEffect(() => {
    if (employeeModal) {
      getEmployees(metaData.page, metaData.per_page);
    }
  }, [employeeModal, getEmployees, metaData.page, metaData.per_page]);

  useEffect(() => {
    if (success) {
      if (data?.message) toast.success(data.message);
      setEmployeeModal(false);
      setAssignedTeams([{ title: '--select team--', id: 0, value: '' }]);
      fetchTeams();
    }
  }, [success, data?.message, fetchTeams]);

  const getAvailableTeams = () => {
    const source = teams.length > 0 ? teams : project?.teams || project?.jobs || [];
    const mapped = source.map((t) => ({
      title: t.team_name || t.name || t.job_title || t.title || `Team ${t.id}`,
      id: t.id ?? t.team_id,
      value: t.id ?? t.team_id,
    }));
    setAssignedTeams([{ title: '--select team--', id: 0, value: '' }, ...mapped]);
  };

  const getActiveUser = (isActive) => {
    if (isActive === false) return 'Offline';
    if (isActive === true) return 'Online';
    return 'Active';
  };

  const handleAddMember = (member) => {
    if (!selectedTeamId || Number(selectedTeamId) === 0) {
      toast.error('Please select a team before adding this member.');
      return;
    }
    const payload = {
      action: 'add_employee',
      employee_id: member.user_id ?? member.id,
      team_id: Number(selectedTeamId),
    };
    postData(`projects/${projectId}/teams`, payload);
  };

  const handleChange = (e) => {
    e.preventDefault();
    setSelectedTeamId(e?.target?.value || '');
  };

  const columns = [
    { columnLabel: 'Name', render: (row) => <span className='text-sm'> {`${row.firstname || ''} ${row.lastname || ''}`.trim()} </span>, id: 1 },
    { columnLabel: 'Role', render: (row) => <span className='text-sm'> {row.employee_role || row.position || 'Member'} </span>, id: 2 },
    { columnLabel: 'Email', render: (row) => <span className='text-sm'> {row.email} </span>, id: 3 },
    {
      columnLabel: 'Status',
      render: (row) => {
        const status = getActiveUser(row.is_online ?? row.is_active);
        return (
          <span className={`${status === 'Offline' ? 'text-gray-500' : 'text-green-600'} text-sm`}>
            {status}
          </span>
        );
      },
      id: 4,
    },
    {
      columnLabel: 'Add to',
      render: () => (
        <select onChange={handleChange} value={selectedTeamId} className='border border-gray-300 p-2 rounded-lg'>
          {assignedTeams.map((a, index) => (
            <option key={a.id || index} value={a.value}>
              {a.title}
            </option>
          ))}
        </select>
      ),
      id: 5,
    },
    {
      columnLabel: '',
      render: (row) => (
        <span className='text-sm text-blue-600 hover:font-semibold cursor-pointer' onClick={() => handleAddMember(row)}>
          Add
        </span>
      ),
      id: 6,
    },
  ];

  const handlePagination = (page) => {
    getEmployees(page, metaData.per_page);
  };

  const handlePageSize = (per_page) => {
    getEmployees(1, per_page);
  };

  const getInitials = (firstname, lastname, fallbackName = '') => {
    const first = firstname?.[0]?.toUpperCase() || '';
    const last = lastname?.[0]?.toUpperCase() || '';
    if (first || last) return `${first}${last}`;
    const parts = String(fallbackName || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return 'U';
  };

  const handleEmployeeCloseModal = (open) => {
    setEmployeeModal((p) => p !== open);
    setAssignedTeams([{ title: '--select team--', id: 0, value: '' }]);
    setSelectedTeamId('');
  };

  const getSkillTags = (skill) => {
    const skillMap = {
      'graphics designer': ['Content Strategy', 'SEO', 'Social Media'],
      'seo expert': ['Data Visualization', 'SQL', 'Business Intelligence'],
      'content writer': ['Content Strategy', 'Copywriting', 'SEO'],
      'web developer': ['React', 'Node.js', 'TypeScript'],
      'data analyst': ['Data Visualization', 'SQL', 'Business Intelligence']
    };
    return skillMap[skill?.toLowerCase()] || ['Design', 'Marketing', 'Strategy'];
  };

  const handleAddToTeam = () => {};
  const handleInvite = () => {};
  const handleMessage = () => {};
  const handleDelete = () => {};

  if (isLoadingTeams) {
    return (
      <div className="flex items-center justify-center w-full h-full bg-gray-50 py-12">
        <p className="text-gray-500">Loading project teams...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center w-full h-full bg-gray-50 py-12">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gray-50 overflow-y-auto third-font">
      <div className="w-full px-8 py-6">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
          
          </div>
          <button
            type="button"
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
            onClick={() => {
              setEmployeeModal(true);
              getAvailableTeams();
            }}
          >
            <UserPlus size={18} />
            Add Employee
          </button>
        </div>

        {/* Current Team Members */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Current Team</h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Message</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"></th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {teamMembers.length > 0 ? (
                  teamMembers.map((member) => (
                    <tr key={member.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                            {getInitials(member.firstname, member.lastname, member.full_name || member.name || member.email)}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {`${member.firstname || ''} ${member.lastname || ''}`.trim() ||
                                member.full_name ||
                                member.name ||
                                member.email ||
                                'Team Member'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-gray-700">{member.skill ?? member.employee_role ?? member.role ?? 'Member'}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-gray-600">{member.email}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleMessage(member)}
                          className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
                        >
                          <MessageSquare size={16} />
                          Message
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          onClick={() => handleDelete(member)}
                          className="text-red-500 hover:text-red-700 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                      No team members yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Potential Hires */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Potential Hire</h3>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {potentialHires.length > 0 ? (
              potentialHires.map((hire) => (
                <div key={hire.id} className="bg-white border border-[#E5E7EB] rounded-xl p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-[#F3E8FF] flex items-center justify-center text-[#7E22CE] font-bold text-lg flex-shrink-0">
                      {getInitials(hire.firstname, hire.lastname)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-gray-900 truncate">
                        {hire.firstname} {hire.lastname}
                      </h3>
                      <p className="text-sm text-gray-600 truncate">{hire.jobTitle}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {getSkillTags(hire.skill).map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center justify-start gap-2 mb-1">
                      <span className="text-xs font-medium text-gray-600">Match score:</span>
                      <span className="text-xs font-bold text-gray-900">{hire.matchScore}%</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAddToTeam(hire)}
                      className="px-4 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                    >
                      Add to Team
                    </button>
                    <button
                      onClick={() => handleInvite(hire)}
                      className="px-4 py-2 bg-white border border-[#E5E7EB] text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors whitespace-nowrap"
                    >
                      Invite
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-gray-500">
                No potential hires available
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
      <Modal open={employeeModal} onClose={handleEmployeeCloseModal} modalTitle={'Add Employee'} 
        modalSubTitle={<span className='text-sm opacity-60'>Employee are added to workspace and can be assigned <br /> project immediately</span>} >
            <div className='relative w-full h-[stretch] '>
            { loading && <div className='absolute inset-0 flex justify-center items-center z-1 animate-pulse bg-transparent backdrop-blur-md'>Loading...</div>}
            <div>

              {loadingEmployees && <div className="text-center text-sm">Fetching View Employees Records...</div>}
              {employeeRecords && <TableComponent tableBodyList={employeeRecords} tableHeadList={columns} />}
              {employeeRecords && <Pagination totalPages={metaData.total} perPage={metaData.per_page} currentPage={metaData.page} 
                onNext={handlePagination} onPrevious={handlePagination} onPageSizeChange={handlePageSize}/>}
            </div>
          </div>
      </Modal>
    </div>
  );
};

export default TeamManagementDashboard;