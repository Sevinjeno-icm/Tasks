# Next.js + React Performance Optimization Checklist
### This document provides a practical performance optimization checklist for applications built with Next.js and React.

It covers asset optimization, code splitting strategies, and React rendering optimizations to improve load time and runtime performance.

1. Images & Assets Optimization

1.1 Repo vs CDN Storage

    Problem

        Storing large media files in the repository increases repository size and slows deployments.

    Best Practice

        Use repository storage only for UI assets and use CDN storage for dynamic or large images.

    Explanation

        Repositories should contain code and essential UI assets only. Large media files increase clone time, CI/CD build time, and bundle size.



## Rule of thumb: If an image is > 50 KB or changes per user/product, move it to a CDN. Never commit raw photos or videos to Git.


## 1.2  Recommended Image Size Thresholds


| Use Case             | Max Width (px) | Target File Size | Format               |
| -------------------- | -------------- | ---------------- | -------------------- |
| Hero / Banner        | 1920           | < 150 KB         | WebP / AVIF          |
| Card / Thumbnail     | 800            | < 50 KB          | WebP                 |
| Avatar / Profile     | 200            | < 15 KB          | WebP                 |
| Open Graph / Social  | 1200×630       | < 100 KB         | JPEG / WebP          |
| Icon / Logo (raster) | 64–256         | < 10 KB          | WebP or SVG          |
| SVG (vector icon)    | Any            | < 5 KB           | SVG (inline or file) |


## 1.3  WebP / AVIF Usage Guidelines


Always prefer WebP over JPEG/PNG for photos and complex images — 25–35% smaller at equal quality.
Use AVIF for even better compression (50% smaller than JPEG) but check browser support — it's 95%+ as of 2025.
Keep SVG for icons, illustrations, and logos — infinitely scalable, no quality loss.
Never convert screenshots or text-heavy images to AVIF — compression artifacts become visible.

// next.config.js — enable AVIF + WebP globally
module.exports = {
  images: {
    formats: ['image/avif', 'image/webp'],  // AVIF tried first
    deviceSizes: [640, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 64, 128, 256],
  },
};


## 1.4  Image Compression Standards

  JPEG quality target: 75–82 (use Squoosh, ImageOptim, or Sharp).
  WebP quality target: 80 (equivalent visual quality at 30% smaller size).
  PNG: run pngquant (lossy) before serving; target < 50 KB.
  SVG: run SVGO — can reduce SVG size by 40–60%.

  // Sharp compression in a build script or API route
  import sharp from 'sharp';
  
  await sharp('input.jpg')
    .webp({ quality: 80 })
    .toFile('output.webp');
  
  // Or AVIF
  await sharp('input.jpg')
    .avif({ quality: 60 })   // AVIF quality scale differs — 60 ≈ WebP 80
    .toFile('output.avif');


## 1.5  Next.js Image Optimization — next/image

  Always use <Image> from 'next/image' instead of <img> — gets automatic WebP/AVIF, lazy loading, and size hints.
  Always provide width + height (or fill) to prevent CLS.
  Add priority prop to above-the-fold images (hero, LCP candidate) — this preloads them.
  Use sizes prop for responsive images to avoid downloading desktop-sized images on mobile.

  import Image from 'next/image';
 
// ✅ Hero image — above fold, preload it

<Image
  src='/hero.webp'
  alt='Dashboard hero'
  width={1200}
  height={600}
  priority          // preloads — use ONLY for LCP image
  sizes='(max-width: 768px) 100vw, 1200px'
/>
 
// ✅ Card image — lazy load (default)
<Image
  src={product.imageUrl}
  alt={product.name}
  width={400}
  height={300}
  sizes='(max-width: 640px) 50vw, 400px'


## 1.6  Lazy Loading Strategy

All images below the fold should lazy-load (Next.js Image does this by default).
For non-Next.js images, add loading='lazy' attribute.
Lazy-load heavy third-party widgets (maps, chat widgets) using Intersection Observer.
Never lazy-load LCP images — add priority={true} to prevent delayed paint.

