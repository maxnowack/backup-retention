import url from 'url'
import SftpProvider from './provider/SftpProvider'
import LocalProvider from './provider/LocalProvider'

export default function getProvider(path: string) {
  const parsed = url.parse(path)
  switch (parsed.protocol) {
    case 'sftp:': return new SftpProvider(path)
    default: return new LocalProvider(path)
  }
}
