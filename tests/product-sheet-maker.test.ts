import { assertEquals } from "@std/assert";
import { slug } from "../_extensions/loimoi/product-sheet-maker.ts";

Deno.test("slug: lowercase, umlauts, other characters as one hyphen", () => {
  assertEquals(slug("Stabtragwerke", "Stabendkräfte"), "stabtragwerke-stabendkraefte");
  assertEquals(slug("Größe & Maß: Übung!"), "groesse-mass-uebung");
});
