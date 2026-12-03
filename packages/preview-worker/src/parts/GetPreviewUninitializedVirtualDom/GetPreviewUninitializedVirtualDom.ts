import { AriaRoles, mergeClassNames, VirtualDomElements, type VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import * as PreviewStrings from '../PreviewStrings/PreviewStrings.ts'
import * as TabIndex from '../TabIndex/TabIndex.ts'

const previewUninitializedVirtualDom: readonly VirtualDomNode[] = [
  {
    childCount: 1,
    className: mergeClassNames(ClassNames.Viewlet, ClassNames.Preview),
    onChange: DomEventListenerFunctions.HandleChange,
    onClick: DomEventListenerFunctions.HandleClick,
    onInput: DomEventListenerFunctions.HandleInput,
    onKeyDown: DomEventListenerFunctions.HandleKeydown,
    onKeyUp: DomEventListenerFunctions.HandleKeyup,
    onMouseDown: DomEventListenerFunctions.HandleMousedown,
    onMouseMove: DomEventListenerFunctions.HandleMousemove,
    onMouseUp: DomEventListenerFunctions.HandleMouseup,
    onPointerDown: DomEventListenerFunctions.HandlePointerdown,
    onWheel: DomEventListenerFunctions.HandleWheel,
    role: AriaRoles.Document,
    tabIndex: TabIndex.Focusable,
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
    text: PreviewStrings.StartEditing,
    type: VirtualDomElements.Text,
  },
]

export const getPreviewUninitializedVirtualDom = (): readonly VirtualDomNode[] => {
  return previewUninitializedVirtualDom
}
