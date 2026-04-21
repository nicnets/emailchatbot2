import { prisma } from '@/lib/prisma'

export async function getConfig(key: string): Promise<string | null> {
  const record = await prisma.systemConfig.findUnique({ where: { key } })
  return record?.value ?? null
}

export async function setConfig(key: string, value: string): Promise<void> {
  await prisma.systemConfig.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  })
}
