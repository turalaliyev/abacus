import { useState } from 'react'
import { Button, Modal, Form, Input, Select, Image, Tag } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useCrud } from '../hooks/useCrud'
import { CodeChip, DataTable } from '../components/DataTable'
import { PageHeader, MediaUrlInput } from '../components/MediaUrlInput'
import type { MediaAsset } from '../types/database'

export function MediaPage() {
  const { query, create, update, remove } = useCrud<MediaAsset>({
    table: 'media_assets',
    queryKey: ['media_assets'],
    orderBy: { column: 'key' },
  })
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<MediaAsset | null>(null)
  const [form] = Form.useForm()

  const openModal = (row?: MediaAsset) => {
    setEditing(row ?? null)
    form.setFieldsValue(row ?? { media_type: 'image', url: '', key: '', alt_text: '' })
    setOpen(true)
  }

  const onSave = async () => {
    const values = await form.validateFields()
    if (editing) {
      await update.mutateAsync({ id: editing.id, ...values })
    } else {
      await create.mutateAsync(values)
    }
    setOpen(false)
  }

  return (
    <div>
      <PageHeader
        title="Media fayllar"
        subtitle="Loqo, hero video, poster və digər media URL-ləri"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>
            Əlavə et
          </Button>
        }
      />
      <DataTable<MediaAsset>
        loading={query.isLoading}
        data={query.data}
        searchKeys={['key', 'alt_text', 'url']}
        onEdit={openModal}
        onDelete={(row) => remove.mutate(row.id)}
        columns={[
          {
            title: 'Önizləmə',
            dataIndex: 'url',
            width: 120,
            render: (url, row) =>
              url ? (
                row.media_type === 'video' ? (
                  <video src={url} muted className="h-12 w-20 rounded-lg border border-[#e6ebe2] object-cover" />
                ) : (
                  <Image src={url} width={80} height={48} className="rounded-lg border border-[#e6ebe2] bg-white object-contain" />
                )
              ) : (
                <span className="text-[#98a394]">—</span>
              ),
          },
          {
            title: 'Açar (key)',
            dataIndex: 'key',
            render: (k, row) => (
              <div>
                <CodeChip>{k}</CodeChip>
                {row.alt_text && <div className="mt-1 max-w-[320px] truncate text-xs text-[#6b7568]">{row.alt_text}</div>}
              </div>
            ),
          },
          {
            title: 'Tip',
            dataIndex: 'media_type',
            width: 110,
            filters: [
              { text: 'image', value: 'image' },
              { text: 'video', value: 'video' },
            ],
            onFilter: (value, row) => row.media_type === value,
            render: (v) => <Tag bordered={false} color={v === 'video' ? 'gold' : 'green'}>{v}</Tag>,
          },
        ]}
      />
      <Modal
        title={editing ? 'Media redaktə' : 'Yeni media'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={onSave}
        confirmLoading={create.isPending || update.isPending}
        width={560}
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item name="key" label="Açar (məs: logo, hero_video)" rules={[{ required: true }]}>
            <Input disabled={!!editing} placeholder="logo" />
          </Form.Item>
          <Form.Item name="media_type" label="Tip" rules={[{ required: true }]}>
            <Select options={[
              { value: 'image', label: 'Şəkil' },
              { value: 'video', label: 'Video' },
            ]} />
          </Form.Item>
          <Form.Item name="url" label="URL" rules={[{ required: true }]}>
            <MediaUrlInput
              folder="media"
              accept={form.getFieldValue('media_type') === 'video' ? 'video/*' : 'image/*'}
            />
          </Form.Item>
          <Form.Item name="alt_text" label="Alt mətn"><Input /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
