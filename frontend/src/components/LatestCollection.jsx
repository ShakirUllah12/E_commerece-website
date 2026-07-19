import React from 'react'
import title from './title'


const LatestCollection = () => {
    const {products}=useContext(ShopContext)
   
  return (
    <div className='my-10'>
      <div className=' text-center py-8  text-3xl'>
        <title text1={"LATEST"} text2={"COLLECTION"} />
      </div>
      
    </div>
  )
}

export default LatestCollection