// Lazy load a heavy map component only when it enters viewport
import dynamic from 'next/dynamic';
import { useInView } from 'react-intersection-observer';
 
const Map = dynamic(() => import('@/components/Map'), { ssr: false });
 
export function LocationSection() {
  const { ref, inView } = useInView({ triggerOnce: true });
  return (
    <div ref={ref}>
      {inView && <Map />}
    </div>
  );
}

⚠️ Warning: Do not lazy-load images inside the first viewport. Lazy-loading LCP images causes a measurable drop in Core Web Vitals scores.


## 1.7  Avoid Bundling Large Static Files in Repository


  Never commit: video files, raw PSD/Figma exports, uncompressed photos, font files > 100 KB.
  Use .gitignore to block common large file types (*.mp4, *.psd, *.ttf over threshold).
  Use Git LFS only when binary files are truly required for development — avoid by default.
  Host fonts from Google Fonts CDN or self-host using next/font (zero layout shift, cached).

  // next/font — self-hosted, zero layout shift, auto-subset
  import { Inter } from 'next/font/google';
  
  const inter = Inter({
    subsets: ['latin'],
    display: 'swap',   // font-display: swap — prevents invisible text
    variable: '--font-inter',
  });
  
  export default function RootLayout({ children }) {
    return <html className={inter.variable}>{children}</html>;
  }


## 2 Code Optimization:

## - Dynamic imports using next/dynamic.

  Concept

Lazy Loading Components

Dynamic imports allow components to load only when they are required, instead of being included in the initial JavaScript bundle.

This reduces initial bundle size and improves page load performance.

Technique Used in Code

      Dynamic Import
      import dynamic from "next/dynamic"

      const Chart = dynamic(() => import("./Chart"))

Loads the component only when it is rendered.

      Disable Server Side Rendering for Heavy Components
      const Editor = dynamic(() => import("./Editor"), {
        ssr: false
      })

Used for components that rely on browser APIs like:

        editors

        maps

        media players

Loading Placeholder

        const Chart = dynamic(() => import("./Chart"), {
          loading: () => <p>Loading...</p>
        })

Improves UX while the component loads.

 ## - Code splitting strategy.

  Concept

  Breaking the application bundle into smaller chunks so the browser loads only the code required for the current page or feature.

  Next.js automatically performs route-based code splitting, but additional splitting can be implemented for heavy components.


  Techniques Used in Code
Route-Based Code Splitting

In Next.js, every file inside /pages or /app becomes a separate bundle.

Example:

/pages
  index.js
  dashboard.js
  profile.js

  Each route loads only its own JavaScript bundle.

  Component-Level Code Splitting

  Split large components using dynamic imports.

  const Reviews = dynamic(() => import("./Reviews"))

  Loads the component only when needed.

  Feature-Based Splitting

  Large modules can be loaded separately.

  Example:

  const BillingModule = dynamic(() => import("./BillingModule"))

Prevents unnecessary loading of unused features.


 ## - Avoid unnecessary re-renders.

1. Use React.memo for Pure Components
  
Concept

React.memo prevents a component from re-rendering if its props have not changed.

      Problem

      function Child({ name }) {
        console.log("Child rendered")
        return <p>{name}</p>
      }

Parent state update → Child re-renders unnecessarily

    Solution

    import React from "react"

    const Child = React.memo(({ name }) => {
      console.log("Child rendered")
      return <p>{name}</p>
    })

Now Child re-renders only if props change.

2. Avoid Inline Functions

Problem


    <Child onClick={() => console.log("Hello")} />

    New function created every render.

    Solution
    const handleClick = () => {
      console.log("Hello")
    }

    <Child onClick={handleClick} />

3. Use useCallback for Function Memoization

Concept

    useCallback keeps function reference stable between renders.

Example


    import { useCallback } from "react"

    const handleClick = useCallback(() => {
      console.log("Clicked")
    }, [])

    Now React does not recreate the function each render.

