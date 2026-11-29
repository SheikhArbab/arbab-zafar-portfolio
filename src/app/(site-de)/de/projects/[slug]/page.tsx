import { ProjectRoute, projectMeta, projectParams } from '@/app/_site/pages'

type Props = { params: Promise<{ slug: string }> }

export const generateStaticParams = projectParams
export const generateMetadata = async ({ params }: Props) => projectMeta('de', (await params).slug)
export default async function Page({ params }: Props) {
  return <ProjectRoute locale="de" slug={(await params).slug} />
}
