import React from 'react'
import '../styles/pages/TrainingSchemaPage.css'

import TabBar from '../components/TabBar'

function TrainingSchemaPage({ pageIndex, setPageIndex }) {
  return (
    <div>
      <TabBar pageIndex={pageIndex} setPageIndex={setPageIndex} />
    </div>
  )
}

export default TrainingSchemaPage
