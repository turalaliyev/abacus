import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Button, Empty, Input, Popconfirm, Switch, Table, Tooltip } from 'antd'
import type { TableColumnsType, TableProps } from 'antd'
import { DeleteOutlined, EditOutlined, SearchOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'

type Row = { id: string | number; children?: Row[] } & Record<string, unknown>

type StatusFilter = 'all' | 'on' | 'off'

type DataTableProps<T extends Row> = {
  data?: T[]
  loading?: boolean
  columns: TableColumnsType<T>
  /** Row fields the search box matches against (case-insensitive). */
  searchKeys?: (keyof T)[]
  /**
   * Boolean field that marks a row live (is_published / is_visible). Adds the
   * status filter and an inline switch column.
   */
  statusKey?: keyof T
  onToggleStatus?: (row: T, value: boolean) => void
  onEdit?: (row: T) => void
  onDelete?: (row: T) => void
  /** Extra buttons placed before edit/delete in the actions cell. */
  rowActions?: (row: T) => ReactNode
  /** Rendered on the right of the toolbar (e.g. extra filters). */
  toolbarExtra?: ReactNode
  pageSize?: number
  tableProps?: Omit<TableProps<T>, 'columns' | 'dataSource' | 'loading'>
}

function matches<T extends Row>(row: T, keys: (keyof T)[], q: string): boolean {
  if (keys.some((k) => String(row[k] ?? '').toLowerCase().includes(q))) return true
  return (row.children ?? []).some((c) => matches(c as T, keys, q))
}

/**
 * The one table every admin list uses: search, live/hidden filter, inline
 * publish switch, confirmed delete and consistent action buttons, so each
 * page only describes its own columns.
 */
export function DataTable<T extends Row>({
  data,
  loading,
  columns,
  searchKeys = [],
  statusKey,
  onToggleStatus,
  onEdit,
  onDelete,
  rowActions,
  toolbarExtra,
  pageSize = 20,
  tableProps,
}: DataTableProps<T>) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')

  const rows = useMemo(() => {
    let list = data ?? []
    if (statusKey && status !== 'all') {
      list = list.filter((r) => Boolean(r[statusKey]) === (status === 'on'))
    }
    const q = query.trim().toLowerCase()
    if (q && searchKeys.length) list = list.filter((r) => matches(r, searchKeys, q))
    return list
  }, [data, query, status, statusKey, searchKeys])

  const counts = useMemo(() => {
    const list = data ?? []
    const on = statusKey ? list.filter((r) => Boolean(r[statusKey])).length : 0
    return { all: list.length, on, off: list.length - on }
  }, [data, statusKey])

  const allColumns: TableColumnsType<T> = [...columns]

  if (statusKey) {
    allColumns.push({
      title: t('table.status'),
      dataIndex: statusKey as string,
      width: 170,
      render: (v: unknown, row) => (
        <label className="inline-flex cursor-pointer items-center gap-2.5">
          <Switch
            size="small"
            checked={Boolean(v)}
            disabled={!onToggleStatus}
            onChange={(checked) => onToggleStatus?.(row, checked)}
          />
          <span className={`text-[13px] ${v ? 'text-[#3f5e3a]' : 'text-[#98a394]'}`}>
            {v ? t('table.published') : t('table.hidden')}
          </span>
        </label>
      ),
    })
  }

  if (onEdit || onDelete || rowActions) {
    allColumns.push({
      title: <span className="sr-only">{t('table.actions')}</span>,
      key: '__actions',
      width: 132,
      align: 'right',
      render: (_, row) => (
        <div className="admin-row-actions inline-flex items-center justify-end gap-1.5">
          {rowActions?.(row)}
          {onEdit && (
            <Tooltip title={t('common.edit')}>
              <Button size="small" icon={<EditOutlined />} onClick={() => onEdit(row)} aria-label={t('common.edit')} />
            </Tooltip>
          )}
          {onDelete && (
            <Popconfirm
              title={t('table.confirmDelete')}
              description={t('table.confirmDeleteHint')}
              okText={t('table.delete')}
              cancelText={t('table.cancel')}
              okButtonProps={{ danger: true }}
              placement="topRight"
              onConfirm={() => onDelete(row)}
            >
              <Tooltip title={t('table.delete')}>
                <Button size="small" danger icon={<DeleteOutlined />} aria-label={t('table.delete')} />
              </Tooltip>
            </Popconfirm>
          )}
        </div>
      ),
    })
  }

  const tabs: { value: StatusFilter; label: string; count: number }[] = [
    { value: 'all', label: t('table.all'), count: counts.all },
    { value: 'on', label: t('table.published'), count: counts.on },
    { value: 'off', label: t('table.hidden'), count: counts.off },
  ]

  return (
    <div className="admin-table-card">
      <div className="flex min-h-14 flex-wrap items-stretch justify-between gap-x-6 border-b border-[#eef1ea] px-5">
        {statusKey ? (
          <div role="tablist" className="flex items-stretch gap-5">
            {tabs.map((tab) => {
              const active = status === tab.value
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatus(tab.value)}
                  className={`relative flex h-14 items-center gap-2 text-[13px] font-medium transition-colors ${
                    active ? 'text-[#151c16]' : 'text-[#6b7568] hover:text-[#151c16]'
                  }`}
                >
                  {tab.label}
                  <span
                    className={`rounded-full px-1.5 py-px text-[11px] tabular-nums ${
                      active ? 'bg-[#3f5e3a] text-white' : 'bg-[#eef1ea] text-[#6b7568]'
                    }`}
                  >
                    {tab.count}
                  </span>
                  {active && <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#3f5e3a]" />}
                </button>
              )
            })}
          </div>
        ) : (
          <div className="flex items-center text-[13px] text-[#6b7568]">
            <span>
              {t('table.total')}: <b className="font-semibold text-[#151c16]">{rows.length}</b> {t('table.items')}
            </span>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2 py-2.5">
          {toolbarExtra}
          {searchKeys.length > 0 && (
            <Input
              allowClear
              prefix={<SearchOutlined className="text-[#98a394]" />}
              placeholder={t('table.search')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="!w-full sm:!w-64"
            />
          )}
        </div>
      </div>

      <Table<T>
        rowKey="id"
        loading={loading}
        dataSource={rows}
        columns={allColumns}
        sticky={{ offsetHeader: 64 }}
        scroll={{ x: 'max-content' }}
        pagination={
          rows.length > pageSize
            ? { pageSize, showSizeChanger: true, pageSizeOptions: [10, 20, 50, 100], size: 'small' }
            : false
        }
        locale={{
          emptyText: (
            <Empty
              className="py-8"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <div>
                  <div className="font-medium text-[#151c16]">{t('table.empty')}</div>
                  <div className="text-xs text-[#6b7568]">{t('table.emptyHint')}</div>
                </div>
              }
            />
          ),
        }}
        rowClassName={(row) => (statusKey && !row[statusKey] ? 'admin-row-muted' : '')}
        {...tableProps}
      />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Cell helpers                                                                */
/* -------------------------------------------------------------------------- */

/** Square thumbnail that falls back to an initial when the URL is missing or dead. */
function Thumb({
  src,
  label,
  shape,
  fit,
}: {
  src?: string | null
  label: string
  shape: 'rounded' | 'circle'
  fit: 'cover' | 'contain'
}) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [src])
  const radius = shape === 'circle' ? 'rounded-full' : 'rounded-[10px]'
  if (!src || failed) {
    return (
      <div
        className={`grid h-10 w-10 shrink-0 place-items-center ${radius} border border-[#e6ebe2] bg-[#f4f6f1] text-sm font-semibold text-[#3f5e3a]`}
        aria-hidden
      >
        {label.charAt(0).toUpperCase() || '•'}
      </div>
    )
  }
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className={`h-10 w-10 shrink-0 ${radius} border border-[#e6ebe2] bg-white ${
        fit === 'contain' ? 'object-contain p-1' : 'object-cover'
      }`}
    />
  )
}

