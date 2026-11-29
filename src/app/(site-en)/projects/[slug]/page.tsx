import { ProjectRoute, projectMeta, projectParams } from '@/app/_site/pages'

type Props = { params: Promise<{ slug: string }> }

export const generateStaticParams = projectParams
export const generateMetadata = async ({ params }: Props) => projectMeta('en', (await params).slug)
export default async function Page({ params }: Props) {
  return <ProjectRoute locale="en" slug={(await params).slug} />
}
