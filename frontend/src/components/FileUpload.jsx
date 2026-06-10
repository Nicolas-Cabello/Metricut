import { useRef } from 'react'

function FileUpload({
  fileStep,
  filePdf,
  on3DFileSelect,
  onPdfFileSelect,
  onRemove3D,
  onRemovePdf,
  uploading3D,
  uploadingPdf
}) {
  const ref3D = useRef(null)
  const refPdf = useRef(null)

  const formatSize = (bytes) => {
    if (!bytes) return ''
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / 1048576).toFixed(2) + ' MB'
  }

  return (
    <div className="card animate-fadeIn">
      <div className="card-header flex justify-between items-center" style={{ marginBottom: 'var(--space-md)' }}>
        <div className="flex items-center gap-sm">
          <span className="icon">📁</span>
          <h4 style={{ margin: 0 }}>Documentación y Archivos de la Pieza</h4>
        </div>
      </div>

      <div className="form-grid-2">
        {/* Box 1: Modelo 3D CAD */}
        <div
          className={`upload-zone-compact ${fileStep ? 'has-file' : ''}`}
          onClick={() => {
            if (!uploading3D) ref3D.current?.click()
          }}
        >
          <input
            ref={ref3D}
            type="file"
            accept=".step,.stp,.STEP,.STP,.glb,.GLB,.gltf,.GLTF,.iges,.igs,.IGES,.IGS,.dxf,.DXF,.obj,.OBJ,.stl,.STL,.sldprt,.SLDPRT,.sldasm,.SLDASM"
            onChange={(e) => {
              if (e.target.files[0]) on3DFileSelect(e.target.files[0])
            }}
            style={{ display: 'none' }}
          />
          {!fileStep ? (
            <div className="flex flex-col items-center gap-xs">
              <span className="upload-icon-small">📐</span>
              <span className="upload-text-small">Cargar Modelo 3D CAD</span>
              <span className="upload-hint-small">STEP, SLDPRT, IGES, STL, etc.</span>
            </div>
          ) : (
            <div className="file-info-compact">
              <div className="flex justify-between items-center w-full">
                <span className="badge badge-yellow">MODELO 3D</span>
                <button
                  className="file-remove"
                  onClick={(e) => {
                    e.stopPropagation()
                    onRemove3D()
                    if (ref3D.current) ref3D.current.value = ''
                  }}
                  title="Eliminar modelo 3D"
                >
                  ✕
                </button>
              </div>
              <div className="file-details">
                <span className="file-name" title={fileStep.name}>{fileStep.name || 'Archivo 3D'}</span>
                {fileStep.size && (
                  <span className="file-size">{formatSize(fileStep.size)}</span>
                )}
              </div>
            </div>
          )}
          {uploading3D && <div className="upload-loader-overlay">Procesando 3D...</div>}
        </div>

        {/* Box 2: Plano 2D PDF */}
        <div
          className={`upload-zone-compact ${filePdf ? 'has-file' : ''}`}
          onClick={() => {
            if (!uploadingPdf) refPdf.current?.click()
          }}
        >
          <input
            ref={refPdf}
            type="file"
            accept=".pdf"
            onChange={(e) => {
              if (e.target.files[0]) onPdfFileSelect(e.target.files[0])
            }}
            style={{ display: 'none' }}
          />
          {!filePdf ? (
            <div className="flex flex-col items-center gap-xs">
              <span className="upload-icon-small">📄</span>
              <span className="upload-text-small">Cargar Plano 2D PDF</span>
              <span className="upload-hint-small">Plano técnico con tolerancias</span>
            </div>
          ) : (
            <div className="file-info-compact">
              <div className="flex justify-between items-center w-full">
                <span className="badge badge-gray">PLANO 2D PDF</span>
                <button
                  className="file-remove"
                  onClick={(e) => {
                    e.stopPropagation()
                    onRemovePdf()
                    if (refPdf.current) refPdf.current.value = ''
                  }}
                  title="Eliminar plano PDF"
                >
                  ✕
                </button>
              </div>
              <div className="file-details">
                <span className="file-name" title={filePdf.name}>{filePdf.name || 'Archivo PDF'}</span>
                {filePdf.size && (
                  <span className="file-size">{formatSize(filePdf.size)}</span>
                )}
              </div>
            </div>
          )}
          {uploadingPdf && <div className="upload-loader-overlay">Subiendo PDF...</div>}
        </div>
      </div>
    </div>
  )
}

export default FileUpload
