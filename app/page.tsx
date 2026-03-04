import { useState, useCallback } from "react"
import dynamic from "next/dynamic"
import ProductList from "../components/ProductList"
import { product } from "@/types/components/product"

const ProductChart = dynamic(
  () => import("../components/ProductChart"),
  { ssr: false }
)

export default function ProductsPage() {
  const [search, setSearch] = useState<string>("")

  const handleAddToCart = useCallback((id: number) => {
    console.log("Added product:", id)
  }, [])

  return (
    <div style={{ padding: "20px" }}>
      <h1>Products Dashboard</h1>

      <input
        placeholder="Search products"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <ProductList
        products={product}
        search={search}
        onAddToCart={handleAddToCart}
      />

      <ProductChart products={product} />
    </div>
  )
}