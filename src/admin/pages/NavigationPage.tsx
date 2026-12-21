import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button, Modal, Form, Input, InputNumber, Switch, Select, Tag } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import { useCrud } from '../hooks/useCrud'
import { CodeChip, DataTable, OrderBadge } from '../components/DataTable'
import { PageHeader } from '../components/MediaUrlInput'
import { I18nInput } from '../components/I18nFields'
import { prepareI18nSave, rowToFormI18n } from '../lib/i18nForm'
import type { NavItem } from '../types/database'

type NavRow = NavItem & { children?: NavRow[] }

export function NavigationPage() {
  const { t } = useTranslation()
  const { query, create, update, remove } = useCrud<NavItem>({
    table: 'nav_items',
    queryKey: ['nav_items'],
  })
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<NavItem | null>(null)
  const [form] = Form.useForm()

  const parents = useQuery({
    queryKey: ['nav_parents'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('nav_items')
        .select('id, label')
        .is('parent_id', null)
        .order('sort_order')
      if (error) throw error
      return data ?? []
    },
  })

  const openModal = (row?: NavRow) => {
    setEditing(row ?? null)
    form.setFieldsValue(
      row
        ? rowToFormI18n({ ...row, children: undefined } as never, ['label'])
        : { sort_order: (query.data?.length ?? 0) + 1, is_visible: true, parent_id: null },
    )
    setOpen(true)
  }

  const onSave = async () => {
    const values = await form.validateFields()
    const payload = { ...prepareI18nSave(values, ['label']), parent_id: values.parent_id || null }
    if (editing) await update.mutateAsync({ id: editing.id, ...payload })
    else await create.mutateAsync(payload)
    setOpen(false)
  }

  // Children nest under their parent so the table mirrors the site menu.
  const tree = useMemo<NavRow[]>(() => {
    const rows = query.data ?? []
    const bySort = (a: NavItem, b: NavItem) => a.sort_order - b.sort_order
    return rows
      .filter((r) => !r.parent_id)
      .sort(bySort)
      .map((root) => {
        const children = rows.filter((r) => r.parent_id === root.id).sort(bySort)
        return children.length ? { ...root, children } : { ...root }
      })
  }, [query.data])

  const parentLabel = (id: string | null) =>
    parents.data?.find((p) => p.id === id)?.label ?? (id ? '—' : 'Əsas')

  return (
    <div>
      <PageHeader
        title={t('nav.navigation')}
        extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>{t('common.add')}</Button>}
      />
      <DataTable<NavRow>
        key={tree.length}
        loading={query.isLoading}
        data={tree}
        searchKeys={['label', 'href']}
        statusKey="is_visible"
        onToggleStatus={(row, v) => update.mutate({ id: row.id, is_visible: v })}
        onEdit={(row) => openModal(row)}
        onDelete={(row) => remove.mutate(row.id)}
        pageSize={50}
        tableProps={{ expandable: { defaultExpandAllRows: true, indentSize: 28 } }}
        columns={[
          {
            title: t('common.label'),
            dataIndex: 'label',
            render: (_, row) =>
              row.parent_id ? (
                <span className="text-[#151c16]">{row.label}</span>
              ) : (
                <span className="font-semibold text-[#151c16]">{row.label}</span>
              ),
          },
          { title: 'Link', dataIndex: 'href', render: (v) => <CodeChip>{v}</CodeChip> },
          {
            title: 'Valideyn',
            dataIndex: 'parent_id',
            width: 170,
            render: (_, row) =>
              row.parent_id ? (
                <span className="text-xs text-[#6b7568]">↳ {parentLabel(row.parent_id)}</span>
              ) : (
                <Tag bordered={false} color="green">
                  {t('table.topLevel')}
                  {row.children?.length ? ` · ${row.children.length} ${t('table.subItems')}` : ''}
                </Tag>
              ),
          },
          { title: t('common.order'), dataIndex: 'sort_order', width: 80, align: 'center', render: (v) => <OrderBadge value={v} /> },
        ]}
      />
      <Modal title={editing ? t('common.edit') : t('common.add')} open={open} onCancel={() => setOpen(false)} onOk={onSave} width={520}>
        <Form form={form} layout="vertical" className="mt-4">
          <p className="mb-3 text-xs text-slate-500">{t('common.contentLang')}</p>
          <Form.Item name="label_i18n" label={t('common.label')} rules={[{ required: true }]}><I18nInput /></Form.Item>
          <Form.Item name="href" label="URL" rules={[{ required: true }]}><Input placeholder="/haqqimizda" /></Form.Item>
          <Form.Item name="parent_id" label="Valideyn menyu">
            <Select
              allowClear
              placeholder="Əsas menyu (valideynsiz)"
              options={parents.data?.map((p) => ({ value: p.id, label: p.label }))}
            />
          </Form.Item>
          <Form.Item name="sort_order" label={t('common.order')}><InputNumber className="w-full" min={0} /></Form.Item>
          <Form.Item name="is_visible" label={t('common.visible')} valuePropName="checked"><Switch /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
