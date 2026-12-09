import React from 'react'
import runLogo from '../assets/run.svg'
import '../styles/components/ActionButton.css'

const MODEL_SCHEMA_STORAGE_KEY = 'modelSchema'
const TRAINING_SCHEMA_STORAGE_KEY = 'trainingSchema'

function readStoredSchema(storageKey) {
  try {
    const raw = sessionStorage.getItem(storageKey)
    if (!raw) return { nodes: [], edges: [] }
    const parsed = JSON.parse(raw)
    return {
      nodes: Array.isArray(parsed?.nodes) ? parsed.nodes : [],
      edges: Array.isArray(parsed?.edges) ? parsed.edges : [],
    }
  } catch {
    return { nodes: [], edges: [] }
  }
}

function Run({ schema }) {
  const triggerSchemaToCode = async () => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'
    const modelSchema = schema ?? readStoredSchema(MODEL_SCHEMA_STORAGE_KEY)
    const trainingSchema = readStoredSchema(TRAINING_SCHEMA_STORAGE_KEY)

    const formData = new FormData()
    formData.append(
      'trainingSchema',
      new Blob([JSON.stringify(trainingSchema, null, 2)], { type: 'application/json' }),
      'trainingSchema.json'
    )
    formData.append(
      'modelSchema',
      new Blob([JSON.stringify(modelSchema, null, 2)], { type: 'application/json' }),
      'modelSchema.json'
    )

    try {
      const response = await fetch(`${backendUrl}/schemaToCode`, {
        method: 'POST',
        body: formData,
      })

      const message = await response.text()

      if (!response.ok) {
        alert(message || `Request failed with status ${response.status}`)
        return
      }

      alert(message)
    } catch (error) {
      console.error('Failed to send schema to the backend:', error)
      alert('model caused errors')
    }
  };

  return (
    <div>
      <button className='ActionButton' onClick={triggerSchemaToCode}>
        <img src={runLogo} alt="run" style={{ display: 'block', width: '12px', height: '13px' }} />
      </button>
    </div>
  )
}

export default Run
