"use client"

import React, { useState, useMemo } from "react"
import { filterProductsWithEngine } from "@/lib/ruleEngine"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const SAMPLE_PRODUCTS = [
  {
    id: "PRD-001",
    name: "ThinkPad X1 Carbon Gen 12",
    category: "Laptops",
    brand: "Lenovo",
    price: 1499,
    stock: 14,
    rating: 4.8,
    inStock: true,
  },
  {
    id: "PRD-002",
    name: "Keychron Q1 Pro Mechanical Keyboard",
    category: "Peripherals",
    brand: "Keychron",
    price: 199,
    stock: 32,
    rating: 4.7,
    inStock: true,
  },
  {
    id: "PRD-003",
    name: "UltraGear 27 OLED Gaming Monitor",
    category: "Monitors",
    brand: "LG",
    price: 899,
    stock: 0,
    rating: 4.9,
    inStock: false,
  },
  {
    id: "PRD-004",
    name: "MX Master 3S Wireless Mouse",
    category: "Peripherals",
    brand: "Logitech",
    price: 99,
    stock: 50,
    rating: 4.8,
    inStock: true,
  },
  {
    id: "PRD-005",
    name: "MacBook Air 15 M3",
    category: "Laptops",
    brand: "Apple",
    price: 1299,
    stock: 9,
    rating: 4.9,
    inStock: true,
  },
  {
    id: "PRD-006",
    name: "Dell UltraSharp 27 4K USB-C Hub",
    category: "Monitors",
    brand: "Dell",
    price: 649,
    stock: 6,
    rating: 4.6,
    inStock: true,
  },
  {
    id: "PRD-007",
    name: "ROG Zephyrus G14",
    category: "Laptops",
    brand: "ASUS",
    price: 1599,
    stock: 0,
    rating: 4.7,
    inStock: false,
  },
  {
    id: "PRD-008",
    name: "USB-C Docking Station Pro",
    category: "Accessories",
    brand: "Anker",
    price: 149,
    stock: 21,
    rating: 4.4,
    inStock: true,
  },
]

const PRESET_RULES = [
  {
    label: "In-Stock Laptops < $1500",
    rule: 'category == "Laptops" AND price < 1500 AND inStock == true',
  },
  {
    label: "High-Rated Peripherals or Monitors",
    rule: '(category == "Peripherals" OR category == "Monitors") AND rating >= 4.7',
  },
  {
    label: "Out of Stock Items",
    rule: "inStock == false OR stock == 0",
  },
  {
    label: "Pro / Ultra Products Under $1000",
    rule: '(name CONTAINS "Pro" OR name CONTAINS "Ultra") AND price < 1000',
  },
  {
    label: "Exclude Apple & Out-of-Stock",
    rule: 'NOT brand == "Apple" AND inStock == true AND price >= 150',
  },
]

