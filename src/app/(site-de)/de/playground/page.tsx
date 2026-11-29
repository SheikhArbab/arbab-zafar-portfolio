import { PlaygroundRoute, playgroundMeta } from '@/app/_site/pages'

export const generateMetadata = () => playgroundMeta('de')
export default function Page() {
  return <PlaygroundRoute locale="de" />
}
