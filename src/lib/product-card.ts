import type { ProductCardData } from "../components/ulb/ProductCard";
import type { Product } from "./content";

export const toCard = (p: Product): ProductCardData => ({
  name: p.name,
  description: p.description,
  tag: p.category,
  price: p.price,
  cover: p.cover_url,
  credit: p.owner === "client" ? `By ${p.client_name || "one of our clients"}` : undefined,
  url: p.product_url,
});
