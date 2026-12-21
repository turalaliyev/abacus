import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Form, Input, Button, Card, Typography, message } from 'antd'
import { LockOutlined, MailOutlined } from '@ant-design/icons'
import { useAuth } from '../contexts/AuthContext'

export function LoginPage() {
  const [loading, setLoading] = useState(false)
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/admin'

  const onFinish = async (values: { email: string; password: string }) => {
    setLoading(true)
    try {
      await signIn(values.email, values.password)
      message.success('Xoş gəldiniz!')
      navigate(from, { replace: true })
    } catch (e) {
      message.error((e as Error).message || 'Giriş uğursuz oldu')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0d110e] p-4">
      <div aria-hidden className="absolute left-1/2 top-1/2 h-[80vh] w-[80vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(63,94,58,0.55),transparent_62%)] blur-2xl" />
      <Card className="relative w-full max-w-md !rounded-[24px] shadow-2xl" variant="borderless">
        <div className="mb-8 text-center">
          <img src="/logo.png" alt="Abacus Audit" className="mx-auto mb-6 h-10 w-auto" />
          <Typography.Title level={3} className="!mb-1">
            Abacus Admin
          </Typography.Title>
          <Typography.Text type="secondary">İdarəetmə panelinə daxil olun</Typography.Text>
        </div>
        <Form layout="vertical" onFinish={onFinish} size="large">
          <Form.Item
            name="email"
            rules={[{ required: true, type: 'email', message: 'E-poçt daxil edin' }]}
          >
            <Input prefix={<MailOutlined />} placeholder="E-poçt" />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Şifrə daxil edin' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Şifrə" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading} className="!h-11 !rounded-full">
            Daxil ol
          </Button>
        </Form>
        <Typography.Paragraph type="secondary" className="!mt-6 !mb-0 text-center text-xs">
          Admin istifadəçisini Supabase Dashboard → Authentication → Users bölməsində yaradın.
        </Typography.Paragraph>
      </Card>
    </div>
  )
}
