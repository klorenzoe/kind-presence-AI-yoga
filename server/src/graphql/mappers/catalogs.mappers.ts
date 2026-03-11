import type {
  PoseDifficulty as PoseDifficultyDB,
  PoseCategoryPivot as PoseCategoryDB,
  PoseCategory as CategoryDB,
  PosePropPivot as PosePropDB,
  Prop as PropsDB,
  PoseContraindicationPivot as PoseContraindicationDB,
  Contraindication as ContraindicationDB,
  PoseChakraPivot as PoseChakraDB,
  Chakra as ChakraDB
} from '@prisma/client'
import {
  Chakra,
  Contraindication,
  PoseCategory,
  PoseDifficulty,
  PoseProp
} from '../types'

export const mapDifficulty = (d: PoseDifficultyDB | null) => {
  const difficulty: PoseDifficulty = {
    color: d?.color ?? undefined,
    displayName: d?.displayName ?? '',
    icon: d?.icon ?? undefined,
    id: d?.id ?? '',
    sortOrder: d?.sortOrder ?? 0
  }

  return difficulty
}

export const mapCategories = (c: PoseCategoryDB & { category: CategoryDB }) => {
  const category: PoseCategory = {
    displayName: c.category?.displayName || '',
    id: c.category?.id || '',
    sortOrder: c.category?.sortOrder || 0,
    color: c.category?.color || '',
    icon: c.category?.icon || ''
  }

  return category
}

export const mapProps = (p: PosePropDB & { prop: PropsDB }) => {
  const prop: PoseProp = {
    note: p.note ?? undefined,
    prop: {
      id: p.prop?.id ?? '',
      displayName: p.prop?.displayName
    }
  }

  return prop
}

export const mapContraindications = (
  i: PoseContraindicationDB & { contraindication: ContraindicationDB }
) => {
  const contraindication: Contraindication = {
    displayName: i.contraindication?.displayName || '',
    id: i.contraindication?.id || ''
  }

  return contraindication
}

export const mapChakra = (c: PoseChakraDB & { chakra: ChakraDB }) => {
  const chakra: Chakra = {
    displayName: c.chakra.displayName,
    id: c.chakra.id,
    sortOrder: c.chakra.sortOrder,
    color: c.chakra.color ?? undefined,
    element: c.chakra.element ?? undefined,
    imbalances: c.chakra.imbalances ?? undefined,
    location: c.chakra.location ?? undefined,
    qualities: c.chakra.qualities ?? undefined,
    sanskritName: c.chakra.sanskritName ?? undefined,
    seedMantra: c.chakra.seedMantra ?? undefined
  }

  return chakra
}
