import type { Environment, IInkdropPlugin } from '@inkdropapp/types'
import { setEnv } from './env'
import { PaperImportDialog } from './PaperImportDialog'

class InkdropPlugin implements IInkdropPlugin {
  activate(env: Environment) {
    setEnv(env)
    env.components.registerClass(PaperImportDialog, 'PaperImportDialog')
    env.layouts.addComponentToLayout('modal', 'PaperImportDialog')
  }

  deactivate(env: Environment) {
    env.layouts.removeComponentFromLayout('modal', 'PaperImportDialog')
    env.components.deleteClass(PaperImportDialog, 'PaperImportDialog')
    setEnv(undefined)
  }
}

export default new InkdropPlugin()
