using MagilWeb.Models;

namespace MagilWeb.Services;

public interface IProductCatalogService
{
    IReadOnlyList<ExportProduct> GetAllProducts();
    IReadOnlyList<ProductCategorySummary> GetCategories();
    IReadOnlyList<ExportProduct> GetByCategory(string? categorySlug);
    ExportProduct GetByIdOrDefault(string? id);
    string? ResolveCategoryNameFromSlug(string? slug);
}

public sealed class ProductCatalogService : IProductCatalogService
{
    private static readonly IReadOnlyList<ProductCategorySummary> Categories =
    [
        new(
            Slug: "pulses-lentils",
            Name: "Pulses & Lentils",
            Image: "assets/images/prod-pulses.jpg",
            Alt: "Assorted Indian split lentils and pulses",
            PackagingSummary: "1 kg & 5 kg Packs",
            Description: "Machine-cleaned Toor Dal, Whole Black Gram (Urad), and Whole Green Moong Beans sorted for uniform size and international retail shelves."
        ),
        new(
            Slug: "rice-cereals",
            Name: "Rice & Cereals",
            Image: "assets/images/prod-ponni-rice.jpg",
            Alt: "Aged Ponni boiled rice and Indian grains",
            PackagingSummary: "5 kg, 10 kg & 20 kg Sacks",
            Description: "Aged Ponni Boiled Rice, fragrant Seeraga Samba, Idli Parboiled Rice, and Indian Finger Millet (Ragi) graded for wholesale and foodservice."
        ),
        new(
            Slug: "spices-seasonings",
            Name: "Spices & Seasonings",
            Image: "assets/images/prod-turmeric.jpg",
            Alt: "Indian whole turmeric, pepper, chillies, and cardamom",
            PackagingSummary: "Up to 1 kg Barrier Packs",
            Description: "Sun-cured Turmeric fingers & powder, bold Black Pepper, Whole Red Chillies, and aromatic Green Cardamom pods in aroma-lock pouches."
        )
    ];

