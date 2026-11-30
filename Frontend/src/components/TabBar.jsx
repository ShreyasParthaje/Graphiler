import React from 'react'
import '../styles/components/TabBar.css'

function TabBar({ pageIndex, setPageIndex }) {
    
    return (
        <div className='tabBar'>
            <button 
            className={(pageIndex===0)?('activeButton'):('passiveButton')} 
            onClick={()=>setPageIndex(0)}>
                Dataset Page
            </button>

            <button 
            className={(pageIndex===1)?('activeButton'):('passiveButton')}
            onClick={()=>setPageIndex(1)}>
                Model Schema
            </button>

            <button 
            className={(pageIndex===2)?('activeButton'):('passiveButton')}
            onClick={()=>setPageIndex(2)}>
                Training Schema
            </button>
        </div>
    )
}

export default TabBar
