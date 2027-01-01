import React from 'react';
import {
  User,
  UserPlus,
  Mail,
  Globe,
  VideoIcon,
  Trash2,
  RotateCcw,
  Eye,
  ExternalLink,
  CalendarPlus,
  Archive,
  CheckCircle,
  Users,
} from 'lucide-react';
import LoadingOverlay from '@/components/Custom/Shared/LoadingOverlay';
import TableSkeleton from '@/components/Custom/Shared/TableSkeleton';
import {
  TableFrame,
  TableStatusBadge,
  TablePersonCell,
  TableMonoCell,
  TableActionButton,
  TableEmptyState,
} from '@/components/CustomUI/DataTablePrimitives';
import type { Applicant } from '@/types/recruitment';

interface ApplicantTableProps {
  loading: boolean;
  isRefetching: boolean;
  filteredApplicants: Applicant[];
  onAssign: (applicant: Applicant) => void;
  onSchedule: (applicant: Applicant) => void;
  onJoinInterview?: (applicant: Applicant) => void;
  onReject: (applicant: Applicant) => void;
  onRestore: (applicant: Applicant) => void;
  onViewDocuments: (applicant: Applicant) => void;
  onDelete: (applicant: Applicant) => void;
  onViewDetails: (applicant: Applicant) => void;
  onConfirm?: (applicant: Applicant) => void;
  isArchiveHired?: boolean;
}

