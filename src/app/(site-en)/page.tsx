import { HomeRoute, homeMeta } from '@/app/_site/pages'

export const generateMetadata = () => homeMeta('en')
export default function Page() {
  return <HomeRoute locale="en" />
}
