import { URL } from 'url'
import path from 'path'
import Client from 'ssh2-sftp-client'
import BaseProvider from './BaseProvider'

type ThenArg<T> = T extends PromiseLike<infer U> ? U : T
type SFTPWrapper = ThenArg<ReturnType<InstanceType<typeof Client>['connect']>>

export default class SftpProvider extends BaseProvider {
  private client = new Client()

  private basePath: string

  private connectionPromise: Promise<SFTPWrapper> | undefined

  constructor(url: string) {
    super(url)
    const parsed = new URL(url)
    this.basePath = parsed.pathname
  }

  private ensureConnection() {
    if (!this.connectionPromise) {
      const url = new URL(this.url)
      this.connectionPromise = this.client.connect({
        host: url.host,
        port: parseInt(url.port, 10) || 22,
        username: url.username,
        password: url.password,
      })
    }
    return this.connectionPromise
  }

  public async readDir(dir: string) {
    await this.ensureConnection()
    return this.client.list(path.join(this.basePath, dir))
      .then(fileInfo => fileInfo.map(f => f.name))
  }

  public async creationDate(file: string) {
    await this.ensureConnection()
    const stat = await this.client.stat(path.join(this.basePath, file))
    return new Date(stat.modifyTime)
  }

  public async move(from: string, to: string) {
    await this.ensureConnection()
    if (await this.client.exists(path.join(this.basePath, to))) {
      this.client.delete(path.join(this.basePath, from))
      return
    }
    await this.client.rename(path.join(this.basePath, from), path.join(this.basePath, to))
  }

  public async delete(file: string) {
    await this.ensureConnection()
    await this.client.delete(path.join(this.basePath, file))
  }

  public async close() {
    return this.client.end()
  }
}
