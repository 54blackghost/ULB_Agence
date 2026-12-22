import { useState } from "react";
import { ContentState } from "../components/ulb/ContentState";
import { FilterBar } from "../components/ulb/FilterBar";
import { ProductCard } from "../components/ulb/ProductCard";
import { fetchProducts, useContent } from "../lib/content";
import { toCard } from "../lib/product-card";

const options = [
  { value: "all", label: "All" },
  { value: "ulb", label: "By ULB Agence" },
  { value: "client", label: "By our clients" },
];

export function Products() {
  const { status, items } = useContent(fetchProducts);
  const [owner, setOwner] = useState("all");
  const visible = items.filter((p) => owner === "all" || p.owner === owner);

  return (
    <section className="mx-auto min-h-screen max-w-7xl px-6 pb-28 pt-36">
      <h1 className="font-display text-4xl font-bold leading-tight md:text-6xl">
        Digital <span className="text-gradient">products.</span>
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
        Products created by ULB Agence, and products from the clients we work with.
      </p>
      {items.length > 0 && <FilterBar label="Filter products" options={options} value={owner} onChange={setOwner} />}
      {visible.length === 0 ? (
        <ContentState
          status={status}
          empty={items.length ? "Nothing in this filter yet." : "Our products are being added. Come back soon."}
        />
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <ProductCard key={p.id} product={toCard(p)} />
          ))}
        </div>
      )}
    </section>
  );
}