export default function ProductFilterPage() {
  const [ruleInput, setRuleInput] = useState(PRESET_RULES[0].rule)
  const [activeTab, setActiveTab] = useState("tokens")

  const engineResult = useMemo(() => {
    try {
      const { tokens, ast, matchedProducts } = filterProductsWithEngine(
        ruleInput,
        SAMPLE_PRODUCTS
      )
      return {
        error: null,
        tokens,
        ast,
        matchedProducts,
      }
    } catch (err) {
      return {
        error: err.message || "Invalid rule syntax",
        tokens: [],
        ast: null,
        matchedProducts: [],
      }
    }
  }, [ruleInput])

  return (
    <main className="min-h-screen bg-background p-6 text-foreground md:p-10">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-[0.2em] text-emerald-700 uppercase dark:text-emerald-400">
              Product Rule Filter
            </p>
            <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
              Product Filter
            </h1>
            <p className="text-sm text-muted-foreground">
              Write a product filter rule to run tokenization, AST parsing, and
              live evaluation against catalog records.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant={engineResult.error ? "destructive" : "default"}
              className={
                engineResult.error
                  ? ""
                  : "bg-emerald-700 text-white hover:bg-emerald-700/90"
              }
            >
              {engineResult.error ? "Syntax Error" : "Valid Expression"}
            </Badge>
            <Badge
              variant="outline"
              className="border-emerald-700/30 text-emerald-800 dark:text-emerald-300"
            >
              {engineResult.matchedProducts.length} / {SAMPLE_PRODUCTS.length}{" "}
              Matched
            </Badge>
          </div>
        </div>

        {/* 4-Stage Pipeline Strip */}
        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]">
          {/* 1. Lexer */}
          <div className="rounded-xl bg-gradient-to-br from-emerald-700 to-green-800 px-5 py-3.5 text-white shadow-sm">
            <div className="text-sm font-bold tracking-tight">1. Lexer</div>
            <div className="mt-0.5 font-mono text-xs text-emerald-100">
              {engineResult.tokens.length}{" "}
              {engineResult.tokens.length === 1 ? "token" : "tokens"}
            </div>
          </div>

          <span className="hidden text-center text-sm text-emerald-700/60 sm:block dark:text-emerald-400/60">
            →
          </span>

          {/* 2. Parser */}
          <div className="rounded-xl bg-gradient-to-br from-emerald-700 to-green-800 px-5 py-3.5 text-white shadow-sm">
            <div className="text-sm font-bold tracking-tight">2. Parser</div>
            <div className="mt-0.5 font-mono text-xs text-emerald-100">
              {engineResult.ast ? "AST built" : "parse error"}
            </div>
          </div>

          <span className="hidden text-center text-sm text-emerald-700/60 sm:block dark:text-emerald-400/60">
            →
          </span>

          {/* 3. Evaluator */}
          <div className="rounded-xl bg-gradient-to-br from-emerald-700 to-green-800 px-5 py-3.5 text-white shadow-sm">
            <div className="text-sm font-bold tracking-tight">3. Evaluator</div>
            <div className="mt-0.5 font-mono text-xs text-emerald-100">
              {engineResult.error ? "skipped" : "evaluated"}
            </div>
          </div>

          <span className="hidden text-center text-sm text-emerald-700/60 sm:block dark:text-emerald-400/60">
            →
          </span>

          {/* 4. Result */}
          <div className="rounded-xl bg-gradient-to-br from-emerald-700 to-green-800 px-5 py-3.5 text-white shadow-sm">
            <div className="text-sm font-bold tracking-tight">4. Result</div>
            <div className="mt-0.5 font-mono text-xs text-emerald-100">
              {engineResult.error
                ? "invalid rule"
                : `${engineResult.matchedProducts.length} of${SAMPLE_PRODUCTS.length} matched`}
            </div>
          </div>
        </div>

        {/* Rule Editor & Presets */}
        <Card className="border-border bg-card text-card-foreground">
          <CardHeader>
            <CardTitle>Filter Rule Expression</CardTitle>
            <CardDescription>
              Supported operators: <code>==</code>, <code>!=</code>,{" "}
              <code>&gt;</code>, <code>&gt;=</code>, <code>&lt;</code>,{" "}
              <code>&lt;=</code>, <code>CONTAINS</code>, <code>AND</code>,{" "}
              <code>OR</code>, <code>NOT</code>, and parentheses{" "}
              <code>( )</code>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={ruleInput}
              onChange={(e) => setRuleInput(e.target.value)}
              placeholder='e.g. category == "Laptops" AND price < 1500 AND inStock == true'
              className="min-h-[88px] bg-background font-mono text-sm text-foreground focus-visible:ring-emerald-600"
            />

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-medium text-muted-foreground">
                Sample Rules:
              </span>
              {PRESET_RULES.map((preset) => (
                <Button
                  key={preset.label}
                  variant="outline"
                  size="sm"
                  onClick={() => setRuleInput(preset.rule)}
                  className="border-emerald-700/25 text-xs hover:border-emerald-700/50 hover:bg-emerald-500/10"
                >
                  {preset.label}
                </Button>
              ))}
            </div>

            {engineResult.error && (
              <Alert variant="destructive">
                <AlertTitle>Parse / Evaluation Error</AlertTitle>
                <AlertDescription className="mt-1 font-mono text-xs">
                  {engineResult.error}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Main Workspace: Filtered Products + Lexer/AST Inspector */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Filtered Product Results Table */}
          <Card className="border-border bg-card text-card-foreground lg:col-span-2">
            <CardHeader>
              <CardTitle>Filtered Product Results</CardTitle>
              <CardDescription>
                Showing products from the catalog that evaluate to{" "}
                <code>true</code>.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-border bg-card text-card-foreground">
                <Table>
                  <TableHeader className="bg-emerald-950/5 dark:bg-emerald-950/40">
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-muted-foreground">
                        ID
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Product
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Category
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Brand
                      </TableHead>
                      <TableHead className="text-right text-muted-foreground">
                        Price
                      </TableHead>
                      <TableHead className="text-right text-muted-foreground">
                        Rating
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {engineResult.matchedProducts.length === 0 ? (
                      <TableRow className="border-border hover:bg-muted/40">
                        <TableCell
                          colSpan={7}
                          className="py-8 text-center text-sm text-muted-foreground"
                        >
                          {engineResult.error
                            ? "Fix the rule expression above to evaluate products."
                            : "No products matched the current rule."}
                        </TableCell>
                      </TableRow>
                    ) : (
                      engineResult.matchedProducts.map((product) => (
                        <TableRow
                          key={product.id}
                          className="border-border bg-card text-card-foreground hover:bg-emerald-500/10"
                        >
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {product.id}
                          </TableCell>
                          <TableCell className="font-medium text-foreground">
                            {product.name}
                          </TableCell>
                          <TableCell className="text-foreground">
                            {product.category}
                          </TableCell>
                          <TableCell className="text-foreground">
                            {product.brand}
                          </TableCell>
                          <TableCell className="text-right font-mono text-foreground">
                            ${product.price.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right font-mono text-foreground">
                            {product.rating.toFixed(1)}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                product.inStock ? "secondary" : "outline"
                              }
                              className={
                                product.inStock
                                  ? "border-emerald-700/25 bg-emerald-600/15 text-emerald-800 dark:text-emerald-300"
                                  : ""
                              }
                            >
                              {product.inStock
                                ? `In Stock (${product.stock})`
                                : "Out of Stock"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Lexer Tokens & AST Inspector */}
          <Card className="border-border bg-card text-card-foreground">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Engine Inspector</CardTitle>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant={activeTab === "tokens" ? "default" : "outline"}
                    onClick={() => setActiveTab("tokens")}
                    className={
                      activeTab === "tokens"
                        ? "h-7 bg-emerald-700 text-xs text-white hover:bg-emerald-700/90"
                        : "h-7 text-xs"
                    }
                  >
                    Tokens ({engineResult.tokens.length})
                  </Button>
                  <Button
                    size="sm"
                    variant={activeTab === "ast" ? "default" : "outline"}
                    onClick={() => setActiveTab("ast")}
                    className={
                      activeTab === "ast"
                        ? "h-7 bg-emerald-700 text-xs text-white hover:bg-emerald-700/90"
                        : "h-7 text-xs"
                    }
                  >
                    AST
                  </Button>
                </div>
              </div>
              <CardDescription>
                {activeTab === "tokens"
                  ? "Output stream from the lexical scanner."
                  : "Abstract Syntax Tree generated by the parser."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {activeTab === "tokens" ? (
                <div className="max-h-[380px] space-y-1.5 overflow-y-auto pr-1">
                  {engineResult.tokens.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      No tokens available.
                    </p>
                  ) : (
                    engineResult.tokens.map((tok, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded border border-border bg-muted/40 px-2.5 py-1.5 font-mono text-xs"
                      >
                        <span className="text-emerald-700 dark:text-emerald-400">
                          {tok.type}
                        </span>
                        <span className="font-semibold text-foreground">
                          {tok.value === null
                            ? "EOF"
                            : JSON.stringify(tok.value)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <pre className="max-h-[380px] overflow-auto rounded-md border border-border bg-muted/60 p-3 font-mono text-xs text-foreground">
                  {engineResult.ast
                    ? JSON.stringify(engineResult.ast, null, 2)
                    : "// Fix syntax error to view AST"}
                </pre>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
