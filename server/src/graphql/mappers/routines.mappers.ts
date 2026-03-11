import { Prisma } from '@prisma/client'
import type { RoutinePosePivot as RoutinePosePivotDB } from '@prisma/client'
import { Routine, RoutinePose } from '../types'
import { mapPose, YogaPoseDB } from './yoga.mappers'

export const routineInclude = {
  poses: {
    include: {
      pose: {
        include: {
          difficulty: true,
          images: { orderBy: { idx: 'asc' as const } },
          categories: { include: { category: true } },
          props: { include: { prop: true } },
          contraindications: { include: { contraindication: true } },
          chakras: { include: { chakra: true } }
        }
      }
    }
  }
} as const

export type YogaRoutineDB = Prisma.RoutineGetPayload<{
  include: typeof routineInclude
}>

export const mapRoutine = async (r: YogaRoutineDB) => {
  const routine: Routine = {
    cardColor: r.cardColor,
    description: r.description,
    id: r.id,
    level: r.level,
    name: r.name,
    ownerId: r.ownerId,
    poses: await Promise.all(r.poses.map(x => mapRoutinePose(x))),
    tags: r.tags,
    emojis: r.emojis,
    status: ((r as any).status ?? 'enabled') as Routine['status'],
    isPublic: (r as any).isPublic ?? false,
    createdAt: r.createdAt?.toISOString(),
    updatedAt: r.updatedAt?.toISOString()
  }

  return routine
}

const mapRoutinePose = async (r: RoutinePosePivotDB & { pose: YogaPoseDB }) => {
  const pose: RoutinePose = {
    createdAt: r.createdAt?.toISOString(),
    notes: r.notes,
    pose: await mapPose(r.pose),
    poseId: r.poseId,
    position: r.position,
    routineId: r.routineId,
    routinePoseId: `${r.routinePoseId}`,
    timeSeconds: r.timeSeconds,
    updatedAt: r.updatedAt?.toISOString()
  }

  return pose
}
