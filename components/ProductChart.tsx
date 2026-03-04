import { Product } from "@/types/components/product"

interface Props {
  products: Product[]
}

export default function ProductChart({ products }: Props) {
  return (
    <div>
      <h2>Sales Chart</h2>

      {products.map((p) => (
        <div key={p.id}>
          {p.name}: {p.sales}
        </div>
      ))}
    </div>
  )
}