const formatApplicantDate = (dateString: string | undefined): string => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const ApplicantTable: React.FC<ApplicantTableProps> = ({
  loading,
  isRefetching,
  filteredApplicants,
  onAssign,
  onSchedule,
  onJoinInterview,
  onReject,
  onRestore,
  onViewDocuments,
  onDelete,
  onViewDetails,
  onConfirm,
  isArchiveHired = false,
}) => {
  const hasScheduledInterview = (app: Applicant): boolean => {
    return Boolean(
      app.interviewLink &&
        (app.stage === 'Initial Interview' || app.stage === 'Final Interview')
    );
  };

  if (loading) return <TableSkeleton rows={8} cols={5} />;

  return (
    <div className="relative flex-1 min-h-[380px]">
      <LoadingOverlay isVisible={isRefetching} message="Refreshing data..." />
      <TableFrame>
        <table className="saas-table min-w-[1000px]">
          <thead>
            {isArchiveHired ? (
              <tr>
                <th className="text-left">Applicant</th>
                <th className="text-left">Position</th>
                <th className="text-left">Department</th>
                <th className="text-left">Duty type</th>
                <th className="text-left">Schedule</th>
              </tr>
            ) : (
              <tr>
                <th className="text-left">Applicant</th>
                <th className="text-left">Applied for</th>
                <th className="text-left">Interviewer</th>
                <th className="text-left">Documents</th>
                <th className="text-left">Status</th>
                <th className="text-right">Actions</th>
              </tr>
            )}
          </thead>
          <tbody>
            {filteredApplicants.length > 0 ? (
              filteredApplicants.map((app) => {
                const fullName = `${app.firstName || ''} ${app.lastName || ''}`.trim() || 'Applicant';

                return (
                  <tr key={app.id}>
                    {isArchiveHired ? (
                      <>
                        <td>
                          <TablePersonCell
                            name={fullName}
                            subtitle={app.email}
                            showAvatar
                          />
                        </td>
                        <td className="font-medium text-zinc-900">
                          {app.jobTitle || 'General application'}
                        </td>
                        <td className="text-zinc-700">
                          {app.jobDepartment || 'HR'}
                        </td>
                        <td>
                          <TableStatusBadge
                            label={app.jobDutyType || 'Standard'}
                            tone={app.jobDutyType === 'Irregular' ? 'amber' : 'blue'}
                            showDot={false}
                          />
                        </td>
                        <td>
                          <div className="flex flex-wrap items-center gap-2">
                            <TableStatusBadge
                              label={app.jobEmploymentType || 'Permanent'}
                              tone="zinc"
                              showDot={false}
                            />
                            {app.isConfirmed && (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                                <CheckCircle className="w-3.5 h-3.5" />
                                Confirmed
                              </span>
                            )}
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td>
                          <div className="flex items-start gap-3">
                            <TablePersonCell
                              name={fullName}
                              subtitle={app.email}
                              showAvatar
                            />
                          </div>
                          <div className="mt-1.5 pl-11">
                            <span
                              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm border text-xs font-medium ${
                                app.source === 'email'
                                  ? 'bg-sky-50 text-sky-800 border-sky-200'
                                  : 'bg-zinc-50 text-zinc-700 border-zinc-200'
                              }`}
                            >
                              {app.source === 'email' ? (
                                <Mail className="w-3 h-3" />
                              ) : (
                                <Globe className="w-3 h-3" />
                              )}
                              {app.source === 'email' ? 'Email' : 'Website'}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="text-sm font-medium text-zinc-900">
                            {app.jobId === null || app.jobId === undefined ? (
                              <TableStatusBadge label="General" tone="zinc" showDot={false} />
                            ) : (
                              app.jobTitle
                            )}
                          </div>
                          <div className="mt-0.5">
                            <TableMonoCell value={formatApplicantDate(app.createdAt)} tone="muted" className="text-xs" />
                          </div>
                        </td>
                        <td>
                          {app.interviewerName ? (
                            <span className="inline-flex items-center gap-1.5 text-sm text-zinc-800">
                              <User className="w-3.5 h-3.5 text-zinc-500" />
                              {app.interviewerName}
                            </span>
                          ) : (
                            <span className="text-zinc-400 italic">Unassigned</span>
                          )}
                        </td>
                        <td>
                          <TableActionButton
                            variant="bordered"
                            onClick={() => onViewDocuments(app)}
                            title="View all documents"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Docs</span>
                          </TableActionButton>
                        </td>
                        <td>
                          <TableStatusBadge label={app.status || app.stage} />
                        </td>
                        <td className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            {app.stage === 'Hired' && onConfirm && (
                              <TableActionButton
                                variant="primary"
                                onClick={() => onConfirm(app)}
                                title="Confirm for duty"
                                aria-label={`Confirm ${fullName}`}
                              >
                                <CheckCircle className="w-4 h-4" />
                              </TableActionButton>
                            )}

                            <TableActionButton
                              onClick={() => onViewDetails(app)}
                              title="View profile"
                              aria-label={`View profile for ${fullName}`}
                            >
                              <ExternalLink className="w-4 h-4" />
                            </TableActionButton>

                            {!app.interviewerName && (
                              <TableActionButton
                                onClick={() => onAssign(app)}
                                title="Assign interviewer"
                                aria-label={`Assign interviewer to ${fullName}`}
                              >
                                <UserPlus className="w-4 h-4" />
                              </TableActionButton>
                            )}

                            {app.interviewerName && !['Hired', 'Rejected'].includes(app.stage) && (
                              <TableActionButton
                                onClick={() => onSchedule(app)}
                                title="Schedule interview"
                                aria-label={`Schedule interview for ${fullName}`}
                              >
                                <CalendarPlus className="w-4 h-4" />
                              </TableActionButton>
                            )}

                            {hasScheduledInterview(app) && onJoinInterview && (
                              <TableActionButton
                                variant="primary"
                                onClick={() => onJoinInterview(app)}
                                title="Join interview"
                              >
                                <VideoIcon className="w-3.5 h-3.5" />
                                <span>Join</span>
                              </TableActionButton>
                            )}

                            {!['Hired', 'Rejected'].includes(app.stage) && (
                              <TableActionButton
                                variant="danger"
                                onClick={() => onReject(app)}
                                title="Archive applicant"
                                aria-label={`Archive ${fullName}`}
                              >
                                <Archive className="w-4 h-4" />
                              </TableActionButton>
                            )}

                            {app.stage === 'Rejected' && (
                              <TableActionButton
                                variant="primary"
                                onClick={() => onRestore(app)}
                                title="Restore applicant"
                                aria-label={`Restore ${fullName}`}
                              >
                                <RotateCcw className="w-4 h-4" />
                              </TableActionButton>
                            )}

                            {app.stage === 'Rejected' && (
                              <TableActionButton
                                variant="danger"
                                onClick={() => onDelete(app)}
                                title="Delete applicant"
                                aria-label={`Delete ${fullName}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </TableActionButton>
                            )}
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                );
              })
            ) : (
              <TableEmptyState
                colSpan={isArchiveHired ? 5 : 6}
                icon={<Users className="w-5 h-5" strokeWidth={1.75} />}
                title="No applicants found"
                description="No applicants match your current filters."
              />
            )}
          </tbody>
        </table>
      </TableFrame>
    </div>
  );
};

export default ApplicantTable;
