import { useState } from 'react'
import { Button, Modal, Form, Input, Select, Switch, DatePicker, Tag, Tooltip } from 'antd'
import { EyeOutlined, PlusOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import { useCrud } from '../hooks/useCrud'
import { DataTable, MediaCell } from '../components/DataTable'
import { PageHeader, MediaUrlInput } from '../components/MediaUrlInput'
import { I18nInput, I18nRichText, I18nTextArea } from '../components/I18nFields'
import { prepareI18nSave, rowToFormI18n } from '../lib/i18nForm'
import type { BlogPost } from '../types/database'

export function BlogPage() {
  const { t } = useTranslation()
  const { query, create, update, remove } = useCrud<BlogPost>({
    table: 'blog_posts',
    queryKey: ['blog_posts'],
    orderBy: { column: 'published_at', ascending: false },
  })
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<BlogPost | null>(null)
  const [form] = Form.useForm()

  const openModal = (row?: BlogPost) => {
    setEditing(row ?? null)
    form.setFieldsValue(
      row
        ? { ...rowToFormI18n(row as never, ['title', 'excerpt', 'content', 'category']), published_at: dayjs(row.published_at) }
        : { post_type: 'xeberler', is_published: true, published_at: dayjs() },
    )
    setOpen(true)
  }

  const onSave = async () => {
    const values = await form.validateFields()
    const payload = {
      ...prepareI18nSave(values, ['title', 'excerpt', 'content', 'category']),
      published_at: values.published_at?.toISOString?.() ?? new Date().toISOString(),
    }
    if (editing) await update.mutateAsync({ id: editing.id, ...payload })
    else await create.mutateAsync(payload)
    setOpen(false)
  }

  return (
    <div>
      <PageHeader title={t('nav.blog')} extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>{t('common.add')}</Button>} />
      <DataTable<BlogPost>
        loading={query.isLoading}
        data={query.data}
        searchKeys={['title', 'category', 'slug']}
        statusKey="is_published"
        onToggleStatus={(row, v) => update.mutate({ id: row.id, is_published: v })}
        onEdit={openModal}
        onDelete={(row) => remove.mutate(row.id)}
        rowActions={(row) => (
          <Tooltip title={t('table.preview')}>
            <Button size="small" icon={<EyeOutlined />} href={`/bloq/${row.slug}`} target="_blank" />
          </Tooltip>
        )}
        columns={[
          {
            title: t('common.title'),
            dataIndex: 'title',
            render: (_, row) => <MediaCell src={row.cover_image_url} title={row.title} subtitle={row.category} />,
          },
          {
            title: 'Tip',
            dataIndex: 'post_type',
            width: 150,
            filters: [
              { text: 'Xəbərlər', value: 'xeberler' },
              { text: 'Qanunvericilik', value: 'qanunvericilik' },
            ],
            onFilter: (value, row) => row.post_type === value,
            render: (v) => (
              <Tag bordered={false} color={v === 'xeberler' ? 'green' : 'gold'}>
                {v === 'xeberler' ? 'Xəbərlər' : 'Qanunvericilik'}
              </Tag>
            ),
          },
          {
            title: 'Tarix',
            dataIndex: 'published_at',
            width: 130,
            sorter: (a, b) => dayjs(a.published_at).valueOf() - dayjs(b.published_at).valueOf(),
            render: (d) => <span className="tabular-nums text-[#6b7568]">{dayjs(d).format('DD.MM.YYYY')}</span>,
          },
        ]}
      />
      <Modal title={editing ? t('common.edit') : t('common.add')} open={open} onCancel={() => setOpen(false)} onOk={onSave} width={900}>
        <Form form={form} layout="vertical" className="mt-4">
          <p className="mb-3 text-xs text-slate-500">{t('common.contentLang')}</p>
          <Form.Item name="slug" label={t('common.slug')} rules={[{ required: true }]}><Input disabled={!!editing} /></Form.Item>
          <Form.Item name="title_i18n" label={t('common.title')} rules={[{ required: true }]}><I18nInput /></Form.Item>
          <Form.Item name="excerpt_i18n" label="Qısa təsvir" rules={[{ required: true }]}><I18nTextArea rows={2} /></Form.Item>
          <Form.Item name="content_i18n" label="Məzmun"><I18nRichText /></Form.Item>
          <div className="grid gap-4 md:grid-cols-2">
            <Form.Item name="category_i18n" label="Kateqoriya"><I18nInput /></Form.Item>
            <Form.Item name="post_type" label="Tip" rules={[{ required: true }]}>
              <Select options={[
                { value: 'xeberler', label: 'Xəbərlər' },
                { value: 'qanunvericilik', label: 'Qanunvericilik' },
              ]} />
            </Form.Item>
          </div>
          <Form.Item name="cover_image_url" label="Örtük şəkli"><MediaUrlInput folder="blog" /></Form.Item>
          <Form.Item name="published_at" label="Tarix"><DatePicker className="w-full" /></Form.Item>
          <Form.Item name="is_published" label={t('common.active')} valuePropName="checked"><Switch /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