4. Avoid Inline Objects and Arrays

Problem

    <Component style={{ color: "red" }} />

    New object created every render.

Solution

    const style = { color: "red" }

    <Component style={style} />

5. Use useMemo for Expensive Calculations

Concept

Prevents recalculating heavy computations.

Problem
   
   const total = items.reduce((a, b) => a + b.price, 0)

Runs every render.

Solution
   
   import { useMemo } from "react"

    const total = useMemo(() => {
      return items.reduce((a, b) => a + b.price, 0)
    }, [items])

Now calculation runs only when items change.

6. Localize State

Concept

Keep state as close as possible to where it is used.

Problem

  function App() {
    const [input, setInput] = useState("")

    return (
      <>
        <Header />
        <Search input={input} setInput={setInput} />
        <Footer />
      </>
    )
  }

Typing in input → Header and Footer re-render.

Solution

Move state to child.

    function Search() {
      const [input, setInput] = useState("")
    }

Now only Search re-renders.

7. Split Large Components

Large components cause big render trees.

Problem

      function Dashboard() {
        return (
          <>
            <Profile />
            <Chart />
            <Notifications />
            <Messages />
          </>
        )
      }

One update → everything re-renders.

Solution

Split components and memoize.

    const Profile = React.memo(() => {})
    const Chart = React.memo(() => {})

8. Use Keys Properly in Lists

Problem

      {items.map((item, index) => (
        <Item key={index} />
      ))}

React cannot track items correctly.

Solution

      {items.map(item => (
        <Item key={item.id} />
      ))}

Stable keys prevent unnecessary DOM updates.

9. Avoid Recreating Arrays

Problem

    <Child items={[1,2,3]} />

New array each render.

Solution

    const items = [1,2,3]

    <Child items={items} />

10. Use Dynamic Imports for Heavy Components

In Next.js use dynamic imports.

Example
import dynamic from "next/dynamic"

  const Chart = dynamic(() => import("../components/Chart"))

Heavy components load only when needed.

11. Use useRef for Mutable Values

If value does not affect UI, use useRef.

Problem

  const [timer, setTimer] = useState(null)

State update triggers render.

Solution

  const timer = useRef(null)

No re-render occurs.

12. Debounce Expensive Events

Example: search input.

Problem

      <input onChange={handleSearch} />

API call on every keystroke.

Solution

Use debounce.

import debounce from "lodash/debounce"

      const handleSearch = debounce((value) => {
        searchAPI(value)
      }, 300)


13. Avoid Large Context Updates

In React context updates re-render all consumers.

Problem
      <AppContext.Provider value={{ user, theme }}>

User change → all components update.

Solution

Split contexts.

UserContext
ThemeContext
14. Virtualize Large Lists

Large lists cause heavy renders.

Example

    Use libraries like:

    react-window

    react-virtualized

    Only visible items render.


 ## - React.memo usage cases.

1. Prevent Re-render of Static UI Components
Concept

If a component receives the same props every render, it should not re-render.

Example

      const Header = React.memo(function Header() {
        console.log("Header rendered")
        return <h1>My Website</h1>
      })

Parent state changes will not re-render Header.

    Use Case

    Common UI components:

    Navbar

    Footer

    Sidebar

    Layout components

2. Prevent Re-render in Child Components
Problem

        function Parent() {
          const [count, setCount] = useState(0)

          return (
            <>
              <Child name="John" />
              <button onClick={() => setCount(count + 1)}>+</button>
            </>
          )
        }

Every time count updates → Child re-renders.

Solution

      const Child = React.memo(({ name }) => {
        console.log("Child rendered")
        return <p>{name}</p>
      })

Now Child renders only when name changes.

3. Optimize List Items

Large lists can cause hundreds of re-renders.

Problem

    function ProductList({ products }) {
      return products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))
    }

All cards re-render when parent updates.

Solution

    const ProductCard = React.memo(({ product }) => {
      return <div>{product.name}</div>
    })

