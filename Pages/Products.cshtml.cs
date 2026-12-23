using MagilWeb.Models;
using MagilWeb.Services;
using Microsoft.AspNetCore.Mvc.RazorPages;

namespace MagilWeb.Pages;

public class ProductsModel : PageModel
{
    private readonly IProductCatalogService _catalog;

    private static readonly Dictionary<string, string> CategoryLabels = new(StringComparer.OrdinalIgnoreCase)
    {
        ["all"] = "All Products",
        ["categories"] = "Product Categories",
        ["pulses-lentils"] = "Pulses & Lentils",
        ["rice-cereals"] = "Rice & Cereals",
        ["spices-seasonings"] = "Spices & Seasonings"
    };

    public ProductsModel(IProductCatalogService catalog)
    {
        _catalog = catalog;
    }

    public string ActiveFilter { get; private set; } = "all";
    public string ActiveLabel => CategoryLabels.TryGetValue(ActiveFilter, out var label) ? label : "Products";
    public int VisibleCount { get; private set; } = 6;
    public int TotalCount { get; private set; }
    public IReadOnlyList<ProductCategorySummary> Categories { get; private set; } = [];
    public IReadOnlyList<ExportProduct> VisibleProducts { get; private set; } = [];

    public int PulsesCount { get; private set; }
    public int RiceCount { get; private set; }
    public int SpicesCount { get; private set; }

    public int RemainingCount => ActiveFilter == "all" ? Math.Max(0, TotalCount - VisibleProducts.Count) : 0;

    public string CountNote
    {
        get
        {
            if (ActiveFilter == "categories")
            {
                return $"Showing {Categories.Count} core export categories ({TotalCount} total varieties)";
            }

            if (ActiveFilter == "all")
            {
                return $"Showing {VisibleProducts.Count} of {TotalCount} export products across {Categories.Count} categories";
            }

            return $"Showing {VisibleProducts.Count} export-grade {ActiveLabel} products — click any card for full specs";
        }
    }

    public void OnGet(string? category = null, int? count = null)
    {
        var all = _catalog.GetAllProducts();
        Categories = _catalog.GetCategories();
        TotalCount = all.Count;

        PulsesCount = all.Count(p => p.CategorySlug == "pulses-lentils");
        RiceCount = all.Count(p => p.CategorySlug == "rice-cereals");
        SpicesCount = all.Count(p => p.CategorySlug == "spices-seasonings");

        ActiveFilter = !string.IsNullOrWhiteSpace(category) && CategoryLabels.ContainsKey(category)
            ? category.ToLowerInvariant()
            : "all";

        if (ActiveFilter == "categories")
        {
            VisibleProducts = [];
            return;
        }

        var filtered = _catalog.GetByCategory(ActiveFilter);
        VisibleCount = count.HasValue ? Math.Clamp(count.Value, 6, Math.Max(6, TotalCount)) : 6;
        VisibleProducts = ActiveFilter == "all" ? filtered.Take(VisibleCount).ToList() : filtered;
    }

    public int GetProductCountForCategory(string slug) =>
        _catalog.GetByCategory(slug).Count;
}
