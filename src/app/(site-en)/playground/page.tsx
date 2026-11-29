import { PlaygroundRoute, playgroundMeta } from '@/app/_site/pages'

export const generateMetadata = () => playgroundMeta('en')
export default function Page() {
  return <PlaygroundRoute locale="en" />
}