Only the changed item re-renders.

Real World

Used in:

E-commerce product lists

Chat message lists

Comment sections

4. Prevent Re-render in Heavy Components

Some components are expensive to render.


Example
        const Chart = React.memo(({ data }) => {
          return <ChartLibrary data={data} />
        })

The chart renders only when data changes.

5. Optimize Dashboard Widgets

Dashboards contain multiple widgets.

Example components:

      Dashboard
      ├ SalesChart
      ├ RevenueStats
      ├ Notifications
      ├ ActivityFeed

Using React.memo:

    const SalesChart = React.memo(SalesChartComponent)
    const RevenueStats = React.memo(RevenueStatsComponent)

Updating one widget does not re-render others.

6. Combine With useCallback

When passing functions to memoized components.

Problem
      <Child onClick={() => console.log("Hello")} />

Inline functions break memoization.

Solution
const handleClick = useCallback(() => {
  console.log("Hello")
}, [])

      <Child onClick={handleClick} />
7. Combine With useMemo

If props contain objects or arrays, they change reference.

Problem
      <Child style={{ color: "red" }} />
Solution
      const style = useMemo(() => ({ color: "red" }), [])

      <Child style={style} />

Now React.memo works correctly.

8. Custom Comparison Function

Sometimes you want custom prop comparison.

Example:

    const UserProfile = React.memo(
      ({ user }) => {
        return <div>{user.name}</div>
      },
      (prevProps, nextProps) => {
        return prevProps.user.id === nextProps.user.id
      }
    )

Component re-renders only if user id changes.

9. Layout Components in Large Apps

Example layout:

      Layout
      ├ Sidebar
      ├ Navbar
      ├ MainContent

Using React.memo:

    const Sidebar = React.memo(SidebarComponent)
    const Navbar = React.memo(NavbarComponent)

These components stay stable during navigation.

 ## - useMemo & useCallback best practices.

Why useMemo and useCallback Exist

React re-renders components frequently. During every render:
Functions are recreated
Objects are recreated
Expensive calculations run again

This can cause:
Unnecessary CPU work
Child component re-renders
Performance drops in large applications

useMemo and useCallback help memoize values and functions so they are not recreated unless dependencies change.


 Ask these questions in order:

1. Is the computation slow? (>1ms, measurable with Profiler)
   YES → useMemo
   NO  → skip it

2. Is the function passed to React.memo'd child or used in useEffect?
   YES → useCallback
   NO  → skip it

3. Is referential equality required (e.g., Map/Set comparison, library API)?
   YES → useMemo / useCallback
   NO  → skip it

4. Are you in a custom hook exposing a public API?
   YES → useCallback for all returned functions
   NO  → evaluate case by case



Scenario 1: Expensive Calculation
Problem

A heavy computation runs on every render.

const total = calculateLargeDataset(data)

Even if data does not change, the calculation runs again.

Solution
const total = useMemo(() => {
  return calculateLargeDataset(data)
}, [data])

Now it only runs when data changes.

Scenario 2: Filtering Large Lists
Problem

Filtering runs every render.

const filteredUsers = users.filter(user => user.active)

If the component re-renders for another reason, filtering runs again.

Solution
const filteredUsers = useMemo(() => {
  return users.filter(user => user.active)
}, [users])

Now filtering runs only when users change.

Scenario 3: Sorting Data

Sorting large arrays repeatedly is expensive.

Problem
const sortedProducts = products.sort((a,b) => a.price - b.price)

Sorting runs on every render.

Solution
const sortedProducts = useMemo(() => {
  return [...products].sort((a,b) => a.price - b.price)
}, [products])
Scenario 4: Prevent Prop Changes

If an object prop changes reference, child components re-render.

Problem
<Chart config={{ theme: "dark" }} />

This creates a new object every render.

Solution
const chartConfig = useMemo(() => ({
  theme: "dark"
}), [])

      <Chart config={chartConfig} />
useCallback
Concept

useCallback memoizes a function.

