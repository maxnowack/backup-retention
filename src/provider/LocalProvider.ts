import path from 'path'
import fs from 'fs-extra'
import BaseProvider from './BaseProvider'

export default class LocalProvider extends BaseProvider {
  public async readDir(dir: string) {
    return fs.readdir(path.join(this.url, dir))
  }

  public async creationDate(file: string) {
    const stat = await fs.stat(path.join(this.url, file))
    return stat.ctime
  }

  public async move(from: string, to: string) {
    return fs.move(path.join(this.url, from), path.join(this.url, to))
  }

  public async delete(file: string) {
    return fs.remove(path.join(this.url, file))
  }

  // eslint-disable-next-line class-methods-use-this, @typescript-eslint/no-empty-function
  public async close() {}
}
