import NotFoundView from '@/app/_site/NotFoundView'
import { notFoundMeta } from '@/app/_site/pages'

export const generateMetadata = () => notFoundMeta('en')
export default function NotFound() {
  return <NotFoundView />
}
