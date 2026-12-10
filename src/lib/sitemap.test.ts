import { test } from "node:test";
import assert from "node:assert/strict";
import type { AnyRoute } from "@tanstack/react-router";
import { isSitemapRouteIncluded, sitemapXML } from "./sitemap";

test("the public homepage is eligible for the sitemap", () => {
  const route = {
    isRoot: false,
    options: { staticData: { sitemap: true } },
  } as unknown as AnyRoute;
  assert.equal(isSitemapRouteIncluded(route), true);
});

test("the private dashboard is excluded even when a descendant requests inclusion", () => {
  const route = {
    isRoot: false,
    fullPath: "/dashboard",
    options: { staticData: { sitemap: true } },
    parentRoute: { options: { staticData: { sitemap: "exclude-subtree" } } },
  } as unknown as AnyRoute;
  assert.equal(isSitemapRouteIncluded(route), false);
});

test("account flows are excluded from the sitemap", () => {
  const route = {
    isRoot: false,
    options: { staticData: { sitemap: false } },
  } as unknown as AnyRoute;
  assert.equal(isSitemapRouteIncluded(route), false);
});

test("homepage XML uses the public origin and omits invented modification dates", () => {
  assert.equal(
    sitemapXML("https://wise-spending12.lovable.app", [{ path: "/" }]),
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://wise-spending12.lovable.app/</loc></url></urlset>',
  );
});

test("sitemap URLs cannot escape the site's origin", () => {
  assert.throws(() =>
    sitemapXML("https://wise-spending12.lovable.app", [{ path: "//another.example/" }]),
  );
});