/** Thumbnail + two lines of text: the primary cell of most admin lists. */
export function MediaCell({
  src,
  title,
  subtitle,
  shape = 'rounded',
  fit = 'cover',
}: {
  src?: string | null
  title: ReactNode
  subtitle?: ReactNode
  shape?: 'rounded' | 'circle'
  fit?: 'cover' | 'contain'
}) {
  return (
    <div className="flex min-w-[240px] max-w-[460px] items-center gap-3">
      <Thumb src={src} label={typeof title === 'string' ? title : ''} shape={shape} fit={fit} />
      <div className="min-w-0 leading-tight">
        <div className="truncate text-[14px] font-medium text-[#151c16]">{title}</div>
        {subtitle && <div className="mt-1 truncate text-[12px] text-[#6b7568]">{subtitle}</div>}
      </div>
    </div>
  )
}

/** Small numeric pill for sort order. */
export function OrderBadge({ value }: { value: number }) {
  return (
    <span className="text-[13px] font-medium tabular-nums text-[#6b7568]">
      <span className="text-[#b5bdb1]">#</span>
      {value}
    </span>
  )
}

/** Monospace chip for slugs, paths and other identifiers. */
export function CodeChip({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-md bg-[#f4f6f1] px-1.5 py-0.5 font-mono text-[11.5px] text-[#4c5a49]">
      {children}
    </code>
  )
}
