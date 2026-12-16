import { useState } from 'react';
import { Pagination } from './Pagination';

export function DataTable({
  columns = [],
  data = [],
  rowKey = 'id',
  emptyMessage = 'No records found.',
  paginated = true,
  defaultPageSize = 5,
  pageSizeOptions = [5, 10, 20, 50],
  itemLabel = 'records',
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const totalPages = Math.max(1, Math.ceil(data.length / Math.max(1, pageSize)));
  const safePage = Math.min(page, totalPages);
  const visibleRows = paginated
    ? data.slice((safePage - 1) * pageSize, safePage * pageSize)
    : data;

  return (
    <>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key} style={column.headerStyle}>
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              visibleRows.map((row, rowIndex) => (
                <tr key={row[rowKey] ?? rowIndex}>
                  {columns.map((column) => (
                    <td key={column.key} style={column.cellStyle}>
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {paginated && data.length > 0 && (
        <Pagination
          totalItems={data.length}
          currentPage={safePage}
          pageSize={pageSize}
          pageSizeOptions={pageSizeOptions}
          onPageChange={setPage}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setPage(1);
          }}
          itemLabel={itemLabel}
        />
      )}
    </>
  );
}
