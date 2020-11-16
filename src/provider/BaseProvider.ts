/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable class-methods-use-this */
export default class BaseProvider {
  url: string

  constructor(url: string) {
    this.url = url
  }

  public async readDir(dir: string): Promise<string[]> {
    throw new Error('not implemented')
  }

  public async creationDate(file: string): Promise<Date> {
    throw new Error('not implemented')
  }

  public async move(from: string, to: string): Promise<void> {
    throw new Error('not implemented')
  }

  public async delete(file: string): Promise<void> {
    throw new Error('not implemented')
  }

  // eslint-disable-next-line class-methods-use-this, @typescript-eslint/no-empty-function
  public async close() {}
}
