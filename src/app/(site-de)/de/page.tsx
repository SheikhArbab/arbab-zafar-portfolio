import { HomeRoute, homeMeta } from '@/app/_site/pages'

export const generateMetadata = () => homeMeta('de')
export default function Page() {
  return <HomeRoute locale="de" />
}
