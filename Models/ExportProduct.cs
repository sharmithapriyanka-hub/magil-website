namespace MagilWeb.Models;

public sealed record ExportProduct(
    string Id,
    string Name,
    string Category,
    string CategorySlug,
    string Image,
    string Alt,
    string ShortDesc,
    string LongDesc,
    string Origin,
    string Packaging,
    string HsCode,
    string Processing,
    string GradeTag,
    string Storage,
    string AccentColor,
    bool IsFeaturedOnHome,
    IReadOnlyList<string> Highlights
);

public sealed record ProductCategorySummary(
    string Slug,
    string Name,
    string Image,
    string Alt,
    string PackagingSummary,
    string Description
);