Without it, React creates a new function on every render.

      const memoizedFunction = useCallback(() => {
        doSomething()
      }, [dependencies])

When to Use useCallback

Use useCallback when:

Passing functions to memoized components
Preventing child re-renders
Event handlers in large lists
Stable functions in dependency arrays

Real World Scenarios
Scenario 1: Prevent Child Re-renders
Problem
        const handleClick = () => {
          console.log("clicked")
        }

      <Button onClick={handleClick} />

Each render creates a new function, causing the child component to re-render.

Solution

        const handleClick = useCallback(() => {
          console.log("clicked")
        }, [])

Now the function reference stays stable.

Scenario 2: With React.memo

If a child component uses React.memo, function props must stay stable.

Child Component

      const Button = React.memo(({ onClick }) => {
        console.log("rendered")
        return <button onClick={onClick}>Click</button>
      })
Parent (Bad)
      <Button onClick={() => setCount(count + 1)} />

This creates a new function every render, so memoization fails.

Parent (Good)
const handleClick = useCallback(() => {
  setCount(prev => prev + 1)
}, [])

          <Button onClick={handleClick} />

Now the child does not re-render unnecessarily.

Scenario 3: Large Lists

If many components receive function props, unnecessary re-renders occur.

Problem
          items.map(item => (
            <Item
              key={item.id}
              onSelect={() => selectItem(item.id)}
            />
          ))

Each render creates many new functions.

Solution
          const handleSelect = useCallback((id) => {
            selectItem(id)
          }, [])

          items.map(item => (
            <Item
              key={item.id}
              onSelect={() => handleSelect(item.id)}
            />
          ))
Common Mistakes
1. Overusing useMemo

Bad:

        const name = useMemo(() => "John", [])

No benefit. Strings are cheap.

2. Overusing useCallback

Bad:

        const handleClick = useCallback(() => {
          console.log("click")
        }, [])

If the function is not passed to children, no need to memoize.

3. Missing Dependencies

Bad:

      const total = useMemo(() => calculate(data), [])

This will cause stale values.

Correct:

      const total = useMemo(() => calculate(data), [data])
Performance Rule

Use memoization only when needed.

Guideline:

Expensive Calculation → useMemo
Stable Function Reference → useCallback
Prevent Child Re-render → useCallback + React.memo
Derived Data → useMemo
Next.js + React Best Practice Pattern

      const filteredProducts = useMemo(() => {
        return products.filter(p => p.inStock)
      }, [products])

      const handleAddToCart = useCallback((id) => {
        addToCart(id)
      }, [])

      return (
        <ProductList
          products={filteredProducts}
          onAdd={handleAddToCart}
        />
      )



 ## - Remove unused dependencies.


## 1. Reduces Bundle Size

Large libraries may get included in the final bundle even if they are rarely used.

Example large packages:

| Library | Approx Size |
|-------|-------|
| moment | ~300 KB |
| lodash | ~70 KB |
| chart.js | ~200 KB |

Removing them reduces **initial load time** and improves **performance**.

---

## 2. Faster Installation

More dependencies means:

- Longer `npm install`
- More nested dependencies
- Larger `node_modules`

## 3. Improved Security

Unused packages may contain:

- Vulnerabilities
- Deprecated code
- Unmaintained libraries


Tools to Detect Them
1. depcheck — most popular
bashnpx depcheck

# Output:
# Unused dependencies
# * lodash
# * moment
# Missing dependencies

2. knip — most powerful (2024 standard)
bashnpx knip

# Finds unused: dependencies, exports, files, types, and more
# Best for monorepos and large codebases

3. npm-check — interactive
bashnpx npm-check

# Interactive UI — press space to mark for removal
npx npm-check -u
4. Bundle analyzer — see what's actually in your build
bash# For webpack
npx webpack-bundle-analyzer stats.json

# For Vite
npm install -D rollup-plugin-visualizer
# Add to vite.config.ts, then check stats.html after build

# For Next.js
npm install -D @next/bundle-analyzer



