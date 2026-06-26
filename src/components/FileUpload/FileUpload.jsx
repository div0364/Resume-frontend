import React, { useState, useRef } from 'react'

const ACCEPTED = '.pdf,.doc,.docx,.txt'
const MAX_MB   = 5

export default function FileUpload({ file, onFileChange, label = 'Upload Resume' }) {
  const [dragging, setDragging] = useState(false)
  const [error,    setError]    = useState('')
  const inputRef = useRef()

  const validate = (f) => {
    if (!f) return 'No file selected.'
    const ext = f.name.split('.').pop().toLowerCase()
    if (!['pdf','doc','docx','txt'].includes(ext)) return 'Only PDF, DOC, DOCX, or TXT files are accepted.'
    if (f.size > MAX_MB * 1024 * 1024) return `File size must be under ${MAX_MB}MB.`
    return ''
  }

  const handleFile = (f) => {
    const err = validate(f)
    setError(err)
    if (!err) onFileChange(f)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  const onInputChange = (e) => handleFile(e.target.files[0])

  const remove = () => {
    onFileChange(null)
    setError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  const icon = (name) => {
    const ext = name?.split('.').pop().toLowerCase()
    if (ext === 'pdf') return '📄'
    if (['doc','docx'].includes(ext)) return '📝'
    return '📃'
  }

  return (
    <div>
      {!file ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`cursor-pointer border-2 border-dashed rounded-xl p-8 text-center transition-all ${
            dragging
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50'
          }`}
        >
          <div className="text-4xl mb-3">📤</div>
          <p className="font-semibold text-gray-700">{label}</p>
          <p className="text-sm text-gray-500 mt-1">
            Drag & drop or <span className="text-blue-600 underline">browse</span>
          </p>
          <p className="text-xs text-gray-400 mt-2">PDF, DOC, DOCX, TXT · Max {MAX_MB}MB</p>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED}
            onChange={onInputChange}
            className="hidden"
          />
        </div>
      ) : (
        <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl">
          <span className="text-3xl">{icon(file.name)}</span>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-800 truncate">{file.name}</p>
            <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
          </div>
          <button
            onClick={remove}
            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Remove file"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  )
}
