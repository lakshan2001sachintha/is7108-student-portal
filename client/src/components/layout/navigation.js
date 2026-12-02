import {
  LayoutDashboard,
  UserRound,
  BookOpen,
  Library,
  Megaphone,
  FileText,
  Network,
  Users,
  Inbox,
  History,
} from 'lucide-react'

export const studentNav = [
  {
    section: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/profile', label: 'My Profile', icon: UserRound },
    ],
  },
  {
    section: 'Services',
    items: [
      { to: '/courses', label: 'Courses', icon: BookOpen },
      { to: '/library', label: 'Library', icon: Library, badge: 'SOAP' },
      { to: '/announcements', label: 'Announcements', icon: Megaphone },
      { to: '/requests', label: 'Requests', icon: FileText },
    ],
  },
  {
    section: 'Developer',
    items: [{ to: '/services', label: 'Service Registry', icon: Network }],
  },
]

export const adminNav = [
  {
    section: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    section: 'Manage',
    items: [
      { to: '/admin/students', label: 'Students', icon: Users },
      { to: '/admin/courses', label: 'Courses', icon: BookOpen },
      { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
      { to: '/admin/requests', label: 'Requests', icon: Inbox },
      { to: '/admin/audit', label: 'Audit History', icon: History },
    ],
  },
  {
    section: 'Developer',
    items: [{ to: '/services', label: 'Service Registry', icon: Network }],
  },
]
