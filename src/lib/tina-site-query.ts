export const siteQuery = `
  query GetSiteDocument($relativePath: String!) {
    getSiteDocument(relativePath: $relativePath) {
      data {
        ... on Site_Doc_Data {
          brandName navCatalogue navPreview navLicence
          heroEyebrow heroTitle heroDescription heroCta heroFooter
          introBrand introBody
          catalogueEyebrow catalogueTitle catalogueSpec catalogueFooter
          studioEyebrow studioTitle studioDescription
          licenceEyebrow licenceTitle
          freeTitle freeDescription premiumTitle premiumDescription
          studioLicenceTitle studioLicenceDescription licenceDisclaimer
          footerCopyright footerDescription footerWordmark
          products { id title tag price description dimensions includes }
        }
      }
    }
  }
`;
export const siteVariables = { relativePath: "site.json" };
