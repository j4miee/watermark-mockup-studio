// tina/config.ts
import { defineConfig } from "tinacms";
var branch = process.env.TINA_BRANCH || process.env.HEAD || "work/tina-cms-setup";
var config_default = defineConfig({
  branch,
  clientId: process.env.NEXT_PUBLIC_TINA_CLIENT_ID || "57969612-dd8e-4586-82a6-d1421ace1ca8",
  token: process.env.TINA_TOKEN || "",
  build: {
    publicFolder: "public",
    outputFolder: "admin"
  },
  media: {
    tina: {
      publicFolder: "public",
      mediaRoot: "uploads"
    }
  },
  ui: {
    previewUrl: () => ({ url: "/" })
  },
  schema: {
    collections: [
      {
        label: "Website",
        name: "site",
        path: "content",
        format: "json",
        match: { include: "site" },
        ui: { global: true },
        fields: [
          { type: "string", name: "brandName", label: "Brand name" },
          { type: "string", name: "navCatalogue", label: "Navigation: catalogue" },
          { type: "string", name: "navPreview", label: "Navigation: logo preview" },
          { type: "string", name: "navLicence", label: "Navigation: licence" },
          { type: "string", name: "heroEyebrow", label: "Hero eyebrow" },
          { type: "string", name: "heroTitle", label: "Hero heading" },
          { type: "string", name: "heroDescription", label: "Hero description", ui: { component: "textarea" } },
          { type: "string", name: "heroCta", label: "Hero button" },
          { type: "string", name: "heroFooter", label: "Hero footer" },
          { type: "string", name: "introBrand", label: "Introduction brand name" },
          { type: "string", name: "introBody", label: "Introduction paragraph", ui: { component: "textarea" } },
          { type: "string", name: "catalogueEyebrow", label: "Catalogue eyebrow" },
          { type: "string", name: "catalogueTitle", label: "Catalogue heading" },
          { type: "string", name: "catalogueSpec", label: "Catalogue specification" },
          { type: "string", name: "catalogueFooter", label: "Catalogue footer" },
          { type: "string", name: "studioEyebrow", label: "Preview tool eyebrow" },
          { type: "string", name: "studioTitle", label: "Preview tool heading" },
          { type: "string", name: "studioDescription", label: "Preview tool description", ui: { component: "textarea" } },
          { type: "string", name: "licenceEyebrow", label: "Licence eyebrow" },
          { type: "string", name: "licenceTitle", label: "Licence heading" },
          { type: "string", name: "freeTitle", label: "Free licence title" },
          { type: "string", name: "freeDescription", label: "Free licence description", ui: { component: "textarea" } },
          { type: "string", name: "premiumTitle", label: "Premium licence title" },
          { type: "string", name: "premiumDescription", label: "Premium licence description", ui: { component: "textarea" } },
          { type: "string", name: "studioLicenceTitle", label: "Studio licence title" },
          { type: "string", name: "studioLicenceDescription", label: "Studio licence description", ui: { component: "textarea" } },
          { type: "string", name: "licenceDisclaimer", label: "Licence disclaimer", ui: { component: "textarea" } },
          { type: "string", name: "footerCopyright", label: "Footer copyright" },
          { type: "string", name: "footerDescription", label: "Footer description" },
          { type: "string", name: "footerWordmark", label: "Footer wordmark" },
          {
            type: "object",
            name: "products",
            label: "Catalogue products",
            list: true,
            fields: [
              { type: "string", name: "id", label: "Product ID" },
              { type: "string", name: "title", label: "Product name" },
              { type: "string", name: "tag", label: "Category" },
              { type: "string", name: "price", label: "Price" },
              { type: "string", name: "description", label: "Description", ui: { component: "textarea" } },
              { type: "string", name: "dimensions", label: "Dimensions" },
              { type: "string", name: "includes", label: "What's included" }
            ]
          }
        ]
      }
    ]
  }
});
export {
  config_default as default
};
