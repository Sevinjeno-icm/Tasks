export interface Product {
    id: number
    name: string
    price: number
    sales: number
}


export const product: Product[] = [

    { id: 1, name: "Laptop", price: 1200, sales: 30 },
    { id: 2, name: "Phone", price: 800, sales: 50 },
    { id: 3, name: "Headphones", price: 200, sales: 40 },
    { id: 4, name: "Keyboard", price: 100, sales: 25 },
]