    private static readonly IReadOnlyList<ExportProduct> Products =
    [
        new(
            Id: "indian-split-lentils-toor-dal",
            Name: "Indian Split Lentils & Toor Dal",
            Category: "Pulses & Lentils",
            CategorySlug: "pulses-lentils",
            Image: "assets/images/prod-pulses.jpg",
            Alt: "Assorted Indian split lentils and pulses",
            ShortDesc: "Machine-cleaned split pigeon peas and red & green lentils sorted for uniform size and clean cooking performance.",
            LongDesc: "Sourced from established pulse-growing regions across India, our split lentils and Toor Dal undergo multi-stage aspiration, de-stoning, and optical sortex cleaning. Packed unpolished to preserve natural protein content and consistent cooking behaviour for global retail and foodservice supply.",
            Origin: "India",
            Packaging: "1 kg and 5 kg",
            HsCode: "0713 60 00",
            Processing: "Sortex machine-cleaned, unpolished split grade",
            GradeTag: "Sortex Unpolished",
            Storage: "Cool, dry warehouse away from direct sunlight; moisture-barrier sealed",
            AccentColor: "#c2593f",
            IsFeaturedOnHome: true,
            Highlights:
            [
                "Uniform split sizing for predictable cooking time",
                "Foreign-matter screened prior to retail or bulk packing",
                "Available in 1 kg consumer pouches and 5 kg wholesale packs",
                "Suitable for retail grocery shelves and food manufacturers"
            ]
        ),
        new(
            Id: "whole-black-gram-urad",
            Name: "Whole Black Gram (Urad)",
            Category: "Pulses & Lentils",
            CategorySlug: "pulses-lentils",
            Image: "assets/images/prod-urad-dal.jpg",
            Alt: "Whole Indian black gram urad beans",
            ShortDesc: "Export-grade whole black urad pulses cleaned and graded for South Asian retail shelves and food manufacturing.",
            LongDesc: "Whole Black Gram (Vigna mungo) is an essential ingredient across Indian cuisine, slow-simmered dals, and fermented batter preparations. We source mature, uniform black seeds and prepare them through rigorous cleaning and moisture checks for international dispatch.",
            Origin: "India",
            Packaging: "1 kg and 5 kg",
            HsCode: "0713 31 90",
            Processing: "Gravity-cleaned, de-stoned whole black gram",
            GradeTag: "Gravity De-Stoned",
            Storage: "Dry ambient storage in sealed food-grade pouches",
            AccentColor: "#8d4b32",
            IsFeaturedOnHome: false,
            Highlights:
            [
                "Bold, uniform whole black seeds with high nutritional value",
                "Ideal for slow-cooked recipes, dals, and commercial milling",
                "Supplied in 1 kg and 5 kg moisture-resistant export packs",
                "Consistent batch grading for repeat B2B orders"
            ]
        ),
        new(
            Id: "whole-green-moong-beans",
            Name: "Whole Green Moong Beans",
            Category: "Pulses & Lentils",
            CategorySlug: "pulses-lentils",
            Image: "assets/images/prod-moong-dal.jpg",
            Alt: "Whole green moong mung beans",
            ShortDesc: "Naturally glossy green mung beans screened for uniform kernel weight, low moisture, and sprouting suitability.",
            LongDesc: "Selected from prime Indian harvests, our Whole Green Moong Beans (Vigna radiata) retain vibrant olive-green skin and high germination vitality. Cleaned without artificial polishing, they serve wholesale grocers, sprouting processors, and health-food brands worldwide.",
            Origin: "India",
            Packaging: "1 kg and 5 kg",
            HsCode: "0713 31 10",
            Processing: "Size-graded, unpolished, optical sortex cleaned",
            GradeTag: "Unpolished Sortex",
            Storage: "Dry, ventilated storage below 60% relative humidity",
            AccentColor: "#4a7c59",
            IsFeaturedOnHome: true,
            Highlights:
            [
                "High germination consistency suitable for sprouting",
                "Natural unpolished finish with uniform kernel size",
                "Packed in 1 kg and 5 kg export-ready retail and trade packs",
                "Low moisture tolerance verified before shipment"
            ]
        ),
        new(
            Id: "aged-ponni-boiled-rice",
            Name: "Aged Ponni Boiled Rice",
            Category: "Rice & Cereals",
            CategorySlug: "rice-cereals",
            Image: "assets/images/prod-ponni-rice.jpg",
            Alt: "Aged Ponni Boiled Rice grains in wooden scoop",
            ShortDesc: "Sortex-cleaned, naturally aged South Indian parboiled rice delivering light, non-sticky cooked grains.",
            LongDesc: "Grown in the fertile river plains of South India, Aged Ponni Boiled Rice is a daily staple celebrated for its delicate texture, easy digestibility, and fluffy separation after cooking. Each lot is parboiled, dried, milled, and sortex-cleaned for consistent export presentation.",
            Origin: "India",
            Packaging: "5 kg, 10 kg and 20 kg",
            HsCode: "1006 30 10",
            Processing: "Parboiled, silky-milled, 100% sortex cleaned",
            GradeTag: "100% Sortex Silky",
            Storage: "Elevated pallet storage in cool, dry conditions",
            AccentColor: "#c2593f",
            IsFeaturedOnHome: true,
            Highlights:
            [
                "Naturally aged for non-sticky, elongated cooked grains",
                "Minimal broken percentage with clean ivory kernel tone",
                "Supplied in 5 kg, 10 kg, and 20 kg woven or BOPP bags",
                "Suited for retail supermarkets and catering wholesalers"
            ]
        ),
        new(
            Id: "seeraga-samba-rice",
            Name: "Seeraga Samba Rice",
            Category: "Rice & Cereals",
            CategorySlug: "rice-cereals",
            Image: "assets/images/prod-seeraga-samba.jpg",
            Alt: "Aromatic Seeraga Samba short-grain rice",
            ShortDesc: "Fragrant fine-grain Indian culinary rice valued by international hospitality and specialty food buyers.",
            LongDesc: "Named for its resemblance to cumin seeds, Seeraga Samba is a prized heritage aromatic rice from Tamil Nadu. Unlike long-grain varieties, its short, fine kernels absorb spice infusions rapidly while keeping a distinct, rich mouthfeel in traditional biryani and pilaf dishes.",
            Origin: "India",
            Packaging: "5 kg, 10 kg and 20 kg",
            HsCode: "1006 30 90",
            Processing: "Traditional milling and precision optical sorting",
            GradeTag: "Heritage Aromatic",
            Storage: "Sealed bags in cool, odour-free dry storage",
            AccentColor: "#8d4b32",
            IsFeaturedOnHome: true,
            Highlights:
            [
                "Distinctive natural aroma and flavour absorption",
                "Short, slender grains prized by South Indian restaurants",
                "Available in 5 kg, 10 kg, and 20 kg export sacks",
                "Consistent moisture control to preserve fragrance"
            ]
        ),
        new(
            Id: "idli-parboiled-rice",
            Name: "Idli Parboiled Rice",
            Category: "Rice & Cereals",
            CategorySlug: "rice-cereals",
            Image: "assets/images/prod-idli-rice.jpg",
            Alt: "Parboiled white Idli rice in woven basket",
            ShortDesc: "Plump, consistently parboiled short-grain rice selected for smooth fermentation and catering performance.",
            LongDesc: "Specifically milled for fermented South Indian batters, our Idli Parboiled Rice features short, bold white grains with high water-absorption capacity. It grinds into a velvety batter that yields soft, airy idlis and crisp dosas for both home kitchens and commercial foodservice.",
            Origin: "India",
            Packaging: "5 kg, 10 kg and 20 kg",
            HsCode: "1006 30 10",
            Processing: "Controlled parboiling and sortex cleaning",
            GradeTag: "Controlled Parboiled",
            Storage: "Cool, dry warehouse storage away from moisture",
            AccentColor: "#c2593f",
            IsFeaturedOnHome: false,
            Highlights:
            [
                "High batter yield and reliable fermentation consistency",
                "Bold short-grain profile free from chalky impurities",
                "Packed in 5 kg, 10 kg, and 20 kg export-grade sacks",
                "Ideal for batter manufacturers, restaurants, and grocers"
            ]
        ),
        new(
            Id: "indian-finger-millet-ragi",
            Name: "Indian Finger Millet (Ragi)",
            Category: "Rice & Cereals",
            CategorySlug: "rice-cereals",
            Image: "assets/images/prod-millets.jpg",
            Alt: "Indian finger millet ragi grains",
            ShortDesc: "Cleaned ancient Indian dryland millet grains prepared for whole-grain millers and health food importers.",
            LongDesc: "Cultivated across rain-fed farms in India, Finger Millet (Ragi) is a nutrient-rich ancient cereal valued for natural calcium, dietary fibre, and gluten-free versatility. We supply whole cleaned grains ready for flour milling, malting, and health-food packaging.",
            Origin: "India",
            Packaging: "5 kg, 10 kg and 20 kg",
            HsCode: "1008 29 90",
            Processing: "Aspirated, de-stoned, and gravity-separated whole grain",
            GradeTag: "Gravity Whole Grain",
            Storage: "Dry, pest-free warehouse below 12% grain moisture",
            AccentColor: "#8d4b32",
            IsFeaturedOnHome: false,
            Highlights:
            [
                "Naturally gluten-free ancient Indian cereal grain",
                "Clean whole kernels ready for milling or flaking",
                "Available in 5 kg, 10 kg, and 20 kg bulk bags",
                "Traceable regional sourcing from Indian dryland farms"
            ]
        ),
        new(
            Id: "turmeric-fingers-powder",
            Name: "Turmeric Fingers & Powder",
            Category: "Spices & Seasonings",
            CategorySlug: "spices-seasonings",
            Image: "assets/images/prod-turmeric.jpg",
            Alt: "Indian dried turmeric fingers and ground turmeric",
            ShortDesc: "Deep golden Indian turmeric fingers and finely milled powder screened for purity and natural colour.",
            LongDesc: "Sourced from renowned Indian turmeric belts, our double-polished whole fingers and cold-ground turmeric powder deliver rich earthy aroma and vibrant golden colour without artificial dyes. Packed in aroma-sealed pouches up to 1 kg for international spice buyers.",
            Origin: "India",
            Packaging: "Up to 1 kg",
            HsCode: "0910 30 20",
            Processing: "Cured, double-polished fingers & low-heat ground powder",
            GradeTag: "Double-Polished Whole",
            Storage: "Airtight moisture-barrier packaging away from light",
            AccentColor: "#c88a2b",
            IsFeaturedOnHome: true,
            Highlights:
            [
                "Vibrant natural golden pigment and warm earthy aroma",
                "Available as whole polished fingers or fine mesh powder",
                "Retail and foodservice packs up to 1 kg",
                "Screened for purity and clean moisture tolerances"
            ]
        ),
        new(
            Id: "whole-black-pepper",
            Name: "Whole Black Pepper",
            Category: "Spices & Seasonings",
            CategorySlug: "spices-seasonings",
            Image: "assets/images/prod-black-pepper.jpg",
            Alt: "Whole Indian black peppercorns",
            ShortDesc: "Sun-dried bold Indian peppercorns graded for aroma, clean berry size, and sealed moisture protection.",
            LongDesc: "Harvested from mature Indian pepper vines and sun-dried naturally, our Whole Black Pepper features bold, wrinkled berries rich in natural piperine and essential oils. Carefully garbled and size-graded for international spice grinders and retail packers.",
            Origin: "India",
            Packaging: "Up to 1 kg",
            HsCode: "0904 11 40",
            Processing: "Sun-dried, pinhead-removed, and density-graded berries",
            GradeTag: "Garbled Bold Berry",
            Storage: "Sealed aroma-barrier pouches in cool, dry storage",
            AccentColor: "#241610",
            IsFeaturedOnHome: false,
            Highlights:
            [
                "Sharp, pungent warmth with complex woody aroma",
                "Uniform bold berry sizing with minimal light berries",
                "Packed up to 1 kg in moisture-locked spice pouches",
                "Suitable for mills, grinders, and retail spice brands"
            ]
        ),
        new(
            Id: "dried-whole-red-chillies",
            Name: "Dried Whole Red Chillies",
            Category: "Spices & Seasonings",
            CategorySlug: "spices-seasonings",
            Image: "assets/images/prod-red-chilli.jpg",
            Alt: "Sun-dried Indian whole red chillies",
            ShortDesc: "Vibrant sun-cured Indian red chillies sorted for rich colour, natural pungency, and clean stem presentation.",
            LongDesc: "Indian dried whole red chillies are sought globally for their deep crimson hue and balanced heat profile. Hand-sorted and sun-cured at origin, each batch is screened for broken pods and excess moisture before sealing in up to 1 kg export packs.",
            Origin: "India",
            Packaging: "Up to 1 kg",
            HsCode: "0904 21 10",
            Processing: "Sun-cured, hand-sorted whole pods (with-stem / stemless)",
            GradeTag: "Sun-Cured Whole",
            Storage: "Cool, dry, low-humidity storage away from direct light",
            AccentColor: "#b83227",
            IsFeaturedOnHome: false,
            Highlights:
            [
                "Rich natural crimson appearance and clean pod skin",
                "Balanced heat suitable for whole-spice and grinding use",
                "Supplied in sealed spice packs up to 1 kg",
                "Carefully screened prior to export packing"
            ]
        ),
        new(
            Id: "green-cardamom-pods",
            Name: "Green Cardamom Pods",
            Category: "Spices & Seasonings",
            CategorySlug: "spices-seasonings",
            Image: "assets/images/prod-cardamom.jpg",
            Alt: "Whole Indian green cardamom pods",
            ShortDesc: "Aromatic emerald green cardamom pods sealed in aroma-lock barrier pouches for global spice traders.",
            LongDesc: "Known as the Queen of Spices, Indian Green Cardamom delivers sweet, eucalyptus-floral notes prized across Middle Eastern, European, and Asian cuisines as well as tea blenders and bakeries. Harvested selectively and cured gently to preserve vibrant green capsules.",
            Origin: "India",
            Packaging: "Up to 1 kg",
            HsCode: "0908 31 20",
            Processing: "Shade-cured, size-sieved emerald pods",
            GradeTag: "Sieved Emerald Pods",
            Storage: "Vacuum or nitrogen-flushed barrier packs in cool storage",
            AccentColor: "#4a7c59",
            IsFeaturedOnHome: true,
            Highlights:
            [
                "Plump green pods packed with aromatic black seeds",
                "Ideal for culinary spice, confectionery, and beverage blenders",
                "Aroma-lock retail and trade packs up to 1 kg",
                "Protected against light and humidity during transit"
            ]
        )
    ];

    public IReadOnlyList<ExportProduct> GetAllProducts() => Products;

    public IReadOnlyList<ProductCategorySummary> GetCategories() => Categories;

    public IReadOnlyList<ExportProduct> GetByCategory(string? categorySlug)
    {
        if (string.IsNullOrWhiteSpace(categorySlug) || categorySlug.Equals("all", StringComparison.OrdinalIgnoreCase))
        {
            return Products;
        }

        return Products
            .Where(p => p.CategorySlug.Equals(categorySlug, StringComparison.OrdinalIgnoreCase))
            .ToList();
    }

    public ExportProduct GetByIdOrDefault(string? id)
    {
        if (!string.IsNullOrWhiteSpace(id))
        {
            var found = Products.FirstOrDefault(p => p.Id.Equals(id, StringComparison.OrdinalIgnoreCase));
            if (found is not null)
            {
                return found;
            }
        }

        return Products[0];
    }

    public string? ResolveCategoryNameFromSlug(string? slug) =>
        slug switch
        {
            "pulses-lentils" => "Pulses & Lentils",
            "rice-cereals" => "Rice & Cereals",
            "spices-seasonings" => "Spices & Seasonings",
            _ => null
        };
}
