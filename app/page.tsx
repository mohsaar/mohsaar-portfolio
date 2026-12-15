import Portfolio from '@/components/portfolio'
import { cms } from '@/lib/cms'

export default async function Page() {
  const entry = await cms.getEntry('portfolio', 'mohamed-hassan')
  if (!entry) throw new Error('Portfolio content is missing. Add .v0-cms/portfolio/mohamed-hassan.md.')
  return <Portfolio data={entry.data} />
}
