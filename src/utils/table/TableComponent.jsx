import React from "react";
import { normalizeTaskStatusKey } from "../analytics/metrics";

const STATUS_DOT_CLASSES = {
  "to-do": "bg-slate-400",
  "in-progress": "bg-blue-500",
  blocked: "bg-red-500",
  submitted: "bg-amber-500",
  returned: "bg-orange-500",
  completed: "bg-emerald-500",
  archived: "bg-gray-400",
};

const TableComponent = ({ tableHeadList, tableBodyList, taskId, taskInfo }) => {
  // tableHeadList items provide { id, columnLabel, render(row) }
  // tableBodyList is the API data array; taskId + taskInfo control optional expanded row metadata
  return (
    <div className="overflow-auto p-4">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            {tableHeadList?.map((tableHead, index) => (
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 tracking-wider text-nowrap"
                key={tableHead?.id ?? index}
              >
                {tableHead?.columnLabel}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(!tableBodyList || tableBodyList.length === 0) && (
            <tr>
              <td
                colSpan={tableHeadList?.length || 6}
                className="px-6 py-12 text-center text-gray-500"
              >
                No tasks found
              </td>
            </tr>
          )}

          {tableBodyList?.map((cells, index) => {
            const taskMetaData = taskInfo?.find((t) => t?.id === cells.id);
            const statusKey = normalizeTaskStatusKey(taskMetaData?.status);
            const dotClass = STATUS_DOT_CLASSES[statusKey] || "bg-gray-400";

            return (
              <React.Fragment key={cells?.id ?? index}>
                <tr className="hover:bg-gray-50 transition-colors">
                  {tableHeadList.map((cell, cellIdx) => (
                    <td key={cell?.id ?? cellIdx} className="px-4 py-3">
                      {cell.render(cells)}
                    </td>
                  ))}
                </tr>

                {/* Expanded row */}
                {taskId === cells.id && taskMetaData && taskId && (
                  <tr>
                    <td
                      colSpan={tableHeadList.length}
                      className="bg-gray-50 px-4 py-4 transition-all duration-300 ease-in-out"
                    >
                      <div className="rounded-xl border border-gray-200 bg-white p-6 flex flex-wrap items-start justify-between gap-6">
                        <div className="flex flex-col gap-4">
                          <div className="flex flex-col gap-1">
                            <small className="text-gray-500">Job Category</small>
                            <span>{taskMetaData.job_category ?? "--"}</span>
                          </div>

                          <div className="flex flex-col gap-1">
                            <small className="text-gray-500">Priority</small>
                            <span>{taskMetaData.priority ?? "--"}</span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-4">
                          <div className="flex flex-col gap-1">
                            <small className="text-gray-500">Review Status</small>
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                className={`h-2 w-2 rounded-full border border-transparent ${dotClass}`}
                              />
                              {taskMetaData.status ?? "--"}
                            </span>
                          </div>

                          <div className="flex flex-col gap-1">
                            <small className="text-gray-500">Score</small>
                            <span>
                              {taskMetaData.score !== undefined &&
                              taskMetaData.score !== null
                                ? taskMetaData.score
                                : "--"}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-4">
                          <div className="flex flex-col gap-1">
                            <small className="text-gray-500">Completion Time</small>
                            <span>
                              {taskMetaData.completion_time
                                ? `${taskMetaData.completion_time} ${
                                    taskMetaData.completion_time_unit || ""
                                  }`.trim()
                                : "--"}
                            </span>
                          </div>

                          <div className="flex flex-col gap-1">
                            <small className="text-gray-500">Submission Time</small>
                            <span>{taskMetaData.submission_time ?? "--"}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default TableComponent;
