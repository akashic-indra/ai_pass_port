# Company identity placement — Vietnam first

Reviewed in the browser on 2026-12-11. The founder confirmed that all company names in the supplied image are official. That confirmation supersedes the tentative naming status in the original Genesis handoff.

## Patterns observed on corporate websites

| Reference | Observed structure | Applied to AIpass |
| --- | --- | --- |
| [FPT](https://fpt.com/vi), [terms](https://fpt.com/vi/dieu-khoan-su-dung) | Brand in the main navigation; grouped corporate navigation in the footer; utility links include terms, contacts and brand information. The terms identify FPT separately from the marketing copy. | Keep the compact AIpass brand at the top; provide direct company-information and brand-story links in About, with company information also reachable from the footer. |
| [Viettel Group](https://viettel.com.vn/vi/) | Footer places the Viettel mark above “TẬP ĐOÀN CÔNG NGHIỆP - VIỄN THÔNG QUÂN ĐỘI”, followed by contact and registration information. Corporate navigation and policy links occupy separate areas. | Use a readable official company-name block in the footer, separate from site navigation and the product catalog. |
| [VNG](https://vng.com.vn/) | Footer navigation is followed by a distinct block headed “CÔNG TY CỔ PHẦN TẬP ĐOÀN VNG”, with headquarters, phone and email; brand resources and copyright sit below. | Add a clear corporate identity band between the AIpass footer navigation and copyright. |
| [CMC](https://www.cmc.com.vn/) | Footer groups “VỀ CMC” with “Thông tin Công ty”, alongside product/service and industry navigation. | Give Company Information a clear destination within About; keep it distinct from products and solutions. |
| [Microsoft About](https://www.microsoft.com/en-us/about/), [Facts About Microsoft](https://news.microsoft.com/facts-about-microsoft/) | Mission/story content links to a facts page. That page has a Corporate Address section identifying Microsoft Corporation, separately from broader brand and product messaging. | Separate the official identity facts from the philosophical Akashic/Indra/People/System story while keeping both within About. |
| [Alphabet](https://abc.xyz/) | Uses the parent-company identity and founder narrative, with separate routes to investor/company facts, About Google and Google products. | Preserve the parent company/product distinction: AIpass is the company brand and AIPassport remains one catalog entry. |

These are observed information-architecture patterns, not assertions that all referenced sites follow an identical template. No external copy, logos, registration details or contact information was reused.

## Vietnamese naming hierarchy

Source: [Luật Doanh nghiệp 59/2020/QH14 — Government document record](https://vanban.chinhphu.vn/?pageid=27160&docid=200447), with the full text of [Article 39](https://thuvienphapluat.vn/van-ban/Doanh-nghiep/Luat-Doanh-nghiep-so-59-2020-QH14-427301.aspx) read in the browser.

Article 39(2) describes presenting the foreign-language company name in a smaller type size than the Vietnamese company name on the listed corporate premises/materials. AIpass adopts that hierarchy in both the company profile and footer: Vietnamese name first and larger, international name beneath it or in the following row, abbreviation separately. This design choice does not rely on a claim that the law mandates a particular website layout or footer position.

- Profile: Vietnamese company name 20px on desktop / 19px on phones; international name 14px.
- Footer: Vietnamese name 17px on desktop / 16px on phones; international name 12px.
- The full names preserve the founder's spelling in Vietnamese, English and Chinese pages. Field labels, descriptions and navigation are translated. A Chinese legal name was not supplied, so none is invented.

## Implemented identity

| Field | Official value |
| --- | --- |
| Vietnamese company name | Công ty TNHH MTV AIpass |
| International company name | Akashic Indra People and Systems Solutions Company Limited |
| Abbreviated name | AIPASS CO., LTD. |
| Brand | AIpass |
| Website | aipass.io.vn |

The source is `companyIdentity` in `src/corporate/content.js`, also recorded in `assets/brand/identity.json`.

1. `#company-information` is a static semantic definition list in the About section, with a short corporate heading, five labeled facts and a real website link. Local links provide quick access from About and the footer. Mobile stacks labels above values.
2. The footer repeats the Vietnamese name, international name, abbreviation and website in a distinct corporate identity band. Copyright uses AIPASS CO., LTD.
3. Organization JSON-LD keeps `name: AIpass`, adds the official Vietnamese `legalName`, and records the international and abbreviated names as `alternateName` values. Registration/address/contact fields remain separate from the confirmed names.
4. Akashic · Indra · People · System remains the symbolic brand core. Its singular **System** is preserved; the official international name uses plural **Systems**.

Contact remains the founder-requested review placeholders. No registration number, address, issuing authority, incorporation date or certification badge is added as part of this naming change.
