import { ChevronLeft, ChevronRight } from 'lucide-react';

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const tokens = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    tokens.push('ellipsis-left');
  }

  for (let p = windowStart; p <= windowEnd; p += 1) {
    tokens.push(p);
  }

  if (windowEnd < totalPages - 1) {
    tokens.push('ellipsis-right');
  }

  tokens.push(totalPages);
  return tokens;
}

export function Pagination({
  totalItems = 0,
  currentPage = 1,
  pageSize = 5,
  pageSizeOptions = [5, 10, 20, 50],
  onPageChange,
  onPageSizeChange,
  itemLabel = 'records',
  compact = false,
  standalone = false,
}) {
  if (!totalItems) return null;

  const safePageSize = Math.max(1, Number(pageSize) || 5);
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safePage - 1) * safePageSize + 1;
  const endIndex = Math.min(totalItems, safePage * safePageSize);
  const pageTokens = getPageNumbers(safePage, totalPages);

  const wrapperClass = [
    'pagination',
    compact ? 'pagination--compact' : '',
    standalone ? 'pagination--standalone' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const showSizeSelector =
    Boolean(onPageSizeChange) && Array.isArray(pageSizeOptions) && pageSizeOptions.length > 0;

  return (
    <div className={wrapperClass} role="navigation" aria-label="Pagination">
      <div className="pagination__meta">
        <span className="pagination__info">
          {compact ? (
            <>
              <strong>
                {startIndex}&ndash;{endIndex}
              </strong>{' '}
              of <strong>{totalItems}</strong>
            </>
          ) : (
            <>
              Showing{' '}
              <strong>
                {startIndex}&ndash;{endIndex}
              </strong>{' '}
              of <strong>{totalItems}</strong> {itemLabel}
            </>
          )}
        </span>

        {showSizeSelector && (
          <label className="pagination__size">
            <span>Rows</span>
            <select
              className="pagination__select"
              aria-label="Rows per page"
              value={safePageSize}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="pagination__controls">
        <button
          type="button"
          className="pagination__btn"
          aria-label="Previous page"
          disabled={safePage <= 1}
          onClick={() => onPageChange?.(safePage - 1)}
        >
          <ChevronLeft size={14} />
          {!compact && <span>Prev</span>}
        </button>

        {pageTokens.map((token) =>
          typeof token === 'string' ? (
            <span key={token} className="pagination__ellipsis" aria-hidden="true">
              &hellip;
            </span>
          ) : (
            <button
              key={token}
              type="button"
              className={`pagination__btn ${
                token === safePage ? 'pagination__btn--active' : ''
              }`}
              aria-current={token === safePage ? 'page' : undefined}
              onClick={() => onPageChange?.(token)}
            >
              {token}
            </button>
          ),
        )}

        <button
          type="button"
          className="pagination__btn"
          aria-label="Next page"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange?.(safePage + 1)}
        >
          {!compact && <span>Next</span>}
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
