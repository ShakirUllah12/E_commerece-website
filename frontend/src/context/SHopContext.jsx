import { createContext } from "react";
import {products} from './assets'
export const ShopContext=createContext()
const ShopContextprovider= (props) =>{
    const currency='$'
    const delivery_fee=10;
    const value = {
        // Add any values you want to provide to the context here
        products,currency,delivery_fee
    }
    return(
        <ShopContext.Provider value={value}>
            {props.children}
        </ShopContext.Provider>
    )
}
export default ShopContextprovider