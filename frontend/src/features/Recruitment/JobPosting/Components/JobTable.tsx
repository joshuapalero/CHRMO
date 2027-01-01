import React from 'react';
import { SquarePen, Trash2, Briefcase } from 'lucide-react';
import TableSkeleton from '@components/Custom/Shared/TableSkeleton';
import {
  TableFrame,
  TableStatusBadge,
  TableMonoCell,
  TableActionButton,
  TableEmptyState,
} from '@/components/CustomUI/DataTablePrimitives';
import { Job } from '@/types';

interface JobTableProps {
  loading: boolean;
  filteredJobs: Job[];
  onEdit: (job: Job) => void;
  onDelete: (job: Job) => void;
  onView: (job: Job) => void;
}

const formatDate = (dateString?: string): string => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const JobTable: React.FC<JobTableProps> = ({
  loading,
  filteredJobs,
  onEdit,
  onDelete,
  onView,
}) => {
  if (loading) return <TableSkeleton rows={8} cols={6} />;

  return (
    <TableFrame>
      <table className="saas-table min-w-[960px]">
        <thead>
          <tr>
            <th className="text-left">Status</th>
            <th className="text-left">Job title</th>
            <th className="text-left">Department</th>
            <th className="text-left">Type</th>
            <th className="text-left">Application email</th>
            <th className="text-left">Posted date</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredJobs.length > 0 ? (
            filteredJobs.map((job) => (
              <tr
                key={job.id}
                className="cursor-pointer"
                onClick={() => onView(job)}
              >
                <td>
                  <TableStatusBadge label={job.status} />
                </td>
                <td className="font-medium text-zinc-950 whitespace-nowrap">
                  {job.title}
                </td>
                <td className="text-zinc-700 whitespace-nowrap">
                  {job.department}
                </td>
                <td className="text-zinc-700 whitespace-nowrap">
                  {job.employmentType || 'Full-time'}
                </td>
                <td className="whitespace-nowrap">
                  {job.applicationEmail ? (
                    <a
                      href={`mailto:${job.applicationEmail}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-emerald-700 hover:text-emerald-800 hover:underline"
                    >
                      {job.applicationEmail}
                    </a>
                  ) : (
                    <span className="text-zinc-400">—</span>
                  )}
                </td>
                <td>
                  {job.postedAt ? (
                    <TableMonoCell value={formatDate(job.postedAt)} />
                  ) : (
                    <span className="text-zinc-400 italic">Not posted</span>
                  )}
                </td>
                <td className="text-right">
                  <div className="inline-flex items-center justify-end gap-1">
                    <TableActionButton
                      stopPropagation
                      onClick={() => onEdit(job)}
                      title="Edit job posting"
                      aria-label={`Edit ${job.title}`}
                    >
                      <SquarePen className="w-4 h-4" />
                    </TableActionButton>
                    <TableActionButton
                      variant="danger"
                      stopPropagation
                      onClick={() => onDelete(job)}
                      title="Delete job posting"
                      aria-label={`Delete ${job.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </TableActionButton>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <TableEmptyState
              colSpan={7}
              icon={<Briefcase className="w-5 h-5" strokeWidth={1.75} />}
              title="No job postings found"
              description="No job postings match your current criteria."
            />
          )}
        </tbody>
      </table>
    </TableFrame>
  );
};

export default JobTable;
