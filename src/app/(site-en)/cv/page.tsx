import { CvRoute, cvMeta } from '@/app/_site/pages'

export const generateMetadata = () => cvMeta('en')
export default function Page() {
  return <CvRoute locale="en" />
}
