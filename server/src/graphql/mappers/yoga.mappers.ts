import type {
  Pose as PoseDB,
  PoseDifficulty as PoseDifficultyDB,
  PoseImage as PoseImageDB,
  PoseCategoryPivot as PoseCategoryDB,
  PoseCategory as CategoryDB,
  PosePropPivot as PosePropDB,
  Prop as PropsDB,
  PoseContraindicationPivot as PoseContraindicationDB,
  Contraindication as ContraindicationDB,
  PoseChakraPivot as PoseChakraDB,
  Chakra as ChakraDB,
  Prisma
} from '@prisma/client'
import { Pose, PoseImage } from '../types'
import {
  mapCategories,
  mapChakra,
  mapContraindications,
  mapDifficulty,
  mapProps
} from './catalogs.mappers'
import { S3Services } from '../../services/s3.services'

export type YogaPoseDB = PoseDB & {
  difficulty: PoseDifficultyDB | null
  images: PoseImageDB[]
  categories: Array<PoseCategoryDB & { category?: CategoryDB | null }>
  props: Array<PosePropDB & { prop?: PropsDB | null }>
  contraindications: Array<
    PoseContraindicationDB & { contraindication?: ContraindicationDB | null }
  >
  chakras: Array<PoseChakraDB & { chakra?: ChakraDB | null }>
}

export const mapPose = async (p: YogaPoseDB): Promise<Pose> => ({
  id: p.id,
  difficulty: mapDifficulty(p.difficulty) ?? undefined,
  difficultyId: p.difficultyId ?? undefined,
  slug: p.slug ?? undefined,
  englishName: p.englishName ?? undefined,
  spanishName: p.spanishName ?? undefined,
  sanskritName: p.sanskritName ?? undefined,
  sanskritUtf8: p.sanskritUtf8 ?? undefined,
  description: p.description ?? undefined,
  benefits: p.benefits ?? undefined,
  breathPattern: p.breathPattern ?? undefined,
  isInversion: p.isInversion,
  isBackbend: p.isBackbend,
  isTwist: p.isTwist,
  balanceType: p.balanceType ?? undefined,
  plane: p.plane ?? undefined,
  source: p.source ?? undefined,
  status: p.status,
  createdAt: p.createdAt.toISOString(),
  updatedAt: p.updatedAt.toISOString(),
  images: await Promise.all(p.images.map(x => mapImage(x))),
  categories: p.categories
    .filter(x => x.category)
    .map(x => mapCategories({ ...x, category: x.category! })),
  props: p.props
    .filter(x => x.prop)
    .map(x => mapProps({ ...x, prop: x.prop! })),
  contraindications: p.contraindications
    .filter(x => x.contraindication)
    .map(x =>
      mapContraindications({ ...x, contraindication: x.contraindication! })
    ),
  chakras: p.chakras
    .filter(x => x.chakra)
    .map(x => mapChakra({ ...x, chakra: x.chakra! }))
})

export const mapImage = async (i: PoseImageDB) => {
  const s3 = new S3Services()
  const presignedUrl = await s3.presignUrl({
    bucket: process.env.DOCUMENTS_BUCKET,
    key: i.imageUrl,
    expiresIn: 3600 // 1 hour
  })

  const image: PoseImage = {
    idx: i.idx,
    imageUrl: presignedUrl,
    poseId: i.poseId
  }

  return image
}
