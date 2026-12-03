import { mergeClassNames, VirtualDomElements, type VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as PreviewStrings from '../PreviewStrings/PreviewStrings.ts'

const emptyPreviewDom: readonly VirtualDomNode[] = [
  {
    childCount: 1,
    className: mergeClassNames(ClassNames.Viewlet, ClassNames.Preview),
    type: VirtualDomElements.Div,
  },
  {
    childCount: 1,
    className: ClassNames.Html,
    type: VirtualDomElements.Div,
  },
  {
    childCount: 1,
    className: ClassNames.Body,
    type: VirtualDomElements.Div,
  },
  {
    childCount: 1,
    type: VirtualDomElements.H1,
  },
  {
    text: PreviewStrings.NoUri,
    type: VirtualDomElements.Text,
  },
]

export const getEmptyPreviewDom = (): readonly VirtualDomNode[] => {
  return emptyPreviewDom
}
