import { Product } from "@/types/components/product";
import { useMemo } from "react";
import ProductCard from "./ProductCard";

interface Props {
  products: Product[];
  search: string;
  onAddToCart: (id: number) => void;
}

export default function ProductList({ products, search, onAddToCart }: Props) {


  const filteredProducts = useMemo(() => {
    return products.filter((product) =>
      product.name.toLowerCase().includes(search.toLowerCase()),
    );
  },[products,search]);



  return <>
  <div>
    {filteredProducts.map(product=>(
        <ProductCard 
        key={product?.id} product={product} onAddToCart={onAddToCart} />
    ))}
      
  </div>
  </>;
}
