// Upstream (MANAGED) frontmatter titles are not consistently cased: some use
// "Vpc", "Gcp", "Api", or "Openstack" while the page heading uses the correct
// acronym. The nightly aggregation run would overwrite local edits to those
// files, so normalize the generated navigation label and the browser title at
// build time instead. Page headings are left untouched.
const replacements: Array<[RegExp, string]> = [
  [/\bVpc\b/g, 'VPC'],
  [/\bGcp\b/g, 'GCP'],
  [/\bApi\b/g, 'API'],
  [/\bOpenstack\b/g, 'OpenStack'],
  [/\bFlatCar\b/g, 'Flatcar'],
  [/\bAuthurl\b/g, 'AuthURL'],
]

export function normalizeDocTitle(title: string): string {
  let result = title.replace(/^Getting started locally\b/, 'Getting Started Locally')
  for (const [pattern, replacement] of replacements) {
    result = result.replace(pattern, replacement)
  }
  return result
}
