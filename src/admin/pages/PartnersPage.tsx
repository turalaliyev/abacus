import { useState } from 'react'
import { Button, Modal, Form, InputNumber, Switch } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { useCrud } from '../hooks/useCrud'
import { DataTable, MediaCell, OrderBadge } from '../components/DataTable'
import { PageHeader, MediaUrlInput } from '../components/MediaUrlInput'
import { I18nInput } from '../components/I18nFields'
import { prepareI18nSave, rowToFormI18n } from '../lib/i18nForm'
import type { Partner } from '../types/database'

export function PartnersPage() {
  const { t } = useTranslation()
  const { query, create, update, remove } = useCrud<Partner>({ table: 'partners', queryKey: ['partners'] })
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Partner | null>(null)
  const [form] = Form.useForm()

  const openModal = (row?: Partner) => {
    setEditing(row ?? null)
    form.setFieldsValue(
      row
        ? rowToFormI18n(row as never, ['name'])
        : { sort_order: (query.data?.length ?? 0) + 1, is_published: true, logo_url: '' },
    )
    setOpen(true)
  }

  const onSave = async () => {
    const values = await form.validateFields()
    const payload = prepareI18nSave(values, ['name'])
    if (editing) await update.mutateAsync({ id: editing.id, ...payload })
    else await create.mutateAsync(payload)
    setOpen(false)
  }

  return (
    <div>
      <PageHeader title={t('nav.partners')} extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>{t('common.add')}</Button>} />
      <DataTable<Partner>
        loading={query.isLoading}
        data={query.data}
        searchKeys={['name']}
        statusKey="is_published"
        onToggleStatus={(row, v) => update.mutate({ id: row.id, is_published: v })}
        onEdit={openModal}
        onDelete={(row) => remove.mutate(row.id)}
        columns={[
          {
            title: 'Ad',
            dataIndex: 'name',
            render: (_, row) => <MediaCell src={row.logo_url} title={row.name} fit="contain" />,
          },
          { title: t('common.order'), dataIndex: 'sort_order', width: 80, align: 'center', render: (v) => <OrderBadge value={v} /> },
        ]}
      />
      <Modal title={editing ? t('common.edit') : t('common.add')} open={open} onCancel={() => setOpen(false)} onOk={onSave} width={520}>
        <Form form={form} layout="vertical" className="mt-4">
          <p className="mb-3 text-xs text-slate-500">{t('common.contentLang')}</p>
          <Form.Item name="name_i18n" label="Ad" rules={[{ required: true }]}><I18nInput /></Form.Item>
          <Form.Item name="logo_url" label="Loqo"><MediaUrlInput folder="partners" /></Form.Item>
          <Form.Item name="sort_order" label={t('common.order')}><InputNumber className="w-full" min={0} /></Form.Item>
          <Form.Item name="is_published" label={t('common.active')} valuePropName="checked"><Switch /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
