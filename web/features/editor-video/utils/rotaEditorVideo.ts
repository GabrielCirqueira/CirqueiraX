export function montarRotaEditorVideo(uuid: string): string {
  return `/editor-video?midia=${encodeURIComponent(uuid)}`
}
