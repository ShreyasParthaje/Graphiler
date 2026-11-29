import React from 'react'
import runLogo from '../assets/run.svg'
import '../styles/components/ActionButton.css'

function Run({ schema }) {
  const triggerSchemaToCode = async () => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'

    try {
      const response = await fetch(`${backendUrl}/schemaToCode`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(schema),
      })

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`)
      }

      console.log(await response.text())
    } catch (error) {
      console.error('Failed to send schema to the backend:', error)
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
