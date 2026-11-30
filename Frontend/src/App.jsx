import { useState } from 'react'
import './styles/App.css'

import DatasetPage from './pages/DatasetPage.jsx'
import ModelSchemaPage from './pages/ModelSchemaPage.jsx'
import TrainingSchemaPage from './pages/TrainingSchemaPage.jsx'

function App() {
  const [pageIndex, setPageIndex] = useState(0);

  return (
    <div>
      {
        pageIndex === 0 ? (
          <DatasetPage pageIndex={pageIndex} setPageIndex={setPageIndex} />
        ) : pageIndex === 1 ? (
          <ModelSchemaPage pageIndex={pageIndex} setPageIndex={setPageIndex} />
        ) : (
          <TrainingSchemaPage pageIndex={pageIndex} setPageIndex={setPageIndex} />
        )
      }
    </div>
  )
}

export default App
