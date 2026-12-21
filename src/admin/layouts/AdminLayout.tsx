import { useMemo, useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Button, Avatar, Dropdown } from 'antd'
import {
  DashboardOutlined,
  SettingOutlined,
  PictureOutlined,
  MenuOutlined,
  TeamOutlined,
  AppstoreOutlined,
  BarChartOutlined,
  ClusterOutlined,
  StarOutlined,
  FileTextOutlined,
  ReadOutlined,
  LogoutOutlined,
  UserOutlined,
  FormOutlined,
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../contexts/AuthContext'
import { LanguageSwitcher } from '../components/LanguageSwitcher'

const { Header, Content } = Layout

const ADMIN_BASE = '/admin'

/** Menu keys are relative to the admin root; this maps them to real URLs. */
const toPath = (key: string) => (key === '/' ? ADMIN_BASE : ADMIN_BASE + key)

const SIDER_WIDTH = 260
const SIDER_COLLAPSED_WIDTH = 80

const MENU_KEYS = [
  { key: '/', icon: <DashboardOutlined />, labelKey: 'nav.dashboard' },
  { key: '/settings', icon: <SettingOutlined />, labelKey: 'nav.settings' },
  { key: '/media', icon: <PictureOutlined />, labelKey: 'nav.media' },
  { key: '/navigation', icon: <MenuOutlined />, labelKey: 'nav.navigation' },
  { key: '/team', icon: <TeamOutlined />, labelKey: 'nav.team' },
  { key: '/services', icon: <AppstoreOutlined />, labelKey: 'nav.services' },
  { key: '/stats', icon: <BarChartOutlined />, labelKey: 'nav.stats' },
  { key: '/partners', icon: <ClusterOutlined />, labelKey: 'nav.partners' },
  { key: '/why-us', icon: <StarOutlined />, labelKey: 'nav.whyUs' },
  { key: '/blog', icon: <FileTextOutlined />, labelKey: 'nav.blog' },
  { key: '/academy', icon: <ReadOutlined />, labelKey: 'nav.academy' },
  { key: '/inquiries', icon: <FormOutlined />, labelKey: 'nav.inquiries' },
] as const

export function AdminLayout() {
  const { t } = useTranslation()
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { user, signOut } = useAuth()

  const menuItems = useMemo(
    () => MENU_KEYS.map((item) => ({ key: item.key, icon: item.icon, label: t(item.labelKey) })),
    [t],
  )

  const selectedKey = MENU_KEYS.find((m) =>
    location.pathname === toPath(m.key) || (m.key !== '/' && location.pathname.startsWith(toPath(m.key))),
  )?.key ?? '/'

  const siderWidth = collapsed ? SIDER_COLLAPSED_WIDTH : SIDER_WIDTH

  return (
    <Layout className="min-h-screen">
      <Layout.Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={SIDER_WIDTH}
        collapsedWidth={SIDER_COLLAPSED_WIDTH}
        className="admin-sider"
        style={{ background: '#0d110e' }}
      >
        <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-white/[0.06] px-5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#b9d3a0]/30 bg-[#3f5e3a] text-sm font-semibold text-[#eef1ea]">
            A
          </div>
          {!collapsed && (
            <span className="text-sm font-semibold tracking-tight text-[#eef1ea]">
              Abacus <span className="font-normal text-[#b9d3a0]">{t('common.admin')}</span>
            </span>
          )}
        </div>
        <div className="admin-sider-menu">
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[selectedKey]}
            items={menuItems}
            onClick={({ key }) => navigate(toPath(key))}
            style={{ background: 'transparent', borderInlineEnd: 'none' }}
          />
        </div>
      </Layout.Sider>

      <Layout style={{ marginLeft: siderWidth, minHeight: '100vh', transition: 'margin-left 0.2s' }}>
        <Header
          className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#e6ebe2] backdrop-blur"
          style={{ background: 'rgba(255,255,255,0.85)', padding: '0 32px', lineHeight: 'normal', height: 64 }}
        >
          <span className="flex items-center gap-2 text-[13px] text-[#98a394]">
            Abacus
            <span aria-hidden>/</span>
            <span className="font-medium text-[#151c16]">{menuItems.find((m) => m.key === selectedKey)?.label}</span>
          </span>
          <div className="flex items-center gap-3">
          <a href="/" target="_blank" rel="noreferrer" className="hidden text-xs font-medium !text-[#3f5e3a] hover:underline sm:inline">
            abacusaudit.az ↗
          </a>
          <LanguageSwitcher />
          <Dropdown
            menu={{
              items: [
                {
                  key: 'logout',
                  icon: <LogoutOutlined />,
                  label: t('common.logout'),
                  onClick: () => signOut(),
                },
              ],
            }}
          >
            <Button type="text" className="flex items-center gap-2">
              <Avatar size="small" icon={<UserOutlined />} className="!bg-[#3f5e3a]" />
              <span className="hidden sm:inline">{user?.email}</span>
            </Button>
          </Dropdown>
          </div>
        </Header>
        <Content className="admin-content mx-auto w-full max-w-[1400px] p-4 md:p-8">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
