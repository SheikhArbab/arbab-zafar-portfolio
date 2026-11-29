import { CvRoute, cvMeta } from '@/app/_site/pages'

export const generateMetadata = () => cvMeta('de')
export default function Page() {
  return <CvRoute locale="de" />
}
