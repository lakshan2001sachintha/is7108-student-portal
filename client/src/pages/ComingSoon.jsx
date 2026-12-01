import { Hourglass } from 'lucide-react'
import { Card } from '../components/ui/Card'
import PageHeader from '../components/ui/PageHeader'
import { EmptyState } from '../components/ui/States'

// Temporary page used while a feature is being built
export default function ComingSoon({ title }) {
  return (
    <>
      <PageHeader title={title} />
      <Card>
        <EmptyState icon={Hourglass} title="Coming soon" message="This page is under development." />
      </Card>
    </>
  )
}
