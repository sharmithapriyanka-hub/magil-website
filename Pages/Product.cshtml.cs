using MagilWeb.Models;
using MagilWeb.Services;
using Microsoft.AspNetCore.Mvc.RazorPages;

namespace MagilWeb.Pages;

public class ProductModel : PageModel
{
    private readonly IProductCatalogService _catalog;

    public ProductModel(IProductCatalogService catalog)
    {
        _catalog = catalog;
    }

    public ExportProduct Product { get; private set; } = default!;
    public IReadOnlyList<ExportProduct> RelatedProducts { get; private set; } = [];

    public void OnGet(string? item = null)
    {
        Product = _catalog.GetByIdOrDefault(item);
        RelatedProducts = _catalog.GetByCategory(Product.CategorySlug);
    }
}
