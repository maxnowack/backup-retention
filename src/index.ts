#!/usr/bin/env node
import path from 'path'
import { sortBy } from 'lodash'
import {
  isEqual,
  startOfHour,
  startOfDay,
  startOfWeek,
  startOfMonth,
  startOfYear,
} from 'date-fns'
import minimist from 'minimist'
import getProvider from './getProvider'
import './config'

const args = minimist(process.argv)
const backupPath = args._[args._.length - 1]

const options = {
  dry: false,
  hourly: 24 * 3,
  daily: 30,
  weekly: 52 / 4,
  monthly: 12,
  yearly: Infinity,
  path: backupPath,
  timeRegex: '',
  ...args,
}

function getDateFromFileName(file: string, regex: RegExp) {
  const matches = regex.exec(file)
  if (!matches || !matches.groups) throw new Error(`Could not find date in file name: ${file}`)
  const year = parseInt(matches.groups.year, 10)
  const month = parseInt(matches.groups.month, 10) - 1
  const day = parseInt(matches.groups.day, 10)
  const hour = parseInt(matches.groups.hour, 10)
  const minute = parseInt(matches.groups.minute || '', 10)

  const valid = !isNaN(year) && !isNaN(month) && !isNaN(day) && !isNaN(hour) && !isNaN(minute)
  if (!valid) throw new Error(`Invalid date in file name: ${file}`)

  return new Date(year, month, day, hour, minute)
}

const provider = getProvider(backupPath)

if (options.dry) {
  console.log('### DRY RUN ###')
}

const getFiles = () => Promise.all([
  'hourly', 'daily', 'weekly', 'monthly', 'yearly',
].map(async (type) => {
  const filePaths = await provider.readDir(type)
  const files = await Promise.all(filePaths.map(async (file) => {
    const date = options.timeRegex
      ? getDateFromFileName(file, new RegExp(options.timeRegex, 'g'))
      : startOfHour(await provider.creationDate(path.join(type, file)))
    return {
      file,
      date,
    }
  }))

  return {
    type,
    files,
  }
}))

const moveFiles = async () => {
  const filesOfTypes = await getFiles()
  const filesToMove = filesOfTypes.reduce<{
    from: string,
    to: string,
  }[]>((memo, { type, files }) => [
    ...memo,
    ...files.map(({ file, date }) => {
      const from = path.join(type, file)
      let to = ''
      if (['hourly'].includes(type) && isEqual(startOfDay(date), date)) {
        to = path.join('daily', file)
      }
      if (['hourly', 'daily'].includes(type) && isEqual(startOfWeek(date), date)) {
        to = path.join('weekly', file)
      }
      if (['hourly', 'daily', 'weekly'].includes(type) && isEqual(startOfMonth(date), date)) {
        to = path.join('monthly', file)
      }
      if (isEqual(startOfYear(date), date)) {
        to = path.join('yearly', file)
      }
      if (from === to) to = ''
      return { from, to }
    }).filter(i => !!i.to),
  ], [])

  if (filesToMove.length <= 0) {
    console.log('Nothing to move')
    return
  }

  console.log('Moving files …')
  await Promise.all(filesToMove.map(async (f) => {
    if (!options.dry) await provider.move(f.from, f.to)
    console.log(`from ${f.from} to ${f.to}`)
  }))
}

const deleteFiles = async () => {
  const filesOfTypes = await getFiles()
  const filesToDelete = filesOfTypes.reduce<string[]>((memo, { type, files }) => [
    ...memo,
    ...sortBy(files, 'date')
      .slice(0, options[type] as number * -1)
      .map(f => path.join(type, f.file)),
  ], [])

  if (filesToDelete.length <= 0) {
    console.log('Nothing to delete')
    return
  }

  console.log('Deleting files …')
  await Promise.all(filesToDelete.map(async (f) => {
    if (!options.dry) await provider.delete(f)
    console.log(f)
  }))
}

const start = async () => {
  await moveFiles()
  console.log()
  console.log()
  await deleteFiles()
}
start().catch((err) => {
  console.error(err)
  process.exit(1)
}).finally(() => {
  provider.close().catch((err) => {
    console.error(err)
    process.exit(1)
  })
})
