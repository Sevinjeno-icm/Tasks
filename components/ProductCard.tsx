import { Product } from "@/types/components/product";
import React, { useCallback } from "react";

interface Props {
    product:Product;
    onAddToCart:(id:number)=>void;

}

const ProductCard=React.memo(function ProductCard({product,onAddToCart,}:Props){

    const styleCard:React.CSSProperties={ border: "1px solid gray", padding: "10px", margin: "10px" }

    const handleCart = () => {
        onAddToCart(product.id);
    };



return(
    <>
    <div style={styleCard}>

    <h3>{product.name}</h3>
    <p>Price: ${product.price}</p>
    <button onClick={handleCart}>
        Add to Cart
    </button>

    </div>
    </>
)
})


export default ProductCard
